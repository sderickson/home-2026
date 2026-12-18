import { createSpaMain } from "@saflib/vue/lib/spa-bootstrap";
import { NotebookAsyncPageError } from "@sderickson/notebook-clients-common/components";
import { vuetifyConfig } from "@sderickson/notebook-clients-common/vuetify-config";
import "@sderickson/notebook-clients-common/style-imports";
import { createClientErrorCallback } from "@saflib/errors-vue/lib/createClientErrorCallback.ts";
import Spa from "./AdminSpa.vue";
import { createAdminRouter } from "./router.ts";
import { admin_strings } from "./strings.ts";

/**
 * Starts the SPA: client name, the API host every library SDK calls, and
 * browser product events sent to that API (see createSpaMain).
 */
export const main = createSpaMain({
  clientName: "admin.notebook",
  // Library SDKs (ops, users, jobs, ...) call the notebook API (api.notebook.<domain>).
  apiSubdomain: "api.notebook",
  title: "Notebook Admin",
  spa: Spa,
  createRouter: createAdminRouter,
  strings: admin_strings,
  vuetifyConfig,
  // MFA-gated pages (the ops pages) link to step-up or MFA setup.
  asyncPageError: NotebookAsyncPageError,
  callback: createClientErrorCallback({ source: "admin" }),
});
