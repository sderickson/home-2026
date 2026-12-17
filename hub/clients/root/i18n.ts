import { makeReverseTComposable } from "@saflib/vue/lib/strings";
import { root_strings } from "./strings.ts";

export const { useReverseT } = makeReverseTComposable(root_strings);
