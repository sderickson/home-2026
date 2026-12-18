import {
  configureSecretStore,
  getSecretStore,
} from "@saflib/vendors-infisical";
import { configureEmail } from "@saflib/vendors-brevo";
import { configureInternalAssertionKeys } from "@saflib/node";
import { configureAnalytics } from "@saflib/vendors-posthog";
import { setEmailClient } from "@sderickson/recipes-service-common";
import { configureUnsplash } from "@sderickson/recipes-unsplash";

let initialized = false;

/**
 * Initializes all process-level dependencies for the recipes service: the
 * Infisical secret store (mock when `INFISICAL_TOKEN=mock` / test), the Brevo
 * email client, integration clients that need secrets, and analytics. The composition
 * root owns this wiring.
 *
 * Idempotent — safe to call from multiple entry points (HTTP, cron, CLI).
 * Must be awaited before serving requests or handling Kratos courier callbacks.
 */
export async function initializeDependencies(): Promise<void> {
  if (initialized) return;

  configureSecretStore();
  const store = getSecretStore();
  // Signs and checks internal calls: cron enqueuing jobs, jobs calling the API.
  await configureInternalAssertionKeys(store);
  setEmailClient(await configureEmail(store));
  await configureUnsplash(store);
  // Product events: PostHog when POSTHOG_PROJECT_API_KEY is set, else
  // in-memory. Either way each event is logged and counted.
  configureAnalytics();

  initialized = true;
}
