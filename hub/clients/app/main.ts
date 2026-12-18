import { createSpaMain } from "@saflib/vue/lib/spa-bootstrap";
// App-wide context for tickets filed from the Help dialog.
import "@sderickson/hub-clients-common/clients/support";
import { vuetifyConfig } from "@sderickson/hub-clients-common";
import Spa from "./AppSpa.vue";
import "@sderickson/hub-clients-common/style-imports";
import { createAppRouter } from "./router.ts";
import { app_strings } from "./strings.ts";

/**
 * Starts the SPA: client name, the API host every library SDK calls, and
 * browser product events sent to that API (see createSpaMain).
 */
export const main = createSpaMain({
  clientName: "app",
  // Library SDKs (ops, users, jobs, ...) call hub's API (hub.<domain>).
  apiSubdomain: "hub",
  spa: Spa,
  createRouter: createAppRouter,
  strings: app_strings,
  vuetifyConfig,
});
