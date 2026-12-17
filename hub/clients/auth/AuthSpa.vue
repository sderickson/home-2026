<script setup lang="ts">
import { computed } from "vue";
import { linkToHrefWithHost } from "@saflib/links";
import { appLinks } from "@sderickson/hub-links";
import { HubLayout } from "@sderickson/hub-clients-common";
import { useKratosSession } from "@saflib/ory-kratos-sdk";
import { configureAuthApp } from "@saflib/ory-kratos-spa/configureAuthApp";

configureAuthApp({
  requireMfaAfterLogin: false,
  postAuthFallbackHref: computed(() => linkToHrefWithHost(appLinks.home)),
  postRegisterFallbackHref: computed(() => linkToHrefWithHost(appLinks.home)),
});

const sessionQuery = useKratosSession();
const loggedIn = computed(() => !!sessionQuery.data.value?.identity);
</script>

<template>
  <HubLayout
    :logged-in="loggedIn"
    content-width="narrow"
  >
    <div class="auth-spa-container py-8 py-md-12">
      <router-view />
    </div>
  </HubLayout>
</template>

<style scoped>
.auth-spa-container {
  min-height: calc(100vh - 90px);
}
</style>
