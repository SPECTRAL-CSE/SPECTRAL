export const dynamic = "force-static";
import { getDataProvider } from "@/lib/data";
import { personSchema } from "@/lib/validation/schemas";
import { createCollectionHandlers } from "@/lib/api/crud-handler";

export const { GET, POST } = createCollectionHandlers(
  () => getDataProvider().people,
  personSchema,
  { slugField: "slug", publicFilter: (p) => p.visible }
);

export function generateStaticParams() { return [{ id: "placeholder" }]; }
