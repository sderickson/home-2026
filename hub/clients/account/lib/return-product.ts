import { productLinks } from "@sderickson/hub-links";

const STORAGE_KEY = "hub-account-return-product";

/** Where the user is, as {@link rememberReturnProduct} reads it. */
export interface ReturnProductSource {
  /** The page's URL (`window.location.href`). */
  href: string;
  /** `document.referrer`: the origin of the page that linked here, if any. */
  referrer: string;
  /** Where the choice is kept for the rest of the visit (`sessionStorage`). */
  storage: Pick<Storage, "getItem" | "setItem">;
}

/**
 * The product the user came to hub's account from, as a key of
 * `productLinks`: `?from=<product>`, or a referrer on a product's app or
 * admin subdomain. Remembered for the session, so it survives navigating
 * within the account. Undefined when they didn't come from a product.
 */
export function rememberReturnProduct(source: ReturnProductSource): string | undefined {
  const from = new URL(source.href).searchParams.get("from") ?? productFromReferrer(source.referrer);
  if (from && Object.hasOwn(productLinks, from)) {
    source.storage.setItem(STORAGE_KEY, from);
    return from;
  }
  const stored = source.storage.getItem(STORAGE_KEY);
  return stored && Object.hasOwn(productLinks, stored) ? stored : undefined;
}

/** `recipes` for a referrer like `https://app.recipes.example.com/...`. */
function productFromReferrer(referrer: string): string | undefined {
  if (!referrer) return undefined;
  let host: string;
  try {
    host = new URL(referrer).host;
  } catch {
    return undefined;
  }
  return Object.keys(productLinks).find((key) =>
    host.split(".").some((label, i, labels) => label === key && i > 0 && i < labels.length - 1),
  );
}
