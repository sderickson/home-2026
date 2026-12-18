import { startNotebookService } from "./index.ts";
import { collectSystemMetrics, setServiceName } from "@saflib/node";
import { getGitHashes } from "@saflib/node/git-hashes";
import { validateEnv } from "@saflib/env";
import { configureMockErrors } from "@saflib/errors-service";
import envSchema from "./env.schema.combined.json" with { type: "json" };
import { getSecretStore } from "@saflib/vendors-infisical";
import { getEmailClient } from "@sderickson/notebook-service-common/email";
import { initializeDependencies } from "./dependencies.ts";
import {
  configureNotebookBackups,
  enableNotebookPersistentLogs,
  enableNotebookPreMigrationBackups,
  installNotebookIssueCollector,
  startNotebookOpsNotifier,
} from "@sderickson/notebook-ops";

validateEnv(process.env, envSchema);
setServiceName("notebook");
// Before any database connects: snapshot databases that are about to migrate.
enableNotebookPreMigrationBackups();
// Process metrics (RSS, heap, event loop, GC) for Prometheus.
collectSystemMetrics();
// Redacted, searchable logs for GET /ops/logs (see @saflib/node-log-db).
enableNotebookPersistentLogs();

const { root, saflib } = getGitHashes();
console.log("[notebook] git hashes: root=%s saflib=%s", root, saflib);

// No vendor error backend: the in-memory service keeps CSP ingest and client
// error reporting working, and grouped issues (GET /ops/issues) record them.
configureMockErrors();
installNotebookIssueCollector();

await initializeDependencies();
// The backups Space's key, from the secret store.
await configureNotebookBackups(getSecretStore());
// Batched, rate-limited email to site admins for new alerts and errors.
startNotebookOpsNotifier(getEmailClient(), "scotterickson.info alerts <noreply@scotterickson.info>");

await startNotebookService();
