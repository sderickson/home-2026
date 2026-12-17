import { hub_layout } from "./components/hub-layout/HubLayout.strings.ts";
import { async_page_error } from "./components/hub-async-page-error/HubAsyncPageError.strings.ts";
import { hub_sdk_strings } from "@sderickson/hub-sdk/strings";

import { admin_layout } from "./components/admin-layout/AdminLayout.strings.ts";

/** Every string the shared components show, for each SPA's i18n messages. */
export const hub_common_strings = {
  admin_layout,
  hub_layout,
  async_page_error,
  ...hub_sdk_strings,
};
