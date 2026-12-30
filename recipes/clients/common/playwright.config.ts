// Hack - load env a better way, but not dotenv, it's endless pushing dotenvx
// Hub model: single domain, api.recipes subdomain for API
// These are prod-local's. To run against the dev stack, set its port:
// PUBLIC_HTTP_PORT=8110 npm run test:e2e
process.env.DOMAIN = "docker.localhost";
process.env.PROTOCOL = "http";
process.env.SERVICE_SUBDOMAINS = "api.recipes";

export { default } from "@saflib/playwright/playwright.config";
