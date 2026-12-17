import { createVueApp } from "@saflib/vue/lib/app";
import { setClientName } from "@saflib/links";
import { configureApiSubdomain } from "@saflib/sdk";
// App-wide context for tickets filed from the Help dialog.
import "@sderickson/hub-clients-common/clients/support";
import { vuetifyConfig } from "@sderickson/hub-clients-common";
import Spa from "./AccountSpa.vue";
import "vuetify/styles";
import { createAccountRouter } from "./router.ts";
import { account_strings } from "./strings.ts";

export const main = () => {
  setClientName("account");
  // Library SDKs (ops, users, jobs, ...) call hub's API (hub.<domain>).
  configureApiSubdomain("hub");
  const router = createAccountRouter();
  createVueApp(Spa, {
    router,
    vuetifyConfig,
    i18nMessages: {
      ...account_strings,
    },
  });
};
