import { createSpaMain } from "@saflib/vue/lib/spa-bootstrap";
import { vuetifyConfig } from "@sderickson/hub-clients-common";
import Spa from "./RootSpa.vue";
import "@sderickson/hub-clients-common/style-imports";
import { createRootRouter } from "./router.ts";
import { root_strings } from "./strings.ts";

/**
 * Starts the SPA: client name, the API host every library SDK calls, and
 * browser product events sent to that API (see createSpaMain).
 */
export const main = createSpaMain({
  clientName: "root",
  // Library SDKs (ops, users, jobs, ...) call hub's API (hub.<domain>).
  apiSubdomain: "hub",
  spa: Spa,
  createRouter: createRootRouter,
  strings: root_strings,
  vuetifyConfig,
});
