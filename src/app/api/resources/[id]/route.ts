export const dynamic = "force-static";
import { getDataProvider } from "@/lib/data";
import { resourceSchema } from "@/lib/validation/schemas";
import { createItemHandlers } from "@/lib/api/crud-handler";

export const { GET, PUT, DELETE } = createItemHandlers(
  () => getDataProvider().resources,
  resourceSchema.partial()
);

export function generateStaticParams() { return [{ id: "placeholder" }]; }
