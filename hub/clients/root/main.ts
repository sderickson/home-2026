import { createVueApp } from "@saflib/vue/lib/app";
import { setClientName } from "@saflib/links";
import { configureApiSubdomain } from "@saflib/sdk";
import { vuetifyConfig } from "@sderickson/hub-clients-common";
import Spa from "./RootSpa.vue";
import "vuetify/styles";
import { createRootRouter } from "./router.ts";
import { root_strings } from "./strings.ts";

export const main = () => {
  setClientName("root");
  // Library SDKs (ops, users, jobs, ...) call hub's API (hub.<domain>).
  configureApiSubdomain("hub");
  const router = createRootRouter();
  createVueApp(Spa, {
    router,
    vuetifyConfig,
    i18nMessages: {
      ...root_strings,
    },
  });
};
