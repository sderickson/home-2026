<script setup lang="ts">
import { computed, onMounted } from "vue";
import { useQueryClient } from "@tanstack/vue-query";
import { useRoute } from "vue-router";
import {
  DynamicRecipesLayout,
  isDemoMode,
} from "@sderickson/recipes-clients-common";
import { useSeedData } from "@sderickson/recipes-clients-common/seed";
import { useKratosSession } from "@saflib/ory-kratos-sdk";

const queryClient = useQueryClient();
const kratosSessionQuery = useKratosSession();
const loggedIn = computed(() => !!kratosSessionQuery.data.value?.identity);
const route = useRoute();
const bare = computed(() => route.meta.bare === true);
const { runSeed } = useSeedData({ getSuccessMessage: () => "Demo data ready" });
onMounted(async () => {
  if (!isDemoMode()) return;
  const { clearMocks } = await import("@sderickson/recipes-sdk/fakes");
  clearMocks();
  queryClient.invalidateQueries();
  await runSeed();
  queryClient.invalidateQueries();
});
</script>

<template>
  <DynamicRecipesLayout
    :logged-in="loggedIn"
    :breadcrumb-bar="!bare"
    :bare="bare"
    show-support
  >
    <router-view />
  </DynamicRecipesLayout>
</template>
