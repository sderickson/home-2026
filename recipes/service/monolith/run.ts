import { startRecipesService } from "./index.ts";
import { collectSystemMetrics, setServiceName } from "@saflib/node";
import { getGitHashes } from "@saflib/node/git-hashes";
import { validateEnv } from "@saflib/env";
import { configureMockErrors } from "@saflib/errors-service";
import envSchema from "./env.schema.combined.json" with { type: "json" };
import { initSentry } from "@saflib/vendors-sentry-node";
import { startOryKratosService } from "@saflib/ory-kratos-http";
import { createCourierCallbacks } from "@sderickson/hub-kratos-courier";
import { initializeDependencies } from "@sderickson/recipes-service";
import { getSecretStore } from "@saflib/vendors-infisical";
import { getEmailClient } from "@sderickson/recipes-service-common";
import {
  configureRecipesBackups,
  enableRecipesPersistentLogs,
  enableRecipesPreMigrationBackups,
  installRecipesIssueCollector,
  startRecipesOpsNotifier,
} from "@sderickson/recipes-ops";

validateEnv(process.env, envSchema);
setServiceName("recipes");
// Before any database connects: snapshot databases that are about to migrate.
enableRecipesPreMigrationBackups();
// Process metrics (RSS, heap, event loop, GC) for Prometheus.
collectSystemMetrics();
// Redacted, searchable logs for GET /ops/logs (see @saflib/node-log-db).
enableRecipesPersistentLogs();

const { root, saflib } = getGitHashes();
console.log("[recipes] git hashes: root=%s saflib=%s", root, saflib);

configureMockErrors();
await initSentry();
// Grouped issues for GET /ops/issues, alongside Sentry.
installRecipesIssueCollector();

await initializeDependencies();
// The backups Space's key, from the secret store.
await configureRecipesBackups(getSecretStore());
// Batched, rate-limited email to site admins for new alerts and errors.
startRecipesOpsNotifier(getEmailClient(), "scotterickson.info alerts <noreply@scotterickson.info>");
startOryKratosService({ callbacks: createCourierCallbacks(getEmailClient()) });
startRecipesService();
