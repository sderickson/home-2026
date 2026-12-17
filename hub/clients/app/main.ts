import { createVueApp } from "@saflib/vue/lib/app";
import { setClientName } from "@saflib/links";
import { configureApiSubdomain } from "@saflib/sdk";
// App-wide context for tickets filed from the Help dialog.
import "@sderickson/hub-clients-common/clients/support";
import { vuetifyConfig } from "@sderickson/hub-clients-common";
import Spa from "./AppSpa.vue";
import "vuetify/styles";
import { createAppRouter } from "./router.ts";
import { app_strings } from "./strings.ts";

export const main = () => {
  setClientName("app");
  // Library SDKs (ops, users, jobs, ...) call hub's API (hub.<domain>).
  configureApiSubdomain("hub");
  const router = createAppRouter();
  createVueApp(Spa, {
    router,
    vuetifyConfig,
    i18nMessages: {
      ...app_strings,
    },
  });
};
