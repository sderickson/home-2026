import {
  createRouter,
  createWebHistory,
  type RouterHistory,
  type RouteRecordRaw,
} from "vue-router";
import { adminLinks } from "@sderickson/hub-links";
import PageNotFound from "@saflib/vue/components/PageNotFound.vue";
import { isDevelopmentDeployment } from "@saflib/vue/lib/wip-env";
import ProcessMetricsAsync from "@saflib/ops-vue/pages/ProcessMetricsAsync.vue";
import AlertsAsync from "@saflib/ops-vue/pages/AlertsAsync.vue";
import DependenciesAsync from "@saflib/ops-vue/pages/DependenciesAsync.vue";
import IssuesAsync from "@saflib/ops-vue/pages/IssuesAsync.vue";
import LogsAsync from "@saflib/ops-vue/pages/LogsAsync.vue";
import OpsMetricsAsync from "@saflib/ops-vue/pages/OpsMetricsAsync.vue";
import OpsTokensAsync from "@saflib/ops-vue/pages/OpsTokensAsync.vue";
import HomeAsync from "./pages/home/HomeAsync.vue";

// BEGIN WORKFLOW AREA page-imports FOR vue/add-view
// END WORKFLOW AREA

const devObservabilityRoutes: RouteRecordRaw[] = isDevelopmentDeployment()
  ? [
      {
        path: adminLinks.metrics.path,
        component: ProcessMetricsAsync,
      },
    ]
  : [];

export const createAdminRouter = (options?: { history?: RouterHistory }) => {
  const routes: RouteRecordRaw[] = [
    {
      path: adminLinks.home.path,
      component: HomeAsync,
    },
    {
      path: adminLinks.opsLogs.path,
      component: LogsAsync,
    },
    {
      path: adminLinks.opsIssues.path,
      component: IssuesAsync,
    },
    {
      path: adminLinks.opsAlerts.path,
      component: AlertsAsync,
    },
    {
      path: adminLinks.opsMetrics.path,
      component: OpsMetricsAsync,
    },
    {
      path: adminLinks.opsDependencies.path,
      component: DependenciesAsync,
    },
    {
      path: adminLinks.opsTokens.path,
      component: OpsTokensAsync,
    },
    ...devObservabilityRoutes,
    // BEGIN WORKFLOW AREA page-routes FOR vue/add-view
    // END WORKFLOW AREA
    { path: "/:pathMatch(.*)*", component: PageNotFound },
  ];
  return createRouter({
    history: options?.history ?? createWebHistory("/"),
    routes,
  });
};
