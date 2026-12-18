<script setup lang="ts">
import { computed } from "vue";
import { HubLayout } from "@sderickson/hub-clients-common";
import { useKratosSession } from "@saflib/ory-kratos-sdk";
import { linkToHrefWithHost } from "@saflib/links";
import { appLinks, authLinks, productLinks } from "@sderickson/hub-links";
import { useReverseT } from "@sderickson/hub-account-spa/i18n";
import { account_spa } from "./AccountSpa.strings.ts";
import { rememberReturnProduct } from "./lib/return-product.ts";
import { configureAuthApp } from "@saflib/ory-kratos-spa/configureAuthApp";

// Without this, the library default derives the app URL by stripping "auth."
// from the host, which on account.<domain> gives app.account.<domain>.
configureAuthApp({
  postAuthFallbackHref: computed(() => linkToHrefWithHost(appLinks.home)),
});

const { t } = useReverseT();

// Users sent here by another product (recipes' Account link, say) get a
// way back to it.
const returnProduct = (() => {
  if (typeof window === "undefined") return undefined;
  const key = rememberReturnProduct({
    href: window.location.href,
    referrer: document.referrer,
    storage: window.sessionStorage,
  });
  return key ? productLinks[key] : undefined;
})();

const { data: session, isPending } = useKratosSession();
const loggedIn = computed(() => !!session.value?.identity);
const loginHref = computed(() => {
  const returnTo =
    typeof window !== "undefined" ? window.location.href : "";
  return linkToHrefWithHost(authLinks.newLogin, {
    params: { return_to: returnTo },
  });
});
</script>

<template>
  <HubLayout
    :logged-in="loggedIn"
    disable-container
    show-support
  >
    <div v-if="isPending" class="text-center py-12">
      <v-progress-circular indeterminate />
    </div>
    <div v-else-if="!loggedIn" class="text-center py-12">
      <p class="mb-4">Sign in to manage your account.</p>
      <v-btn color="primary" :href="loginHref">Log in</v-btn>
    </div>
    <template v-else>
      <div v-if="returnProduct" class="px-4 pt-4">
        <v-btn
          variant="text"
          prepend-icon="mdi-arrow-left"
          :href="linkToHrefWithHost(returnProduct.home)"
          data-test="back-to-product"
        >
          {{ t(account_spa.back_to) }} {{ returnProduct.name }}
        </v-btn>
      </div>
      <router-view />
    </template>
  </HubLayout>
</template>
