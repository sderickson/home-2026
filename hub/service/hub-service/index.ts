import { startExpressServer } from "@saflib/express";
import { createJobsApp, makeCronEnqueuer } from "@saflib/jobs-http";
import { createHubHttpApp } from "@sderickson/hub-http";
import { runHubCron } from "@sderickson/hub-cron";
import { hubDb } from "@sderickson/hub-db";
import {
  getHubJobsDbKey,
  hubJobOperations,
  hubJobsApiSpec,
  hubTriggerMap,
  runHubJobs,
} from "@sderickson/hub-jobs";
import { jsonSpec } from "@sderickson/hub-spec";
import { makeSubsystemReporters } from "@saflib/node";
import { typedEnv } from "./env.ts";
import { makeContext } from "@sderickson/hub-service-common";

export async function startHubService() {
  const { log, logError } = makeSubsystemReporters("init", "main");
  try {
    log.info("Starting up hub service...");
    log.info("Connecting to hub-db...");
    const dbKey = hubDb.connect({ onDisk: true });
    const context = makeContext({ hubDbKey: dbKey });
    log.info("hub-db connection complete.");

    const jobsSocketPath =
      (typedEnv as { HUB_SERVICE_JOBS_SOCKET?: string }).HUB_SERVICE_JOBS_SOCKET ??
      "/tmp/hub-jobs-internal.sock";
    const internalSocketPath =
      (typedEnv as { HUB_SERVICE_INTERNAL_SOCKET?: string })
        .HUB_SERVICE_INTERNAL_SOCKET ?? "/tmp/hub-internal.sock";

    log.info("Starting hub-cron...");
    await runHubCron(context, makeCronEnqueuer({ jobsSocketPath }));
    log.info("hub-cron startup complete.");

    log.info("Starting hub-jobs runtime...");
    await runHubJobs(context, jsonSpec);
    log.info("hub-jobs runtime startup complete.");

    log.info("Starting hub-jobs app...");
    const jobsApp = createJobsApp({
      triggerMap: hubTriggerMap,
      operationConfig: hubJobOperations,
      apiSpec: hubJobsApiSpec(jsonSpec),
      targetSocketPath: internalSocketPath,
      dbKey: getHubJobsDbKey(),
    });
    startExpressServer(jobsApp, { socketPath: jobsSocketPath });
    log.info("hub-jobs app listening on " + jobsSocketPath);

    log.info("Starting hub-http...");
    const expressApp = createHubHttpApp(context);
    // Jobs call their targets on the internal socket.
    startExpressServer(expressApp, {
      port: parseInt(
        typedEnv.HUB_SERVICE_HTTP_HOST.split(":")[1] || "3000",
        10,
      ),
      socketPath: internalSocketPath,
    });
    log.info("hub-http startup complete.");
  } catch (error) {
    logError(error);
  }
}
