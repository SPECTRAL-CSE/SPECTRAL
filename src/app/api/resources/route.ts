export const dynamic = "force-static";
import { getDataProvider } from "@/lib/data";
import { resourceSchema } from "@/lib/validation/schemas";
import { createCollectionHandlers } from "@/lib/api/crud-handler";

export const { GET, POST } = createCollectionHandlers(
  () => getDataProvider().resources,
  resourceSchema,
  { slugField: "slug" }
);

export function generateStaticParams() { return [{ id: "placeholder" }]; }
