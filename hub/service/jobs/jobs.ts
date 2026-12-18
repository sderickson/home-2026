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
  hubServiceStorage,
  type HubServiceContext,
} from "@sderickson/hub-service-common";
import { hubCronJobs } from "@sderickson/hub-cron";
import { operationJsonSpec as raiseTestErrorMaintenanceOperationJsonSpec } from "@saflib/errors-spec/operations/raiseTestErrorMaintenance";
import { operationJsonSpec as runOpsDiagnosticProbeOperationJsonSpec } from "@saflib/ops-spec/operations/runOpsDiagnosticProbe";
import { operationJsonSpec as runOpsBackupsMaintenanceOperationJsonSpec } from "@saflib/ops-spec/operations/runOpsBackupsMaintenance";
import { operationJsonSpec as runSupportAutoCloseMaintenanceOperationJsonSpec } from "@saflib/support-spec/operations/runSupportAutoCloseMaintenance";

/**
 * Reviewed map of which hub operations may enqueue which operations.
 * Validated against the bundled OpenAPI spec at startup.
 */
export const hubTriggerMap: TriggerMap = {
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
export const hubJobOperations: JobOperationConfigMap = {
  raiseTestErrorMaintenance: { timeoutMs: 30_000 },
  // Backs up every database; if they grow past this, split per database.
  runOpsBackupsMaintenance: { timeoutMs: 120_000, maxAttempts: 2 },
  // Safe to retry: a ticket already reminded or closed is skipped.
  runSupportAutoCloseMaintenance: { timeoutMs: 60_000, maxAttempts: 3 },
};

/**
 * Every OpenAPI document jobs may target or be enqueued from: the hub
 * spec, plus the errors test operation, the ops self-test (so the
 * Diagnostics failing-job probe validates), backups and the support
 * auto-close.
 */
export const hubJobsApiSpec = (productSpec: OpenApiDocument): OpenApiDocument[] => [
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
export const getHubJobsDbKey = jobsDbAccessor.getDbKey;

/**
 * Validates `hubTriggerMap` / `hubJobOperations` against `apiSpec`
 * (the composition root passes the hub spec) and `cron:` trigger keys
 * against registered `hubCronJobs`, then starts the jobs runtime.
 */
export const runHubJobs = (
  context: HubServiceContext,
  apiSpec: OpenApiDocument,
) => {
  return hubServiceStorage.run(context, async () => {
    validateCronTriggerKeys(hubTriggerMap, Object.keys(hubCronJobs));

    return runJobs({
      // No change events are published yet, so there is nothing to forward.
      publishChange: () => {},
      triggerMap: hubTriggerMap,
      operationConfig: hubJobOperations,
      apiSpec: hubJobsApiSpec(apiSpec),
      targetSocketPath:
        (
          typedEnv as {
            HUB_SERVICE_INTERNAL_SOCKET?: string;
          }
        ).HUB_SERVICE_INTERNAL_SOCKET ?? "/tmp/hub-internal.sock",
      dbKey: getHubJobsDbKey(),
    });
  });
};
