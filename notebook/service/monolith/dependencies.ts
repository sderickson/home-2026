import { configureSecretStore } from "@saflib/vendors-infisical";
import { getEmailClient } from "@sderickson/notebook-service-common/email";
// BEGIN WORKFLOW AREA integration-imports FOR integrations/init

// END WORKFLOW AREA

let initialized = false;

/**
 * Initializes all process-level dependencies for the notebook service: the
 * secret store (Infisical, as hub and recipes use; `getSecretStore` from
 * `@saflib/vendors-infisical` reads it), then integration clients that need
 * secrets. The composition root owns
 * this wiring; `integrations/init` adds each integration's configure call.
 *
 * Idempotent — safe to call from multiple entry points (HTTP, cron, CLI).
 * Must be awaited before serving requests.
 */
export async function initializeDependencies(): Promise<void> {
  if (initialized) return;

  configureSecretStore();

  // BEGIN WORKFLOW AREA integration-configure FOR integrations/init

  // END WORKFLOW AREA

  getEmailClient();

  initialized = true;
}
