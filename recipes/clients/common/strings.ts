import { recipes_layout } from "./components/recipes-layout/RecipesLayout.strings.ts";
import { async_page_error } from "./components/recipes-async-page-error/RecipesAsyncPageError.strings.ts";
import { recipes_sdk_strings } from "@sderickson/recipes-sdk/strings";

import { admin_layout } from "./components/admin-layout/AdminLayout.strings.ts";

/** Every string the shared components show, for each SPA's i18n messages. */
export const recipes_common_strings = {
  admin_layout,
  recipes_layout,
  async_page_error,
  ...recipes_sdk_strings,
};
