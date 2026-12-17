<script setup lang="ts">
import { computed } from "vue";
import { DynamicNotebookLayout } from "@sderickson/notebook-clients-common/components";
import { adminLinks } from "@sderickson/notebook-links";
import { isDevelopmentDeployment } from "@saflib/vue/lib/wip-env";

const adminSidebarLinks = [
  { ...adminLinks.home, name: "Home" },
  { ...adminLinks.users, name: "Users" },
  { ...adminLinks.cronJobs, name: "Cron" },
  { ...adminLinks.jobs, name: "Jobs" },
  { ...adminLinks.audit, name: "Audit" },
];

const devObservabilitySidebarLinks = computed(() => {
  if (!isDevelopmentDeployment()) {
    return [];
  }
  return [
    { ...adminLinks.emails, name: "Emails" },
    { ...adminLinks.metrics, name: "This process" },
  ];
});
</script>

<template>
  <DynamicNotebookLayout
    require-auth
    :sidebar-links="adminSidebarLinks"
    :dev-sidebar-links="devObservabilitySidebarLinks"
  >
    <router-view />
  </DynamicNotebookLayout>
</template>
