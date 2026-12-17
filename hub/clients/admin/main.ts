import { createVueApp } from "@saflib/vue/lib/app";
import { setClientName } from "@saflib/links";
import { configureOpsSdk } from "@saflib/ops-sdk/config/api-host";
import { HubAsyncPageError, vuetifyConfig } from "@sderickson/hub-clients-common";
import Spa from "./AdminSpa.vue";
import "vuetify/styles";
import { createAdminRouter } from "./router.ts";
import { admin_strings } from "./strings.ts";

export const main = () => {
  setClientName("admin");
  // The hub's API is served at hub.<domain>, not api.<domain>.
  configureOpsSdk({ apiSubdomain: "hub" });
  const router = createAdminRouter();
  createVueApp(Spa, {
    router,
    vuetifyConfig,
    // MFA-gated pages (ops tokens) link to step-up or MFA setup.
    asyncPageError: HubAsyncPageError,
    i18nMessages: {
      ...admin_strings,
    },
  });
};
