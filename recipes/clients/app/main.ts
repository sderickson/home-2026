import { createSpaMain } from "@saflib/vue/lib/spa-bootstrap";
// App-wide context for tickets filed from the Help dialog.
import "@sderickson/recipes-clients-common/clients/support";
import { isDemoMode, vuetifyConfig } from "@sderickson/recipes-clients-common";
import "@sderickson/recipes-clients-common/style-imports";
import Spa from "./AppSpa.vue";
import { createAppRouter } from "./router.ts";
import { app_strings } from "./strings.ts";

const isJustVite = document.location.host.includes(":5173");

const startSpa = createSpaMain({
  // Landing URL for `?redirect=` when opening hub auth from this app (Kratos `return_to` on the flow).
  clientName: "app.recipes",
  // Library SDKs (ops, users, jobs, ...) call the recipes API (api.recipes.<domain>).
  apiSubdomain: "api.recipes",
  // Help tickets go to hub's API, which keeps every product's tickets.
  libraryApiSubdomains: { support: "hub" },
  spa: Spa,
  createRouter: createAppRouter,
  strings: app_strings,
  vuetifyConfig,
});

/** Starts the SPA (see createSpaMain), after the demo worker when in demo mode. */
export const main = async () => {
  if (isDemoMode() || isJustVite) {
    const { startDemoWorker } = await import("./demo-worker.ts");
    await startDemoWorker();
  }
  startSpa();
};

if (isJustVite) {
  main();
}
