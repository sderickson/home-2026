import type { LinkMap } from "@saflib/links";

const subdomain = "admin.notebook";

export const adminLinks: LinkMap = {
  home: {
    subdomain,
    path: "/",
  },
  users: {
    subdomain,
    path: "/users",
  },
  cronJobs: {
    subdomain,
    path: "/cron-jobs",
  },
  jobs: {
    subdomain,
    path: "/jobs",
  },
  emails: {
    subdomain,
    path: "/emails",
    params: ["userEmail"],
  },
  metrics: {
    subdomain,
    path: "/metrics",
  },
  audit: {
    subdomain,
    path: "/audit",
  },
  // BEGIN WORKFLOW AREA page-links FOR vue/add-view
  // END WORKFLOW AREA
};
