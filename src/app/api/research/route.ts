export const dynamic = "force-static";
import { getDataProvider } from "@/lib/data";
import { researchAreaSchema } from "@/lib/validation/schemas";
import { createCollectionHandlers } from "@/lib/api/crud-handler";

export const { GET, POST } = createCollectionHandlers(
  () => getDataProvider().research,
  researchAreaSchema,
  { slugField: "slug" }
);

export function generateStaticParams() { return [{ id: "placeholder" }]; }
