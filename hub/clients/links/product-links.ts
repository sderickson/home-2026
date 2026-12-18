import type { Link } from "@saflib/links";

/** A product that shares hub's sign-in, account and support. */
export interface ProductLink {
  /** Its name, as users see it ("Back to Recipes"). */
  name: string;
  /** Where its users go back to: the product app's home. */
  home: Link;
}

/**
 * The products that send users to hub's account, keyed by the `from` value
 * they pass (`?from=recipes`). Hub's account offers a way back to the one a
 * user came from.
 */
export const productLinks: Record<string, ProductLink> = {
  recipes: { name: "Recipes", home: { subdomain: "app.recipes", path: "/" } },
  notebook: { name: "Notebook", home: { subdomain: "app.notebook", path: "/" } },
};
