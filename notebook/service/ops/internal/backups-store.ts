import path from "node:path";
import { fileURLToPath } from "node:url";
import { createObjectStore, type ObjectStore } from "@saflib/object-store";
import type { SecretStore } from "@saflib/secret-store";
import { configureS3Client, s3ClientConfigFromEnv } from "@saflib/vendors-s3/lib/client";
import { createGcsObjectStore } from "@saflib/vendors-gcs";
import { createS3ObjectStore } from "@saflib/vendors-s3/lib/createS3ObjectStore";
import packageSecrets from "../secrets.json" with { type: "json" };

/** This package's data volume. */
const dataDir = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "data");

/**
 * Where backups go: the GCS bucket in `BACKUPS_GCS_BUCKET`, or the S3 bucket
 * (e.g. a DigitalOcean Space; see `@saflib/vendors-s3`) in
 * `BACKUPS_S3_BUCKET`: a bucket of its own, not the product's blobs, set in
 * the deploy's env so only production has it; in development, a folder on
 * this package's data volume. Elsewhere without a bucket: none (Status says
 * so).
 */
export function backupsStore(): ObjectStore | undefined {
  const bucketName = process.env.BACKUPS_GCS_BUCKET?.trim();
  if (bucketName) return createGcsObjectStore({ bucketName });
  const s3BucketName = process.env.BACKUPS_S3_BUCKET?.trim();
  if (s3BucketName) return createS3ObjectStore({ bucketName: s3BucketName, ensureBucket: true });
  if (process.env.DEPLOYMENT_NAME === "development") {
    return createObjectStore({ type: "disk", rootPath: path.join(dataDir, "backups") });
  }
  return undefined;
}

/**
 * Give the S3 client its keys: `S3_ACCESS_KEY_ID` from the env config and
 * `NOTEBOOK_S3_SECRET_ACCESS_KEY` from the secret store (Infisical). Does nothing
 * without `BACKUPS_S3_BUCKET` or when the secret is missing or `mock`.
 * Returns why it didn't, for the caller to log.
 */
export async function configureBackupsCredentials(store: SecretStore): Promise<string | undefined> {
  if (!process.env.BACKUPS_S3_BUCKET?.trim()) return undefined;
  const accessKeyId = process.env.S3_ACCESS_KEY_ID?.trim();
  if (!accessKeyId) return "S3_ACCESS_KEY_ID isn't set";
  const secret = await store.getSecretByName("NOTEBOOK_S3_SECRET_ACCESS_KEY", packageSecrets);
  if (secret.error) return `NOTEBOOK_S3_SECRET_ACCESS_KEY: ${secret.error.message}`;
  if (!secret.result || secret.result === "mock") return "NOTEBOOK_S3_SECRET_ACCESS_KEY is mock";
  configureS3Client({ ...s3ClientConfigFromEnv(), credentials: { accessKeyId, secretAccessKey: secret.result } });
  return undefined;
}
