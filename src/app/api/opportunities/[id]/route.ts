export const dynamic = "force-static";
import { getDataProvider } from "@/lib/data";
import { opportunitySchema } from "@/lib/validation/schemas";
import { createItemHandlers } from "@/lib/api/crud-handler";

export const { GET, PUT, DELETE } = createItemHandlers(
  () => getDataProvider().opportunities,
  opportunitySchema.partial()
);

export function generateStaticParams() { return [{ id: "placeholder" }]; }
