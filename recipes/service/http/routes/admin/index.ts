import { createKratosAdminRouter } from "@saflib/ory-kratos-http";
import type { IRouter } from "express";

/**
 * Site-admin routes: saflib's Kratos identity routes (list, search, lookup and
 * details, for the admin Users page).
 */
export function createAdminRouter(): IRouter {
  return createKratosAdminRouter();
}
