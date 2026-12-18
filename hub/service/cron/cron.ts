import { cronDb } from "@saflib/cron-db";
import { runCron, type CronEnqueuer, type JobsMap } from "@saflib/cron-http";
import { createOnDiskDbKeyAccessor } from "@saflib/drizzle";
import {
  hubServiceStorage,
  type HubServiceContext,
} from "@sderickson/hub-service-common";
// BEGIN WORKFLOW AREA job-imports FOR cron/add-job
// END WORKFLOW AREA

/**
 * Hub's cron schedules, each off until a site admin turns it on. Every
 * entry needs a `cron:<name>` key in hub-jobs' trigger map.
 */
export const hubCronJobs: JobsMap = {
  // The app's daily backups (Status: Backups). Disabled until an admin turns it on.
  backups: {
    schedule: "0 3 * * *",
    enqueue: {
      operationId: "runOpsBackupsMaintenance",
      request: { body: {} },
    },
  },
  // Support tickets waiting on the user: a reminder after a week, closed a
  // week after that. Disabled until an admin turns it on.
  supportAutoClose: {
    schedule: "0 15 * * *",
    enqueue: {
      operationId: "runSupportAutoCloseMaintenance",
      request: { body: {} },
    },
  },
  // BEGIN WORKFLOW AREA job-map FOR cron/add-job
  // END WORKFLOW AREA
};

const cronDbAccessor = createOnDiskDbKeyAccessor({
  packageUrl: import.meta.url,
  filePrefix: "cron-db",
  connect: cronDb.connect,
});

/**
 * Opaque key for `@saflib/cron-db` (not the main app DB key). Use this for
 * `createCronRouter` and `runCron`.
 */
export const getHubCronDbKey = cronDbAccessor.getDbKey;

/**
 * Starts hub's cron scheduler in hub's service context; each tick enqueues
 * its job through `enqueueJob` (the jobs app's socket).
 */
export const runHubCron = (
  context: HubServiceContext,
  enqueueJob: CronEnqueuer,
) => {
  return hubServiceStorage.run(context, () =>
    runCron({
      jobs: hubCronJobs,
      dbKey: getHubCronDbKey(),
      enqueueJob,
    }),
  );
};
