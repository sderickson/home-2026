import { createSpaMain } from "@saflib/vue/lib/spa-bootstrap";
import { RecipesAsyncPageError, vuetifyConfig } from "@sderickson/recipes-clients-common";
import "@sderickson/recipes-clients-common/style-imports";
import Spa from "./AdminSpa.vue";
import { createAdminRouter } from "./router.ts";
import { admin_strings } from "./strings.ts";

/**
 * Starts the SPA: client name, the API host every library SDK calls, and
 * browser product events sent to that API (see createSpaMain).
 */
export const main = createSpaMain({
  clientName: "admin.recipes",
  // Library SDKs (ops, users, jobs, ...) call the recipes API (api.recipes.<domain>).
  apiSubdomain: "api.recipes",
  spa: Spa,
  createRouter: createAdminRouter,
  strings: admin_strings,
  vuetifyConfig,
  // MFA-gated pages (the ops pages) link to step-up or MFA setup.
  asyncPageError: RecipesAsyncPageError,
});
