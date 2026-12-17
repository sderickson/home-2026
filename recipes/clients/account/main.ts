import { createSpaMain } from "@saflib/vue/lib/spa-bootstrap";
// App-wide context for tickets filed from the Help dialog.
import "@sderickson/recipes-clients-common/clients/support";
import { vuetifyConfig } from "@sderickson/recipes-clients-common";
import "@sderickson/recipes-clients-common/style-imports";
import Spa from "./AccountSpa.vue";
import { createAccountRouter } from "./router.ts";
import { account_strings } from "./strings.ts";

/**
 * Starts the SPA: client name, the API host every library SDK calls, and
 * browser product events sent to that API (see createSpaMain).
 */
export const main = createSpaMain({
  clientName: "account.recipes",
  // Library SDKs (ops, users, jobs, ...) call the recipes API (api.recipes.<domain>).
  apiSubdomain: "api.recipes",
  spa: Spa,
  createRouter: createAccountRouter,
  strings: account_strings,
  vuetifyConfig,
});
