import { support_vue_strings } from "@saflib/support-vue/strings";
// import { accountSdkStrings } from "@saflib/account-sdk/strings";
import { recipes_common_strings } from "@sderickson/recipes-clients-common/strings";

// BEGIN SORTED WORKFLOW AREA string-imports FOR vue/add-view sdk/add-component
import { home_page } from "./pages/home/Home.strings.ts";
// END WORKFLOW AREA

/** Every string the account SPA shows, its own and its libraries', for i18n. */
export const account_strings = {
  ...recipes_common_strings,
  // The Help dialog's and support pages' copy.
  ...support_vue_strings,
  // ...accountSdkStrings,
  // BEGIN SORTED WORKFLOW AREA string-object FOR vue/add-view sdk/add-component
  home_page,
  // END WORKFLOW AREA
};
