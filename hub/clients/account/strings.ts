import { support_vue_strings } from "@saflib/support-vue/strings";
import { hub_common_strings } from "@sderickson/hub-clients-common/strings";
import { auth_strings as kratos_auth_strings } from "@saflib/ory-kratos-spa/strings";
import { home } from "./pages/home/Home.strings.ts";
import { home_nav_list } from "./pages/home/HomeNavList.strings.ts";
import { account_settings_section } from "./pages/account-settings/AccountSettingsSection.strings.ts";
import { account_spa } from "./AccountSpa.strings.ts";

// BEGIN SORTED WORKFLOW AREA string-imports FOR vue/add-view sdk/add-component
// END WORKFLOW AREA

/** Every string the account SPA shows, its own and its libraries', for i18n. */
export const account_strings = {
  ...hub_common_strings,
  // The Help dialog's and support pages' copy.
  ...support_vue_strings,
  ...kratos_auth_strings,
  home,
  home_nav_list,
  account_settings_section,
  account_spa,
  // BEGIN SORTED WORKFLOW AREA string-object FOR vue/add-view sdk/add-component
  // END WORKFLOW AREA
};
