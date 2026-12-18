import { afterEach, describe, expect, it, vi } from "vitest";
import type { SecretStore } from "@saflib/secret-store";
import { configureBackupsCredentials } from "./backups-store.ts";

const storeWith = (value: string | undefined) =>
  ({
    getSecretByName: vi.fn(async (name: string) =>
      value === undefined ? { error: new Error(`${name} not found`) } : { result: value },
    ),
  }) as unknown as SecretStore;

describe("configureBackupsCredentials", () => {
  afterEach(() => vi.unstubAllEnvs());

  it("does nothing without a backups bucket", async () => {
    const store = storeWith("secret");
    expect(await configureBackupsCredentials(store)).toBeUndefined();
    expect(store.getSecretByName).not.toHaveBeenCalled();
  });

  it("reads NOTEBOOK_S3_SECRET_ACCESS_KEY when the bucket and key id are set", async () => {
    vi.stubEnv("BACKUPS_S3_BUCKET", "backups");
    vi.stubEnv("S3_ACCESS_KEY_ID", "id");
    const store = storeWith("secret");
    expect(await configureBackupsCredentials(store)).toBeUndefined();
    expect(store.getSecretByName).toHaveBeenCalledWith("NOTEBOOK_S3_SECRET_ACCESS_KEY", expect.anything());
  });

  it("says why when the key id is missing or the secret is mock", async () => {
    vi.stubEnv("BACKUPS_S3_BUCKET", "backups");
    vi.stubEnv("S3_ACCESS_KEY_ID", "");
    expect(await configureBackupsCredentials(storeWith("secret"))).toBe("S3_ACCESS_KEY_ID isn't set");
    vi.stubEnv("S3_ACCESS_KEY_ID", "id");
    expect(await configureBackupsCredentials(storeWith("mock"))).toBe("NOTEBOOK_S3_SECRET_ACCESS_KEY is mock");
  });
});
