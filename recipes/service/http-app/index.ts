import { createCronHealthCheck, createCronRouter, cronDigestTile } from "@saflib/cron-http";
import { cronDb } from "@saflib/cron-db";
import type { DbKey } from "@saflib/drizzle";
import { isDevelopmentDeployment } from "@saflib/env";
import { createEmailsRouter } from "@saflib/email-service";
import { resolveEmailServiceFromEnv } from "@saflib/vendors-brevo";
import { createDevErrorsRouter, createErrorsRouter } from "@saflib/errors-http";
import { createProductHttpApp, type HttpRouterMount } from "@saflib/express";
import { createJobsHealthCheck, createJobsRouter, jobsDiagnosticProbe, jobsDigestTile } from "@saflib/jobs-http";
import { jobsDb } from "@saflib/jobs-db";
import { kratosCheck, probeCheck } from "@saflib/ops-http";
import { recipesDbManager } from "@sderickson/recipes-db/instances";
import { recipesDb } from "@sderickson/recipes-db";
import { createRecipesOpsRouter, getRecipesRateLimitDbPath, isOpsApiRequest } from "@sderickson/recipes-ops";
import { createSqliteStore } from "@saflib/rate-limit";
import { createProductEventsRouter, productEventNames } from "@saflib/analytics-http";
import { jsonSpec } from "@sderickson/recipes-spec";
import { supportDb } from "@saflib/support-db";
import { createSupportRouter } from "@saflib/support-http/router";
import { opsSupportSource } from "@saflib/support-http/lib/ops-support-source";
import { supportDigestTile } from "@saflib/support-http/lib/digest-tile";
import { getRecipesSupportDbKey } from "@sderickson/recipes-db/support-db";
import { getEmailClient } from "@sderickson/recipes-service-common";
import { recipesSupportNotifier } from "./support.ts";
import { createDevLogsRouter } from "@saflib/node-log-http";
import { createMetricsRouter } from "@saflib/node-metrics-http";
import type express from "express";
import type { Request } from "express";
import {
  getRecipesCronDbKey,
  recipesCronJobs,
} from "@sderickson/recipes-cron";
import { getRecipesJobsDbKey } from "@sderickson/recipes-jobs";
import {
  makeContext,
  recipesServiceStorage,
  type RecipesServiceContextOptions,
} from "@sderickson/recipes-service-common";

export type { HttpRouterMount } from "@saflib/express";

export type BuildRecipesHttpAppOptions = RecipesServiceContextOptions & {
  /**
   * Feature routers. The composition root (`@sderickson/recipes-service`)
   * passes every one; route tests pass the routers they exercise.
   */
  mounts: HttpRouterMount[];
  /**
   * Requests that skip the session gate. The composition root passes the
   * reviewed public-route list; route tests derive it from `x-public`
   * (`publicRouteMatcher`).
   */
  isPublicRoute: (req: Request) => boolean;
};

export type RecipesHttpAppLease = {
  app: express.Express;
  recipesDbKey: DbKey;
};

/**
 * The recipes service's HTTP app: `createProductHttpApp` with the recipes
 * service context, error reporting (and dev observability) before the auth
 * gate, and the ops, jobs and cron routers after the feature routers.
 */
export function buildRecipesHttpApp(
  options: BuildRecipesHttpAppOptions,
): RecipesHttpAppLease {
  const { mounts, isPublicRoute, ...contextOptions } = options;
  const context = makeContext(contextOptions);

  const app = createProductHttpApp({
    globalMiddleware: { disableCors: true },
    runInContext: (next) => recipesServiceStorage.run(context, next),
    publicRouters: [
      // Always-on error chrome (CSP ingest + admin test-error).
      createErrorsRouter(),
      // Browser product events: only names declared in the spec's ProductEvent.
      createProductEventsRouter({
        allowedEvents: productEventNames(jsonSpec),
        rateLimitDbPath: getRecipesRateLimitDbPath(),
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
    isPublicRoute,
    // The ops API (/ops/*) checks its own security: an ops token, or a site
    // admin's session.
    deferAuth: isOpsApiRequest,
    mounts,
    platformRouters: [
      createRecipesOpsRouter({
        healthChecks: [
          probeCheck("recipes-db", async () => {
            recipesDbManager.get(context.recipesDbKey)!.$client.prepare("select 1").get();
          }),
          createJobsHealthCheck({ getDbKey: getRecipesJobsDbKey }),
          createCronHealthCheck({ getDbKey: getRecipesCronDbKey }),
          kratosCheck(),
        ],
        // Overview tiles beyond the ops API's own.
        digestTiles: [
          jobsDigestTile({ getDbKey: getRecipesJobsDbKey }),
          cronDigestTile({ getDbKey: getRecipesCronDbKey, jobs: recipesCronJobs }),
          supportDigestTile({ getDbKey: getRecipesSupportDbKey }),
        ],
        // Self-test probes beyond the ops API's own: a job that fails on
        // purpose (allowed in recipes-jobs' trigger map).
        diagnosticProbes: [jobsDiagnosticProbe({ getDbKey: getRecipesJobsDbKey })],
        // Support tickets for agents: read, note, draft (GET/POST /ops/support/*),
        // and marked deployed by commits' Support-Ticket: trailers.
        support: opsSupportSource({ getDbKey: getRecipesSupportDbKey }),
        // App-managed backups (ops is added by recipes-ops).
        backupDatabases: [
          { name: "main", path: () => recipesDb.getDbPath(context.recipesDbKey) ?? null },
          { name: "jobs", path: () => jobsDb.getDbPath(getRecipesJobsDbKey()) ?? null },
          { name: "cron", path: () => cronDb.getDbPath(getRecipesCronDbKey()) ?? null },
          { name: "support", path: () => supportDb.getDbPath(getRecipesSupportDbKey()) ?? null },
        ],
      }),
      // Support tickets: users' own (/support), site admins' (/admin/support)
      // and the daily reminder/auto-close job's target.
      createSupportRouter({
        dbKey: getRecipesSupportDbKey(),
        rateLimitStore: createSqliteStore({ path: getRecipesRateLimitDbPath(), name: "support-writes" }),
        notifier: recipesSupportNotifier(getEmailClient),
      }),
      createJobsRouter({ dbKey: getRecipesJobsDbKey() }),
      createCronRouter({
        dbKey: getRecipesCronDbKey(),
        jobs: recipesCronJobs,
        // Ticks enqueue via runRecipesCron in the service; the router is admin-only.
        enqueueJob: async () => ({}),
      }),
    ],
  });

  return { app, recipesDbKey: context.recipesDbKey };
}
