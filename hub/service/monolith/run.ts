import { startHubService } from "./index.ts";
import {
  collectSystemMetrics,
  configureInternalAssertionKeys,
  setServiceName,
} from "@saflib/node";
import { getGitHashes } from "@saflib/node/git-hashes";
import { validateEnv } from "@saflib/env";
import envSchema from "./env.schema.combined.json" with { type: "json" };
import { initSentry } from "@saflib/vendors-sentry-node";
import { startOryKratosService } from "@saflib/ory-kratos-http";
import { createCourierCallbacks } from "@sderickson/hub-kratos-courier";
import { setEmailClient } from "@sderickson/hub-service-common";
import {
  configureSecretStore,
  getSecretStore,
} from "@saflib/vendors-infisical";
import { configureEmail } from "@saflib/vendors-brevo";
import { configureAnalytics } from "@saflib/vendors-posthog";
import {
  configureHubBackups,
  enableHubPersistentLogs,
  enableHubPreMigrationBackups,
  installHubIssueCollector,
  startHubOpsNotifier,
} from "@sderickson/hub-ops";

validateEnv(process.env, envSchema);
setServiceName("hub");
// Before any database connects: snapshot databases that are about to migrate.
enableHubPreMigrationBackups();
// Process metrics (RSS, heap, event loop, GC) for Prometheus.
collectSystemMetrics();
// Redacted, searchable logs for GET /ops/logs (see @saflib/node-log-db).
enableHubPersistentLogs();

const { root, saflib } = getGitHashes();
console.log("[hub] git hashes: root=%s saflib=%s", root, saflib);

await initSentry();
// Grouped issues for GET /ops/issues, alongside Sentry.
installHubIssueCollector();

configureSecretStore();
// Signs and checks internal calls: cron enqueuing jobs, jobs calling the API.
await configureInternalAssertionKeys(getSecretStore());
// The backups Space's key, from the secret store.
await configureHubBackups(getSecretStore());
const email = await configureEmail(getSecretStore());
// For the support notifier (hub-http), which emails on ticket changes.
setEmailClient(email);
// Product events: PostHog when POSTHOG_PROJECT_API_KEY is set, else
// in-memory. Either way each event is logged and counted.
configureAnalytics();
// Batched, rate-limited email to site admins for new alerts and errors.
startHubOpsNotifier(email, "scotterickson.info alerts <noreply@scotterickson.info>");
startOryKratosService({ callbacks: createCourierCallbacks(email) });
startHubService();
