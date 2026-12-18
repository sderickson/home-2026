import { createSpaMain } from "@saflib/vue/lib/spa-bootstrap";
// App-wide context for tickets filed from the Help dialog.
import "@sderickson/hub-clients-common/clients/support";
import { vuetifyConfig } from "@sderickson/hub-clients-common";
import Spa from "./AccountSpa.vue";
import "@sderickson/hub-clients-common/style-imports";
import { createAccountRouter } from "./router.ts";
import { account_strings } from "./strings.ts";

/**
 * Starts the SPA: client name, the API host every library SDK calls, and
 * browser product events sent to that API (see createSpaMain).
 */
export const main = createSpaMain({
  clientName: "account",
  // Library SDKs (ops, users, jobs, ...) call hub's API (hub.<domain>).
  apiSubdomain: "hub",
  spa: Spa,
  createRouter: createAccountRouter,
  strings: account_strings,
  vuetifyConfig,
});
