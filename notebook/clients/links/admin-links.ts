import type { LinkMap } from "@saflib/links";

const subdomain = "admin.notebook";

export const adminLinks: LinkMap = {
  home: {
    subdomain,
    path: "/",
  },
  cronJobs: {
    subdomain,
    path: "/cron-jobs",
  },
  jobs: {
    subdomain,
    path: "/jobs",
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
  opsLogs: {
    subdomain,
    path: "/ops-logs",
  },
  opsTokens: {
    subdomain,
    path: "/ops-tokens",
  },
  emails: {
    subdomain,
    path: "/emails",
  },
  diagnostics: {
    subdomain,
    path: "/diagnostics",
  },
  statusHealth: {
    subdomain,
    path: "/status",
  },
  statusBuild: {
    subdomain,
    path: "/status/build",
  },
  scans: {
    subdomain,
    path: "/scans",
  },
  opsMetricsProcess: {
    subdomain,
    path: "/ops-metrics/process",
  },
  analytics: {
    subdomain,
    path: "/analytics",
  },
  backups: {
    subdomain,
    path: "/backups",
  },
  analyticsTrends: {
    subdomain,
    path: "/analytics/trends",
  },
  audit: {
    subdomain,
    path: "/audit",
  },
  // BEGIN WORKFLOW AREA page-links FOR vue/add-view
  // END WORKFLOW AREA
};
