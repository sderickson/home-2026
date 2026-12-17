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
  isOpsApiRequest,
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
import type { SecretStore } from "@saflib/secret-store";
import { getSafReporters } from "@saflib/node";

export { isOpsApiRequest };

const dataDir = path.join(path.dirname(fileURLToPath(import.meta.url)), "data");

const opsDbAccessor = createOnDiskDbKeyAccessor({
  packageUrl: import.meta.url,
  filePrefix: "ops-db",
  connect: opsDb.connect,
});

/** Opaque key for `@saflib/ops-db` (ops tokens), separate from the main app DB. */
export const getHubOpsDbKey = opsDbAccessor.getDbKey;

/**
 * The backups config for the ops API: the product's databases plus ops' and Kratos's,
 * stored where {@link backupsStore} says, or none.
 */
function hubBackupsConfig(databases: BackupDatabase[]): OpsBackupsConfig | undefined {
  const store = backupsStore();
  if (!store) return undefined;
  const ops: BackupDatabase = { name: "ops", path: () => opsDb.getDbPath(getHubOpsDbKey()) ?? null };
  // Kratos's SQLite file, when its volume is mounted here.
  const kratosPath = process.env.KRATOS_SQLITE_PATH?.trim();
  const all = [...databases, ops, ...(kratosPath ? [{ name: "kratos", path: kratosPath }] : [])];
  return { databases: all, store, retentionDays: 14, preMigrationDir };
}

/**
 * Give backups their Spaces key from the secret store (see
 * `internal/backups-store.ts`). Call at startup once the secret store is
 * configured, before any backup runs; a key that's missing is logged and
 * backups to the bucket then fail (Status: Backups says so).
 */
export async function configureHubBackups(store: SecretStore): Promise<void> {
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
export function enableHubPreMigrationBackups() {
  return enablePreMigrationBackups(preMigrationDir);
}

/** Rate-limit counts (SQLite), on this package's data volume so blue/green share them. */
export const getHubRateLimitDbPath = () =>
  path.join(dataDir, `rate-limit-${process.env.DEPLOYMENT_NAME ?? "development"}.sqlite`);

const logsDbAccessor = createOnDiskDbKeyAccessor({
  packageUrl: import.meta.url,
  filePrefix: "logs-db",
  connect: logsDb.connect,
});

/** Opaque key for `@saflib/node-log-db` (persisted, redacted logs). */
export const getHubLogsDbKey = logsDbAccessor.getDbKey;

const issuesDbAccessor = createOnDiskDbKeyAccessor({
  packageUrl: import.meta.url,
  filePrefix: "issues-db",
  connect: issuesDb.connect,
});

/** Opaque key for `@saflib/errors-db` (grouped errors and warnings). */
export const getHubIssuesDbKey = issuesDbAccessor.getDbKey;

/**
 * Record server errors and warnings as grouped issues (`GET /ops/issues`),
 * alongside Sentry, which stays the hub's error service. Call once at
 * startup.
 */
export function installHubIssueCollector() {
  addErrorCollector(createIssueCollector({ getDbKey: getHubIssuesDbKey }));
  startIssueRetention(getHubIssuesDbKey);
}

/**
 * Persist this process's logs (redacted, searchable, retained 14 days / 512 MB)
 * for `GET /ops/logs`. Call once at startup, after `setServiceName`.
 */
export function enableHubPersistentLogs() {
  addTransport(
    createPersistentLogTransport({
      getDbKey: getHubLogsDbKey,
      // A log call that leaks a secret or PII becomes a warn issue to fix.
      onRedaction: createRedactionIssueRecorder({
        getDbKey: getHubIssuesDbKey,
        version: currentVersion(),
      }),
    }),
  );
}

/** Options for {@link createHubOpsRouter}: what the product adds to the ops API. */
interface CreateHubOpsRouterOptions {
  /** Checks beyond the defaults (process, and disk for this package's data volume). */
  healthChecks?: HealthCheck[];
  /** Overview tiles beyond the ops API's own (jobs, cron, audit, product queues). */
  digestTiles?: DigestTileProvider[];
  /** Self-test probes beyond the ops API's own (failing job, audit event). */
  diagnosticProbes?: DiagnosticProbe[];
  /** The databases to back up (ops and Kratos are added); stored where `internal/backups-store.ts` says. */
  backupDatabases?: BackupDatabase[];
  /** The audit log for `GET /ops/audit` (`opsAuditSource` from audit-http). */
  audit?: OpsAuditSource;
  /** Support tickets for `/ops/support/*` (`opsSupportSource` from support-http). */
  support?: OpsSupportSource;
}

/**
 * The ops API (`/ops/*`, by ops token) and token admin (`/admin/ops-tokens`,
 * site admin) for hub. Mount with the platform routers, and pass
 * {@link isOpsApiRequest} as `deferAuth` so the session gate lets ops calls
 * through to their own security.
 */
export function createHubOpsRouter(options: CreateHubOpsRouterOptions = {}) {
  return createOpsRouter({
    dbKey: getHubOpsDbKey(),
    logsDbKey: getHubLogsDbKey(),
    issuesDbKey: getHubIssuesDbKey(),
    healthChecks: [diskCheck({ path: dataDir }), ...(options.healthChecks ?? [])],
    // PromQL via the host's prom-label-proxy, confined to saf_app="hub"
    // (set by this app's scrape config) plus host metrics.
    metrics: { app: "hub" },
    // The tokens the platform's Alertmanager and log shipper post with (one
    // each), kept in the data volume; saf-deploy up hands them over.
    ingestTokenDir: path.join(dataDir, "ingest-tokens"),
    digestTiles: options.digestTiles,
    diagnosticProbes: options.diagnosticProbes,
    audit: options.audit,
    support: options.support,
    backups: options.backupDatabases ? hubBackupsConfig(options.backupDatabases) : undefined,
  });
}

/**
 * Email every site admin (`ADMIN_EMAILS`) about newly firing alerts and new
 * error issues: batched every 5 minutes, at most one email per 15 minutes
 * and 12 a day. Call once at startup, after email is configured.
 */
export function startHubOpsNotifier(email: EmailSenderLike, from: string) {
  return startOpsNotifier({
    product: "hub",
    dbKey: getHubOpsDbKey(),
    issuesDbKey: getHubIssuesDbKey(),
    send: adminEmailSender(email, from),
  });
}
