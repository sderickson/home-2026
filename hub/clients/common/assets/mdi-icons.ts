/**
 * Named MDI SVG paths used by hub SPAs.
 * Keep `mdi-*` string props working with the SVG iconset (no webfont CSS).
 * When adding a new `mdi-…` icon in a template, add the matching `@mdi/js` import here.
 * Each saflib Vue library the SPAs use ships its own icons (`@saflib/<lib>/mdi-icons`);
 * spread every one in here, or its pages render blank icons.
 */
import { mdiArrowLeft, mdiClose, mdiMenu } from "@mdi/js";
import { kratosMdiIconPaths } from "@saflib/ory-kratos-spa/mdi-icons";
import { oryKratosVueMdiIconPaths } from "@saflib/ory-kratos-vue/mdi-icons";
import { opsVueMdiIconPaths } from "@saflib/ops-vue/mdi-icons";
import { supportVueMdiIconPaths } from "@saflib/support-vue/mdi-icons";
import { vueMdiIconPaths } from "@saflib/vue/mdi-icons";
import { jobsVueMdiIconPaths } from "@saflib/jobs-vue/mdi-icons";
import { cronVueMdiIconPaths } from "@saflib/cron-vue/mdi-icons";

export const mdiIconPaths: Record<string, string> = {
  ...kratosMdiIconPaths,
  ...oryKratosVueMdiIconPaths,
  ...opsVueMdiIconPaths,
  ...supportVueMdiIconPaths,
  ...vueMdiIconPaths,
  ...jobsVueMdiIconPaths,
  ...cronVueMdiIconPaths,
  "mdi-arrow-left": mdiArrowLeft,
  "mdi-close": mdiClose,
  "mdi-menu": mdiMenu,
};
