export const dynamic = "force-static";
import { getDataProvider } from "@/lib/data";
import { opportunitySchema } from "@/lib/validation/schemas";
import { createCollectionHandlers } from "@/lib/api/crud-handler";

export const { GET, POST } = createCollectionHandlers(
  () => getDataProvider().opportunities,
  opportunitySchema
);

export function generateStaticParams() { return [{ id: "placeholder" }]; }
