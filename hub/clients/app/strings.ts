import { support_vue_strings } from "@saflib/support-vue/strings";
import { hub_common_strings } from "@sderickson/hub-clients-common/strings";

// BEGIN SORTED WORKFLOW AREA string-imports FOR vue/add-view sdk/add-component
import { home_page } from "./pages/home/Home.strings.ts";
// END WORKFLOW AREA

/** Every string the app SPA shows, its own and its libraries', for i18n. */
export const app_strings = {
  ...hub_common_strings,
  // The Help dialog's and support pages' copy.
  ...support_vue_strings,
  // BEGIN SORTED WORKFLOW AREA string-object FOR vue/add-view sdk/add-component
  home_page,
  // END WORKFLOW AREA
};
