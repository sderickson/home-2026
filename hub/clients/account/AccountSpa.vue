<script setup lang="ts">
import { computed } from "vue";
import { HubLayout } from "@sderickson/hub-clients-common";
import { useKratosSession } from "@saflib/ory-kratos-sdk";
import { linkToHrefWithHost } from "@saflib/links";
import { appLinks, authLinks } from "@sderickson/hub-links";
import { configureAuthApp } from "@saflib/ory-kratos-spa/configureAuthApp";

// Without this, the library default derives the app URL by stripping "auth."
// from the host, which on account.<domain> gives app.account.<domain>.
configureAuthApp({
  postAuthFallbackHref: computed(() => linkToHrefWithHost(appLinks.home)),
});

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
    <router-view v-else />
  </HubLayout>
</template>
