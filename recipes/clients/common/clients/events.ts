import { commonEventLogger } from "@saflib/vue/lib/events";
import { makeProductEventLogger } from "@saflib/vue/lib/events";
import type { ProductEvent } from "@sderickson/recipes-spec";

export const eventLogger = makeProductEventLogger<ProductEvent>();
eventLogger.onProductEvent(commonEventLogger<ProductEvent>);
