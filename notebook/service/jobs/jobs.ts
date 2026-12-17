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
  baseServiceStorage,
  type NotebookServiceContext,
} from "@sderickson/notebook-service-common/context";
import { baseJobs } from "@sderickson/notebook-cron";

/**
 * Reviewed map of which notebook operations may enqueue which operations.
 * Validated against the bundled OpenAPI spec at startup.
 */
export const baseTriggerMap: TriggerMap = {
  startJobsDemo: ["jobsDemoStepB"],
  jobsDemoStepB: ["jobsDemoStepC"],
  // HTTP/API callers → background targets (jobs/add-job).
  // BEGIN WORKFLOW AREA trigger-map FOR jobs/add-job
  // END WORKFLOW AREA
  "cron:jobsDemoKick": ["jobsDemoStepB"],
  // Cron job names → background targets (cron/add-job). Template stub uses the
  // demo step so the golden product validates; replace operationId when adding.
  // BEGIN WORKFLOW AREA cron-trigger-map FOR cron/add-job

  // END WORKFLOW AREA
};

/** Per-target overrides (≤ 120s ceiling). */
export const baseJobOperations: JobOperationConfigMap = {
  jobsDemoStepB: { timeoutMs: 30_000, maxAttempts: 5 },
  jobsDemoStepC: { timeoutMs: 30_000 },
};

const jobsDbAccessor = createOnDiskDbKeyAccessor({
  packageUrl: import.meta.url,
  filePrefix: "jobs-db",
  connect: jobsDb.connect,
});

/** Opaque key for `@saflib/jobs-db` (separate from the main app DB). */
export const getNotebookJobsDbKey = jobsDbAccessor.getDbKey;

/**
 * Validates `baseTriggerMap` / `baseJobOperations` against `apiSpec` (the
 * product's OpenAPI document, passed in by the composition root) and `cron:`
 * trigger keys against registered `baseJobs`, then starts the jobs runtime.
 */
export const runNotebookJobs = (
  context: NotebookServiceContext,
  apiSpec: OpenApiDocument,
) => {
  return baseServiceStorage.run(context, async () => {
    validateCronTriggerKeys(baseTriggerMap, Object.keys(baseJobs));

    return runJobs({
      // No change events are published yet, so there is nothing to forward.
      publishChange: () => {},
      triggerMap: baseTriggerMap,
      operationConfig: baseJobOperations,
      apiSpec,
      targetSocketPath:
        (
          typedEnv as {
            NOTEBOOK_SERVICE_INTERNAL_SOCKET?: string;
          }
        ).NOTEBOOK_SERVICE_INTERNAL_SOCKET ?? "/tmp/notebook-internal.sock",
      dbKey: getNotebookJobsDbKey(),
    });
  });
};
