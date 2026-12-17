<template>
  <!-- Events are rendered here for playwright tests to assert on -->
  <pre class="d-none" data-testid="events">{{ events }}</pre>

  <RecipesLayout
    :logged-in="loggedIn"
    :sidebar-links="sidebarLinks"
    :dev-sidebar-links="devSidebarLinks"
    :breadcrumb-bar="breadcrumbBar"
    :bare="bare"
    :show-support="showSupport"
  >
    <template #app-bar-append>
      <v-btn
        v-if="demo.isDemoMode.value"
        color="demo"
        size="small"
        rounded="xs"
        class="demo-badge font-mono text-uppercase ml-2 mr-2 mr-md-0"
        @click="demoDialogOpen = true"
      >
        {{ t(recipes_layout.demo_mode) }}
      </v-btn>
      <!-- Pages teleport phone-only actions (e.g. an overflow menu) here. -->
      <div id="app-bar-page-actions" class="d-flex align-center" />
    </template>

    <slot />
  </RecipesLayout>

  <v-dialog v-model="demoDialogOpen" max-width="400">
    <v-card>
      <v-card-title class="d-flex align-center">
        <span>{{ t(recipes_layout.demo_dialog_title) }}</span>
        <v-spacer />
        <v-btn
          icon="mdi-close"
          variant="text"
          size="small"
          @click="demoDialogOpen = false"
        />
      </v-card-title>
      <v-card-text>
        {{ t(recipes_layout.demo_banner_message) }}
      </v-card-text>
      <v-card-actions>
        <v-btn variant="text" @click="demoDialogOpen = false">
          {{ t(recipes_layout.demo_cancel) }}
        </v-btn>
        <v-spacer />
        <v-btn
          variant="text"
          @click="
            onResetDemo();
            demoDialogOpen = false;
          "
        >
          {{ t(recipes_layout.demo_reset) }}
        </v-btn>
        <v-btn color="primary" variant="flat" @click="demo.exitDemoMode()">
          {{ t(recipes_layout.demo_exit) }}
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>

  <SnackbarQueue />
</template>

<script setup lang="ts">
import { ref } from "vue";
import RecipesLayout from "./RecipesLayout.vue";
import { recipes_layout } from "./RecipesLayout.strings.ts";
import { useReverseT } from "../../i18n.ts";
import { events } from "@saflib/vue/lib/events";
import SnackbarQueue from "@saflib/vue/components/SnackbarQueue.vue";
import { useQueryClient } from "@tanstack/vue-query";
import { useDemoMode } from "../../composables/useDemoMode.ts";
import { useSeedData } from "../../seed/useSeedData.ts";
import type { Link } from "@saflib/links";

type SidebarLink = Link & { name: string };

defineProps<{
  loggedIn?: boolean;
  sidebarLinks?: SidebarLink[];
  devSidebarLinks?: SidebarLink[];
  breadcrumbBar?: boolean;
  bare?: boolean;
  /** Show "Help" (the support dialog) when logged in. */
  showSupport?: boolean;
}>();

const { t } = useReverseT();
const demo = useDemoMode();
const queryClient = useQueryClient();
const { runSeed } = useSeedData({
  getSuccessMessage: () => t(recipes_layout.demo_reset_done),
});
const demoDialogOpen = ref(false);

async function onResetDemo() {
  const { clearMocks } = await import("@sderickson/recipes-sdk/fakes");
  clearMocks();
  queryClient.invalidateQueries();
  await runSeed();
  queryClient.invalidateQueries();
}
</script>

<style scoped>
.demo-badge {
  font-size: 12px;
  letter-spacing: 0.04em;
}
</style>
