import type { LinkMap } from "@saflib/links";

const subdomain = "admin";

export const adminLinks: LinkMap = {
  home: {
    subdomain,
    path: "/",
  },
  users: {
    subdomain,
    path: "/users",
  },
  metrics: {
    subdomain,
    path: "/metrics",
  },
  opsTokens: {
    subdomain,
    path: "/ops-tokens",
  },
  opsLogs: {
    subdomain,
    path: "/ops-logs",
  },
  opsIssues: {
    subdomain,
    path: "/ops-issues",
  },
  opsAlerts: {
    subdomain,
    path: "/ops-alerts",
  },
  opsMetrics: {
    subdomain,
    path: "/ops-metrics",
  },
  opsDependencies: {
    subdomain,
    path: "/ops-dependencies",
  },
  // BEGIN WORKFLOW AREA page-links FOR vue/add-view
  // END WORKFLOW AREA
};
