// keep form, layout, and display components shared across SPAs in this folder, and re-export them from here
export { default as RecipesLayout } from "./recipes-layout/RecipesLayout.vue";
export { default as DynamicRecipesLayout } from "./recipes-layout/DynamicRecipesLayout.vue";
export { default as RecipesAsyncPageError } from "./recipes-async-page-error/RecipesAsyncPageError.vue";
export { default as DynamicAdminLayout } from "./admin-layout/DynamicAdminLayout.vue";
export type { AdminNavGroup, AdminNavItem } from "./admin-layout/admin-nav.ts";
