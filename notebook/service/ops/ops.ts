import path from "node:path";
import { fileURLToPath } from "node:url";
import { createOnDiskDbKeyAccessor } from "@saflib/drizzle";
import { addErrorCollector, addTransport } from "@saflib/node";
import {
  createIssueCollector,
  createRedactionIssueRecorder,
  currentVersion,
  issuesDb,
  startIssueRetention,
} from "@saflib/errors-db";
import { createPersistentLogTransport, logsDb } from "@saflib/node-log-db";
import { opsDb } from "@saflib/ops-db";
import {
  createOpsRouter,
  diskCheck,
  isOpsApiRequest as isOpsRequest,
  type HealthCheck,
  adminEmailSender,
  startOpsNotifier,
  type EmailSenderLike,
  type DigestTileProvider,
  type DiagnosticProbe,
} from "@saflib/ops-http";
import type { BackupDatabase, OpsAuditSource, OpsBackupsConfig, OpsSupportSource } from "@saflib/ops-http";
import { enablePreMigrationBackups } from "@saflib/ops-http";
import { backupsStore, configureBackupsCredentials } from "./internal/backups-store.ts";
import { getNotebookOpsDbKey } from "./internal/ops-db.ts";
import type { SecretStore } from "@saflib/secret-store";
import { getSafReporters } from "@saflib/node";

/**
 * Whether a request is for the ops API (`/ops/*`), which checks its own
 * security: pass it as `deferAuth` so the session gate lets it through.
 */
export const isOpsApiRequest = isOpsRequest;

const dataDir = path.join(path.dirname(fileURLToPath(import.meta.url)), "data");


/**
 * The backups config for the ops API: the product's databases plus ops',
 * stored where {@link backupsStore} says, or none.
 */
function notebookBackupsConfig(databases: BackupDatabase[]): OpsBackupsConfig | undefined {
  const store = backupsStore();
  if (!store) return undefined;
  const ops: BackupDatabase = { name: "ops", path: () => opsDb.getDbPath(getNotebookOpsDbKey()) ?? null };
  // Kratos's database is hub's to back up (the identity owner).
  const all = [...databases, ops];
  return { databases: all, store, retentionDays: 14, preMigrationDir };
}

/**
 * Give backups their Spaces key from the secret store (see
 * `internal/backups-store.ts`). Call at startup once the secret store is
 * configured, before any backup runs; a key that's missing is logged and
 * backups to the bucket then fail (Status: Backups says so).
 */
export async function configureNotebookBackups(store: SecretStore): Promise<void> {
  const problem = await configureBackupsCredentials(store);
  if (problem) getSafReporters().log.warn(`[backups] no Spaces key: ${problem}`);
}

/** Where snapshots taken before migrations wait to be uploaded (the ops data volume). */
const preMigrationDir = path.join(dataDir, "pre-migration");

/**
 * Snapshot each database before migrations run on it (the backup schedule
 * uploads them as `pre-migration` backups). Call first thing at startup,
 * before any database connects.
 */
export function enableNotebookPreMigrationBackups() {
  return enablePreMigrationBackups(preMigrationDir);
}

/** Rate-limit counts (SQLite), on this package's data volume so blue/green share them. */
export const getNotebookRateLimitDbPath = () =>
  path.join(dataDir, `rate-limit-${process.env.DEPLOYMENT_NAME ?? "development"}.sqlite`);

const logsDbAccessor = createOnDiskDbKeyAccessor({
  packageUrl: import.meta.url,
  filePrefix: "logs-db",
  connect: logsDb.connect,
});

/** Opaque key for `@saflib/node-log-db` (persisted, redacted logs). */
const getNotebookLogsDbKey = logsDbAccessor.getDbKey;

const issuesDbAccessor = createOnDiskDbKeyAccessor({
  packageUrl: import.meta.url,
  filePrefix: "issues-db",
  connect: issuesDb.connect,
});

/** Opaque key for `@saflib/errors-db` (grouped errors and warnings). */
const getNotebookIssuesDbKey = issuesDbAccessor.getDbKey;

/**
 * Record server errors and warnings as grouped issues (`GET /ops/issues`),
 * alongside the process's error service. Call once at
 * startup.
 */
export function installNotebookIssueCollector() {
  addErrorCollector(createIssueCollector({ getDbKey: getNotebookIssuesDbKey }));
  startIssueRetention(getNotebookIssuesDbKey);
}

/**
 * Persist this process's logs (redacted, searchable, retained 14 days / 512 MB)
 * for `GET /ops/logs`. Call once at startup, after `setServiceName`.
 */
export function enableNotebookPersistentLogs() {
  addTransport(
    createPersistentLogTransport({
      getDbKey: getNotebookLogsDbKey,
      // A log call that leaks a secret or PII becomes a warn issue to fix.
      onRedaction: createRedactionIssueRecorder({
        getDbKey: getNotebookIssuesDbKey,
        version: currentVersion(),
      }),
    }),
  );
}

/** Options for {@link createNotebookOpsRouter}: what the product adds to the ops API. */
interface CreateNotebookOpsRouterOptions {
  /** Checks beyond the defaults (process, and disk for this package's data volume). */
  healthChecks?: HealthCheck[];
  /** Overview tiles beyond the ops API's own (jobs, cron, audit, product queues). */
  digestTiles?: DigestTileProvider[];
  /** Self-test probes beyond the ops API's own (failing job, audit event). */
  diagnosticProbes?: DiagnosticProbe[];
  /** The databases to back up (ops is added); stored where `internal/backups-store.ts` says. */
  backupDatabases?: BackupDatabase[];
  /** The audit log for `GET /ops/audit` (`opsAuditSource` from audit-http). */
  audit?: OpsAuditSource;
  /** Support tickets for `/ops/support/*` (`opsSupportSource` from support-http). */
  support?: OpsSupportSource;
}

/**
 * The ops API (`/ops/*`, by ops token) and token admin (`/admin/ops-tokens`,
 * site admin) for notebook. Mount with the platform routers, and pass
 * {@link isOpsApiRequest} as `deferAuth` so the session gate lets ops calls
 * through to their own security.
 */
export function createNotebookOpsRouter(options: CreateNotebookOpsRouterOptions = {}) {
  return createOpsRouter({
    dbKey: getNotebookOpsDbKey(),
    logsDbKey: getNotebookLogsDbKey(),
    issuesDbKey: getNotebookIssuesDbKey(),
    healthChecks: [diskCheck({ path: dataDir }), ...(options.healthChecks ?? [])],
    // PromQL via the host's prom-label-proxy, confined to saf_app="notebook"
    // (set by this app's scrape config) plus host metrics.
    metrics: { app: "notebook" },
    // The tokens the platform's Alertmanager and log shipper post with (one
    // each), kept in the data volume; saf-deploy up hands them over.
    ingestTokenDir: path.join(dataDir, "ingest-tokens"),
    digestTiles: options.digestTiles,
    diagnosticProbes: options.diagnosticProbes,
    audit: options.audit,
    support: options.support,
    backups: options.backupDatabases ? notebookBackupsConfig(options.backupDatabases) : undefined,
  });
}

/**
 * Email every site admin (`ADMIN_EMAILS`) about newly firing alerts and new
 * error issues: batched every 5 minutes, at most one email per 15 minutes
 * and 12 a day. Call once at startup, after email is configured.
 */
export function startNotebookOpsNotifier(email: EmailSenderLike, from: string) {
  return startOpsNotifier({
    product: "notebook",
    dbKey: getNotebookOpsDbKey(),
    issuesDbKey: getNotebookIssuesDbKey(),
    send: adminEmailSender(email, from),
  });
}
