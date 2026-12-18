import { createProductHttpApp, type HttpRouterMount } from "@saflib/express";
import { isDevelopmentDeployment } from "@saflib/env";
import type express from "express";
import type { Request } from "express";
import type { DbKey } from "@saflib/drizzle";
import { createEmailsRouter } from "@saflib/email-service";
import { createDevErrorsRouter, createErrorsRouter } from "@saflib/errors-http";
import { createDevLogsRouter } from "@saflib/node-log-http";
import { resolveEmailServiceFromEnv } from "@saflib/vendors-brevo";
import { baseDb, baseDbManager } from "@sderickson/notebook-db/instances";
import { createKratosAdminRouter } from "@saflib/ory-kratos-http";
import { createProductEventsRouter, productEventNames } from "@saflib/analytics-http";
import { kratosCheck, probeCheck } from "@saflib/ops-http";
import { jobsDb } from "@saflib/jobs-db";
import { cronDb } from "@saflib/cron-db";
import { auditDb } from "@saflib/audit-db/instances";
import { createNotebookOpsRouter, getNotebookRateLimitDbPath, isOpsApiRequest } from "@sderickson/notebook-ops";
import { jsonSpec } from "@sderickson/notebook-spec";
import {
  baseAuditRecorderMiddleware,
  createNotebookAuditRouter,
} from "@sderickson/notebook-audit";
import {
  baseServiceStorage,
  type NotebookServiceContextOptions,
  makeContext,
} from "@sderickson/notebook-service-common/context";
import { createCronHealthCheck, createCronRouter, cronDigestTile } from "@saflib/cron-http";
import { baseJobs, getNotebookCronDbKey } from "@sderickson/notebook-cron";
import { createJobsHealthCheck, createJobsRouter, jobsDiagnosticProbe, jobsDigestTile } from "@saflib/jobs-http";
import { getNotebookJobsDbKey } from "@sderickson/notebook-jobs";
import { createMetricsRouter } from "@saflib/node-metrics-http";

export type { HttpRouterMount } from "@saflib/express";

export type BuildNotebookHttpAppOptions = NotebookServiceContextOptions & {
  /**
   * Feature routers. The composition root (`service/monolith/http.ts`) passes
   * every one; route tests pass the routers they exercise.
   */
  mounts: HttpRouterMount[];
  /**
   * Requests that skip the session gate. The composition root passes the
   * reviewed public-route list; route tests derive it from `x-public`
   * (`publicRouteMatcher`).
   */
  isPublicRoute: (req: Request) => boolean;
};

export type NotebookHttpAppLease = {
  app: express.Express;
  baseDbKey: DbKey;
};

/**
 * The notebook service's HTTP app: {@link createProductHttpApp} with the notebook
 * service context, audit recorder, and the platform routers (ops, audit,
 * site-admin identities, jobs, cron) after the feature routers.
 */
export function buildNotebookHttpApp(
  options: BuildNotebookHttpAppOptions,
): NotebookHttpAppLease {
  const dbKey = options.baseDbKey ?? baseDb.connect();
  const context = makeContext({
    baseDbKey: dbKey,
    ...(options.auditDbKey !== undefined
      ? { auditDbKey: options.auditDbKey }
      : {}),
  });

  const app = createProductHttpApp({
    globalMiddleware: { disableCors: true },
    runInContext: (next) => baseServiceStorage.run(context, next),
    publicRouters: [
      createErrorsRouter(),
      // Browser product events: only names declared in the spec's ProductEvent.
      createProductEventsRouter({
        allowedEvents: productEventNames(jsonSpec),
        rateLimitDbPath: getNotebookRateLimitDbPath(),
      }),
      // Development-only observability routes.
      ...(isDevelopmentDeployment()
        ? [
            createDevErrorsRouter(),
            createDevLogsRouter(),
            createEmailsRouter({ emailService: resolveEmailServiceFromEnv() }),
            createMetricsRouter(),
          ]
        : []),
    ],
    isPublicRoute: options.isPublicRoute,
    // The ops API (/ops/*) checks its own security: an ops token, or a site
    // admin's session.
    deferAuth: isOpsApiRequest,
    afterAuth: [baseAuditRecorderMiddleware()],
    mounts: options.mounts,
    platformRouters: [
      createNotebookOpsRouter({
        healthChecks: [
          probeCheck("notebook-db", async () => {
            baseDbManager.get(dbKey)!.$client.prepare("select 1").get();
          }),
          createJobsHealthCheck({ getDbKey: getNotebookJobsDbKey }),
          createCronHealthCheck({ getDbKey: getNotebookCronDbKey }),
          kratosCheck(),
        ],
        // Overview tiles beyond the ops API's own.
        digestTiles: [
          jobsDigestTile({ getDbKey: getNotebookJobsDbKey }),
          cronDigestTile({ getDbKey: getNotebookCronDbKey, jobs: baseJobs }),
        ],
        // Self-test probes beyond the ops API's own: a job that fails on
        // purpose (allowed in notebook-jobs' trigger map).
        diagnosticProbes: [jobsDiagnosticProbe({ getDbKey: getNotebookJobsDbKey })],
        // App-managed backups (ops is added by notebook-ops).
        backupDatabases: [
          { name: "main", path: () => baseDb.getDbPath(dbKey) ?? null },
          { name: "audit", path: () => auditDb.getDbPath(context.auditDbKey) ?? null },
          { name: "jobs", path: () => jobsDb.getDbPath(getNotebookJobsDbKey()) ?? null },
          { name: "cron", path: () => cronDb.getDbPath(getNotebookCronDbKey()) ?? null },
        ],
      }),
      createNotebookAuditRouter(),
      // Site-admin identity routes (UserRef lookups, Users page).
      createKratosAdminRouter(),
      createJobsRouter({ dbKey: getNotebookJobsDbKey() }),
      createCronRouter({
        dbKey: getNotebookCronDbKey(),
        jobs: baseJobs,
        // Ticks enqueue via runNotebookCron in the monolith; the router is admin-only.
        enqueueJob: async () => ({}),
      }),
    ],
  });

  return { app, baseDbKey: dbKey };
}
