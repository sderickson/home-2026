import type { LinkMap } from "@saflib/links";

const subdomain = "account.recipes";

export const accountLinks: LinkMap = {
  /** The user's support tickets, and a way to open one. */
  support: {
    subdomain,
    path: "/support",
  },
  /** One of the user's support tickets (`:id`); support emails link here. */
  supportTicket: {
    subdomain,
    path: "/support/:id",
  },
  // BEGIN WORKFLOW AREA page-links FOR vue/add-view

  home: {
    subdomain,
    path: "/",
  },
  password: {
    subdomain,
    path: "/password",
  },
  profile: {
    subdomain,
    path: "/profile",
  },
  // END WORKFLOW AREA
};
