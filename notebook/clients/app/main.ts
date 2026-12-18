import { createSpaMain } from "@saflib/vue/lib/spa-bootstrap";
import Spa from "./AppSpa.vue";
import "@sderickson/notebook-clients-common/style-imports";
import { vuetifyConfig } from "@sderickson/notebook-clients-common/vuetify-config";
import { createAppRouter } from "./router.ts";
import { app_strings } from "./strings.ts";
import { NotebookAsyncPageError } from "@sderickson/notebook-clients-common/components";
import { createClientErrorCallback } from "@saflib/errors-vue/lib/createClientErrorCallback.ts";
import "@sderickson/notebook-clients-common/clients/events";
import "@sderickson/notebook-clients-common/clients/support";

/**
 * Starts the SPA: client name, the API host every library SDK calls (Help
 * tickets go to hub's), and browser product events (see createSpaMain).
 */
export const main = createSpaMain({
  clientName: "app.notebook",
  // Library SDKs (ops, users, jobs, ...) call the notebook API (api.notebook.<domain>).
  apiSubdomain: "api.notebook",
  // Help tickets go to hub's API, which keeps every product's tickets.
  libraryApiSubdomains: { support: "hub" },
  title: "Notebook App",
  spa: Spa,
  createRouter: createAppRouter,
  strings: app_strings,
  asyncPageError: NotebookAsyncPageError,
  callback: createClientErrorCallback({ source: "app" }),
  vuetifyConfig,
});
