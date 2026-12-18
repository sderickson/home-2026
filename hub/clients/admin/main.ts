import { createSpaMain } from "@saflib/vue/lib/spa-bootstrap";
import { HubAsyncPageError, vuetifyConfig } from "@sderickson/hub-clients-common";
import Spa from "./AdminSpa.vue";
import "@sderickson/hub-clients-common/style-imports";
import { createAdminRouter } from "./router.ts";
import { admin_strings } from "./strings.ts";

/**
 * Starts the SPA: client name, the API host every library SDK calls, and
 * browser product events sent to that API (see createSpaMain).
 */
export const main = createSpaMain({
  clientName: "admin",
  // Library SDKs (ops, users, jobs, ...) call hub's API (hub.<domain>).
  apiSubdomain: "hub",
  spa: Spa,
  createRouter: createAdminRouter,
  strings: admin_strings,
  vuetifyConfig,
  // MFA-gated pages (ops tokens) link to step-up or MFA setup.
  asyncPageError: HubAsyncPageError,
});
