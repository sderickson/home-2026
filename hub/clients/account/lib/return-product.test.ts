import { describe, expect, it } from "vitest";
import { rememberReturnProduct } from "./return-product.ts";

const memory = () => {
  const items = new Map<string, string>();
  return {
    getItem: (k: string) => items.get(k) ?? null,
    setItem: (k: string, v: string) => void items.set(k, v),
  };
};

describe("rememberReturnProduct", () => {
  it("takes ?from= and remembers it for later pages", () => {
    const storage = memory();
    expect(rememberReturnProduct({ href: "https://account.example.com/?from=recipes", referrer: "", storage })).toBe("recipes");
    expect(rememberReturnProduct({ href: "https://account.example.com/password", referrer: "", storage })).toBe("recipes");
  });

  it("recognizes a product's subdomain in the referrer", () => {
    expect(
      rememberReturnProduct({ href: "https://account.example.com/", referrer: "https://app.recipes.example.com/", storage: memory() }),
    ).toBe("recipes");
  });

  it("ignores unknown products and hub's own pages", () => {
    const storage = memory();
    expect(rememberReturnProduct({ href: "https://account.example.com/?from=evil", referrer: "", storage })).toBeUndefined();
    expect(rememberReturnProduct({ href: "https://account.example.com/", referrer: "https://app.example.com/", storage })).toBeUndefined();
    expect(rememberReturnProduct({ href: "https://account.example.com/", referrer: "https://recipes.evil.com/", storage })).toBeUndefined();
  });
});
