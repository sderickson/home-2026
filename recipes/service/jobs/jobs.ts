import { jobsDb } from "@saflib/jobs-db";
import {
  runJobs,
  validateCronTriggerKeys,
  type JobOperationConfigMap,
  type TriggerMap,
} from "@saflib/jobs-http";
import { createOnDiskDbKeyAccessor } from "@saflib/drizzle";
import { typedEnv } from "@saflib/env";
import type { OpenApiDocument } from "@saflib/openapi";
import {
  recipesServiceStorage,
  type RecipesServiceContext,
} from "@sderickson/recipes-service-common";
import { recipesCronJobs } from "@sderickson/recipes-cron";
import { operationJsonSpec as raiseTestErrorMaintenanceOperationJsonSpec } from "@saflib/errors-spec/operations/raiseTestErrorMaintenance";
import { operationJsonSpec as runOpsDiagnosticProbeOperationJsonSpec } from "@saflib/ops-spec/operations/runOpsDiagnosticProbe";
import { operationJsonSpec as runOpsBackupsMaintenanceOperationJsonSpec } from "@saflib/ops-spec/operations/runOpsBackupsMaintenance";
import { operationJsonSpec as runSupportAutoCloseMaintenanceOperationJsonSpec } from "@saflib/support-spec/operations/runSupportAutoCloseMaintenance";

/**
 * Reviewed map of which recipes operations may enqueue which operations.
 * Validated against the bundled OpenAPI spec at startup.
 */
export const recipesTriggerMap: TriggerMap = {
  // The admin's Diagnostics self-test enqueues a job that fails on purpose.
  runOpsDiagnosticProbe: ["raiseTestErrorMaintenance"],
  // HTTP/API callers → background targets (jobs/add-job).
  // BEGIN WORKFLOW AREA trigger-map FOR jobs/add-job
  // END WORKFLOW AREA
  "cron:backups": ["runOpsBackupsMaintenance"],
  "cron:supportAutoClose": ["runSupportAutoCloseMaintenance"],
  // Cron job names → background targets (cron/add-job).
  // BEGIN WORKFLOW AREA cron-trigger-map FOR cron/add-job
  // END WORKFLOW AREA
};

/** Per-target overrides (≤ 120s ceiling). */
export const recipesJobOperations: JobOperationConfigMap = {
  raiseTestErrorMaintenance: { timeoutMs: 30_000 },
  // Backs up every database; if they grow past this, split per database.
  runOpsBackupsMaintenance: { timeoutMs: 120_000, maxAttempts: 2 },
  // Safe to retry: a ticket already reminded or closed is skipped.
  runSupportAutoCloseMaintenance: { timeoutMs: 60_000, maxAttempts: 3 },
};

/**
 * Every OpenAPI document jobs may target or be enqueued from: the recipes
 * spec, plus the errors test operation, the ops self-test (so the
 * Diagnostics failing-job probe validates), backups and the support
 * auto-close.
 */
export const recipesJobsApiSpec = (productSpec: OpenApiDocument): OpenApiDocument[] => [
  productSpec,
  raiseTestErrorMaintenanceOperationJsonSpec as unknown as OpenApiDocument,
  runOpsDiagnosticProbeOperationJsonSpec as unknown as OpenApiDocument,
  runOpsBackupsMaintenanceOperationJsonSpec as unknown as OpenApiDocument,
  runSupportAutoCloseMaintenanceOperationJsonSpec as unknown as OpenApiDocument,
];

const jobsDbAccessor = createOnDiskDbKeyAccessor({
  packageUrl: import.meta.url,
  filePrefix: "jobs-db",
  connect: jobsDb.connect,
});

/** Opaque key for `@saflib/jobs-db` (separate from the main app DB). */
export const getRecipesJobsDbKey = jobsDbAccessor.getDbKey;

/**
 * Validates `recipesTriggerMap` / `recipesJobOperations` against `apiSpec`
 * (the composition root passes the recipes spec) and `cron:` trigger keys
 * against registered `recipesCronJobs`, then starts the jobs runtime.
 */
export const runRecipesJobs = (
  context: RecipesServiceContext,
  apiSpec: OpenApiDocument,
) => {
  return recipesServiceStorage.run(context, async () => {
    validateCronTriggerKeys(recipesTriggerMap, Object.keys(recipesCronJobs));

    return runJobs({
      // No change events are published yet, so there is nothing to forward.
      publishChange: () => {},
      triggerMap: recipesTriggerMap,
      operationConfig: recipesJobOperations,
      apiSpec: recipesJobsApiSpec(apiSpec),
      targetSocketPath:
        (
          typedEnv as {
            RECIPES_SERVICE_INTERNAL_SOCKET?: string;
          }
        ).RECIPES_SERVICE_INTERNAL_SOCKET ?? "/tmp/recipes-internal.sock",
      dbKey: getRecipesJobsDbKey(),
    });
  });
};
