import { createVueApp } from "@saflib/vue/lib/app";
import { setClientName } from "@saflib/links";
import { configureApiSubdomain } from "@saflib/sdk";
import { vuetifyConfig } from "@sderickson/hub-clients-common";
import Spa from "./AuthSpa.vue";
import "vuetify/styles";
import { createAuthRouter } from "./router.ts";
import { auth_strings } from "./strings.ts";

export const main = () => {
  setClientName("auth");
  // Library SDKs (ops, users, jobs, ...) call hub's API (hub.<domain>).
  configureApiSubdomain("hub");
  const router = createAuthRouter();
  createVueApp(Spa, {
    router,
    vuetifyConfig,
    i18nMessages: {
      ...auth_strings,
    },
  });
};
