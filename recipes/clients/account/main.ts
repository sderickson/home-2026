import { createVueApp } from "@saflib/vue/lib/app";
import { setClientName } from "@saflib/links";
import { configureApiSubdomain } from "@saflib/sdk";
// App-wide context for tickets filed from the Help dialog.
import "@sderickson/recipes-clients-common/clients/support";
import { vuetifyConfig } from "@sderickson/recipes-clients-common";
import "@sderickson/recipes-clients-common/style-imports";
import Spa from "./AccountSpa.vue";
import { createAccountRouter } from "./router.ts";
import { account_strings } from "./strings.ts";

export const main = () => {
  setClientName("account.recipes");
  // Library SDKs (ops, users, jobs, ...) call the recipes API (api.recipes.<domain>).
  configureApiSubdomain("api.recipes");
  const router = createAccountRouter();
  createVueApp(Spa, {
    router,
    vuetifyConfig,
    i18nMessages: {
      ...account_strings,
    },
  });
};
