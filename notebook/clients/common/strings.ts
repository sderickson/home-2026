import { base_layout } from "./components/notebook-layout/NotebookLayout.strings.ts";
import { async_page_error } from "./components/NotebookAsyncPageError.strings.ts";
import { admin_layout } from "./components/admin-layout/AdminLayout.strings.ts";
import { base_sdk_strings } from "@sderickson/notebook-sdk/strings";
/** Every string notebook's shared components show, for each SPA to register. */
export const base_common_strings = {
  base_layout,
  async_page_error,
  admin_layout,
  ...base_sdk_strings,
};
