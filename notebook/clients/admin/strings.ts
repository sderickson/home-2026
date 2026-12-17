import { base_common_strings } from "@sderickson/notebook-clients-common/strings";
import { saflib_vue_component_strings } from "@saflib/vue/components/strings";
import { ops_vue_strings } from "@saflib/ops-vue/strings";
import { home } from "./pages/home/Home.strings.ts";
import { users } from "./pages/users/Users.strings.ts";

// BEGIN WORKFLOW AREA string-imports FOR vue/add-view sdk/add-component

// END WORKFLOW AREA

/** Every string the admin SPA shows, its own and its libraries', for i18n. */
export const admin_strings = {
  ...base_common_strings,
  // The admin libraries' copy, so their pages translate with this SPA.
  ...saflib_vue_component_strings,
  ...ops_vue_strings,
  home,
  users,
  // BEGIN WORKFLOW AREA string-object FOR vue/add-view sdk/add-component

  // END WORKFLOW AREA
};
