import { configureSupport } from "@saflib/support-vue/composables/support-context";
import { getDeploymentName } from "@saflib/vue/lib/wip-env";

/**
 * Support for SPAs that show the Help dialog (`showSupport` on the layout):
 * import once from each, and pass `libraryApiSubdomains: { support: "hub" }`
 * to `createSpaMain`. Tickets go to hub's API, which keeps every product's
 * tickets, so a user has one support history (in hub's account) and staff
 * answer them in hub's admin. Each ticket says it came from notebook; pages
 * add their own context with `useSupportContext`.
 */
configureSupport({
  collectContext: () => ({ product: "notebook", deployment: getDeploymentName() ?? null }),
});
