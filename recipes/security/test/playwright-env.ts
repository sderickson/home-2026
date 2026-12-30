import { applyLocalDevSecurityEnv } from "@saflib/security/playwright/env";

/** Recipes/dev + deploy prod-local share DOMAIN=docker.localhost; for dev, set PUBLIC_HTTP_PORT=8110. */
applyLocalDevSecurityEnv("docker.localhost");
