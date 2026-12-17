import { describe, it, expect, vi } from "vitest";
import { stubGlobals, mountWithPlugins } from "@saflib/vue/testing";
import { createRouter, createMemoryHistory } from "vue-router";
import PageNotFound from "@saflib/vue/components/PageNotFound.vue";
import RootSpa from "./RootSpa.vue";
import { testAppHandlers } from "./test-app.ts";
import { root_strings } from "./strings.ts";
import { setupMockServer } from "@saflib/sdk/testing/mock";

describe("RootSpa", () => {
  stubGlobals();
  setupMockServer(testAppHandlers);

  it("should render the shell for an unknown route", async () => {
    const router = createRouter({
      history: createMemoryHistory(),
      routes: [{ path: "/:pathMatch(.*)*", component: PageNotFound }],
    });
    await router.push("/404");
    await router.isReady();

    const wrapper = mountWithPlugins(RootSpa, {}, {
      router,
      i18nMessages: root_strings,
    });
    await vi.waitFor(() => expect(wrapper.text()).toContain("Page Not Found"));
    wrapper.unmount();
  });
});
