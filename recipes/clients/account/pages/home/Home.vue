<template>
  <v-container>
    <h1>{{ t(strings.title) }}</h1>
    <p>{{ t(strings.subtitle) }}</p>
    <v-btn v-bind="profileLinkProps" color="primary" class="mr-2">
      {{ t(strings.link_profile) }}
    </v-btn>
    <v-btn v-bind="passwordLinkProps" variant="outlined">
      {{ t(strings.link_password) }}
    </v-btn>
    <v-btn v-bind="supportLinkProps" variant="outlined" class="ml-2">
      {{ t(strings.link_support) }}
    </v-btn>
  </v-container>
</template>

<script setup lang="ts">
import { home_page as strings } from "./Home.strings.ts";
import { useHomeLoader } from "./Home.loader.ts";
import { useReverseT } from "@sderickson/recipes-account-spa/i18n";
import { linkToProps } from "@saflib/links";
import { accountLinks } from "@sderickson/recipes-links";
// Profile and password are hub's (the identity owner's) account pages.
import { accountLinks as hubAccountLinks } from "@sderickson/hub-links";

const { t } = useReverseT();
const { sessionQuery } = useHomeLoader();

if (!sessionQuery.data.value?.identity) {
  throw new Error("Failed to load session");
}

const profileLinkProps = linkToProps(hubAccountLinks.profile!);
const passwordLinkProps = linkToProps(hubAccountLinks.password!);
const supportLinkProps = linkToProps(accountLinks.support!);
</script>
