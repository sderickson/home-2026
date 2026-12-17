<template>
  <ContentWidth>
    <h1>{{ t(strings.title) }}</h1>
    <p>{{ t(strings.description) }}</p>

    <!-- What the daily check sees: health, alerts, issues, traffic, graphs. -->
    <OpsOverview class="mt-4" :links="opsLinks" />

    <div class="mt-4 text-body-2">
      <p class="text-medium-emphasis mb-1">{{ t(strings.gitHashesHeading) }}</p>
      <p class="mb-0">
        <span class="text-medium-emphasis">{{ t(strings.gitHashRoot) }}:</span>
        <code class="ms-1">{{ git_hashes.root }}</code>
      </p>
      <p class="mb-0">
        <span class="text-medium-emphasis">{{ t(strings.gitHashSaflib) }}:</span>
        <code class="ms-1">{{ git_hashes.saflib }}</code>
      </p>
    </div>
  </ContentWidth>
</template>

<script setup lang="ts">
import OpsOverview from "@saflib/ops-vue/components/OpsOverview.vue";
import { adminLinks } from "@sderickson/hub-links";
import { getGitHashes } from "@saflib/vue/lib/git-hash";
import ContentWidth from "@saflib/vue/components/ContentWidth.vue";
import { home as strings } from "./Home.strings.ts";
import { useHomeLoader } from "./Home.loader.ts";
import { useReverseT } from "@sderickson/hub-admin-spa/i18n";

const { t } = useReverseT();

useHomeLoader();

/** Where each Overview tile and attention item leads. */
const opsLinks = {
  issues: adminLinks.opsIssues.path,
  alerts: adminLinks.opsAlerts.path,
  heartbeat: adminLinks.opsAlerts.path,
  logs: `${adminLinks.opsLogs.path}?level=warn`,
  metrics: adminLinks.opsMetrics.path,
  dependencies: adminLinks.opsDependencies.path,
};

const git_hashes = getGitHashes();
</script>
