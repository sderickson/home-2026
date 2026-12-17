<template>
  <AsyncPage :loader="useHomeLoader" :page-component="Home">
    <template #error="{ error }">
      <AppHomeError :error="error" />
    </template>
  </AsyncPage>
</template>

<script setup lang="ts">
import { defineAsyncComponent } from "vue";
import { useHomeLoader } from "./Home.loader.ts";
import AsyncPage from "@saflib/vue/components/AsyncPage.vue";
import AppHomeError from "./AppHomeError.vue";

const Home = defineAsyncComponent(() => import("./Home.vue"));
</script>
