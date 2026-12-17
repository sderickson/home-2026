import {
  createRouter,
  createWebHistory,
  type RouterHistory,
  type RouteRecordRaw,
} from "vue-router";
import { adminLinks } from "@sderickson/notebook-links";
import PageNotFound from "@saflib/vue/components/PageNotFound.vue";
import { isDevelopmentDeployment } from "@saflib/vue/lib/wip-env";
import { scrollBehavior } from "@saflib/vue/lib/scroll-behavior";
import CronJobsAsync from "@saflib/cron-vue/pages/CronJobsAsync.vue";
import JobsAsync from "@saflib/jobs-vue/pages/JobsAsync.vue";
import SentEmailsAsync from "@saflib/email-vue/pages/SentEmailsAsync.vue";
import ProcessMetricsAsync from "@saflib/ops-vue/pages/ProcessMetricsAsync.vue";
import AuditLogsAsync from "@saflib/audit-vue/pages/AuditLogsAsync.vue";
import HomeAsync from "./pages/home/HomeAsync.vue";
import UsersAsync from "./pages/users/UsersAsync.vue";

// BEGIN WORKFLOW AREA page-imports FOR vue/add-view
// END WORKFLOW AREA

const devObservabilityRoutes: RouteRecordRaw[] = isDevelopmentDeployment()
  ? [
      {
        path: adminLinks.emails.path,
        component: SentEmailsAsync,
      },
      {
        path: adminLinks.metrics.path,
        component: ProcessMetricsAsync,
      },
    ]
  : [];

export const createAdminRouter = (options?: {
  history?: RouterHistory;
}) => {
  const routes: RouteRecordRaw[] = [
    {
      path: adminLinks.home.path,
      component: HomeAsync,
    },
    {
      path: adminLinks.users.path,
      component: UsersAsync,
    },
    {
      path: adminLinks.cronJobs.path,
      component: CronJobsAsync,
    },
    {
      path: adminLinks.jobs.path,
      component: JobsAsync,
    },
    ...devObservabilityRoutes,
    {
      path: adminLinks.audit.path,
      component: AuditLogsAsync,
    },
    // BEGIN WORKFLOW AREA page-routes FOR vue/add-view
    // END WORKFLOW AREA
    { path: "/:pathMatch(.*)*", component: PageNotFound },
  ];
  return createRouter({
    history: options?.history ?? createWebHistory("/"),
    routes,
    scrollBehavior,
  });
};
