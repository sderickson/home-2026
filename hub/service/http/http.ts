import { createCronHealthCheck, createCronRouter, cronDigestTile } from "@saflib/cron-http";
import { cronDb } from "@saflib/cron-db";
import { createProductHttpApp } from "@saflib/express";
import { createJobsHealthCheck, createJobsRouter, jobsDiagnosticProbe, jobsDigestTile } from "@saflib/jobs-http";
import { jobsDb } from "@saflib/jobs-db";
import { getHubCronDbKey, hubCronJobs } from "@sderickson/hub-cron";
import { getHubJobsDbKey } from "@sderickson/hub-jobs";
import { isDevelopmentDeployment } from "@saflib/env";
import { createEmailsRouter } from "@saflib/email-service";
import { resolveEmailServiceFromEnv } from "@saflib/vendors-brevo";
import { createDevErrorsRouter, createErrorsRouter } from "@saflib/errors-http";
import { createDevLogsRouter } from "@saflib/node-log-http";
import { createMetricsRouter } from "@saflib/node-metrics-http";
import { createKratosAdminRouter } from "@saflib/ory-kratos-http";
import { kratosCheck, probeCheck } from "@saflib/ops-http";
import { hubDb } from "@sderickson/hub-db";
import { hubDbManager } from "@sderickson/hub-db/instances";
import { createHubOpsRouter, getHubRateLimitDbPath, isOpsApiRequest } from "@sderickson/hub-ops";
import { createSqliteStore } from "@saflib/rate-limit";
import { createProductEventsRouter, productEventNames } from "@saflib/analytics-http";
import { jsonSpec } from "@sderickson/hub-spec";
import { supportDb } from "@saflib/support-db";
import { createSupportRouter } from "@saflib/support-http/router";
import { opsSupportSource } from "@saflib/support-http/lib/ops-support-source";
import { supportDigestTile } from "@saflib/support-http/lib/digest-tile";
import { getHubSupportDbKey } from "@sderickson/hub-db/support-db";
import { getEmailClient } from "@sderickson/hub-service-common";
import { hubSupportNotifier } from "./support.ts";
import {
  hubServiceStorage,
  makeContext,
  type HubServiceContextOptions,
} from "@sderickson/hub-service-common";

/**
 * Creates the HTTP server for the hub service: `createProductHttpApp` with
 * hub's context, error reporting (and dev observability) before the auth
 * gate, and the platform routers (ops, support, jobs, cron, site-admin
 * identities) after it. Hub has no feature routers of its own.
 */
export function createHubHttpApp(options: HubServiceContextOptions) {
  const context = makeContext({ hubDbKey: options.hubDbKey ?? hubDb.connect() });

  return createProductHttpApp({
    globalMiddleware: { disableCors: true },
    runInContext: (next) => hubServiceStorage.run(context, next),
    publicRouters: [
      // Always-on error chrome (CSP ingest + admin test-error).
      createErrorsRouter(),
      // Browser product events: only names declared in the spec's ProductEvent.
      createProductEventsRouter({
        allowedEvents: productEventNames(jsonSpec),
        rateLimitDbPath: getHubRateLimitDbPath(),
      }),
      // Development-only observability routes (DEPLOYMENT_NAME=development).
      ...(isDevelopmentDeployment()
        ? [
            createDevErrorsRouter(),
            createDevLogsRouter(),
            // Sent emails, for admin's Emails page.
            createEmailsRouter({ emailService: resolveEmailServiceFromEnv() }),
            createMetricsRouter(),
          ]
        : []),
    ],
    // Every other hub route needs a session.
    isPublicRoute: () => false,
    // The ops API (/ops/*) checks its own security: an ops token, or a site
    // admin's session.
    deferAuth: isOpsApiRequest,
    mounts: [],
    platformRouters: [
      createHubOpsRouter({
        healthChecks: [
          probeCheck("hub-db", async () => {
            hubDbManager.get(context.hubDbKey)!.$client.prepare("select 1").get();
          }),
          createJobsHealthCheck({ getDbKey: getHubJobsDbKey }),
          createCronHealthCheck({ getDbKey: getHubCronDbKey }),
          kratosCheck(),
        ],
        // Overview tiles beyond the ops API's own.
        digestTiles: [
          supportDigestTile({ getDbKey: getHubSupportDbKey }),
          jobsDigestTile({ getDbKey: getHubJobsDbKey }),
          cronDigestTile({ getDbKey: getHubCronDbKey, jobs: hubCronJobs }),
        ],
        // Self-test probes beyond the ops API's own: a job that fails on
        // purpose (allowed in hub-jobs' trigger map).
        diagnosticProbes: [jobsDiagnosticProbe({ getDbKey: getHubJobsDbKey })],
        // Support tickets for agents: read, note, draft (GET/POST /ops/support/*),
        // and marked deployed by commits' Support-Ticket: trailers.
        support: opsSupportSource({ getDbKey: getHubSupportDbKey }),
        // Kratos's database is hub's (the identity owner), so hub backs it up.
        backupDatabases: [
          { name: "main", path: () => hubDb.getDbPath(context.hubDbKey) ?? null },
          { name: "support", path: () => supportDb.getDbPath(getHubSupportDbKey()) ?? null },
          { name: "jobs", path: () => jobsDb.getDbPath(getHubJobsDbKey()) ?? null },
          { name: "cron", path: () => cronDb.getDbPath(getHubCronDbKey()) ?? null },
        ],
      }),
      createJobsRouter({ dbKey: getHubJobsDbKey() }),
      createCronRouter({
        dbKey: getHubCronDbKey(),
        jobs: hubCronJobs,
        // Ticks enqueue via runHubCron in the service; the router is admin-only.
        enqueueJob: async () => ({}),
      }),
      // Support tickets: users' own (/support), site admins' (/admin/support)
      // and the daily reminder/auto-close job's target.
      createSupportRouter({
        dbKey: getHubSupportDbKey(),
        rateLimitStore: createSqliteStore({ path: getHubRateLimitDbPath(), name: "support-writes" }),
        notifier: hubSupportNotifier(getEmailClient),
      }),
      // Site-admin identity routes (UserRef lookups, Users page).
      createKratosAdminRouter(),
    ],
  });
}
