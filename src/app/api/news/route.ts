export const dynamic = "force-static";
import { getDataProvider } from "@/lib/data";
import { newsSchema } from "@/lib/validation/schemas";
import { createCollectionHandlers } from "@/lib/api/crud-handler";

export const { GET, POST } = createCollectionHandlers(
  () => getDataProvider().news,
  newsSchema,
  { slugField: "slug", publicFilter: (n) => n.published }
);

export function generateStaticParams() { return [{ id: "placeholder" }]; }
