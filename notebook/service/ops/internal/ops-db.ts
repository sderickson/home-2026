import { createOnDiskDbKeyAccessor } from "@saflib/drizzle";
import { opsDb } from "@saflib/ops-db";

const opsDbAccessor = createOnDiskDbKeyAccessor({
  // This package's data volume (service/ops/data), as ops.ts's other stores.
  packageUrl: new URL("../ops.ts", import.meta.url).href,
  filePrefix: "ops-db",
  connect: opsDb.connect,
});

/** Opaque key for `@saflib/ops-db` (ops tokens), separate from the main app DB. */
export const getNotebookOpsDbKey = opsDbAccessor.getDbKey;
