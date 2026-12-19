export const dynamic = "force-static";
import { getDataProvider } from "@/lib/data";
import { newsSchema } from "@/lib/validation/schemas";
import { createItemHandlers } from "@/lib/api/crud-handler";

export const { GET, PUT, DELETE } = createItemHandlers(
  () => getDataProvider().news,
  newsSchema.partial()
);

export function generateStaticParams() { return [{ id: "placeholder" }]; }
