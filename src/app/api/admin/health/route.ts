import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth/session";
import { getSupabaseAdminClient } from "@/lib/supabase/client";

const TABLES = [
  "publications",
  "people",
  "research_projects",
  "resources",
  "news",
  "opportunities",
];

const BUCKETS = [
  "publications-pdfs",
  "media-assets",
  "notices-attachments",
];

export async function GET() {
  const user = await requireAuth();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const envCheck = {
    NEXT_PUBLIC_SUPABASE_URL: Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL),
    NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: Boolean(
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
    ),
    SUPABASE_SERVICE_ROLE_KEY: Boolean(process.env.SUPABASE_SERVICE_ROLE_KEY),
    ADMIN_INITIAL_EMAIL: Boolean(process.env.ADMIN_INITIAL_EMAIL),
    ADMIN_INITIAL_PASSWORD: Boolean(process.env.ADMIN_INITIAL_PASSWORD),
  };

  const sbAdmin = getSupabaseAdminClient();

  const tableResults = await Promise.all(
    TABLES.map(async (table) => {
      const { error } = await sbAdmin.from(table).select("id").limit(1);
      return {
        name: table,
        status: error ? "FAIL" : "OK",
        reason: error ? error.message : "Readable",
      };
    })
  );

  const bucketResults = await Promise.all(
    BUCKETS.map(async (bucket) => {
      const { error } = await sbAdmin.storage.from(bucket).list("", { limit: 1 });
      return {
        name: bucket,
        status: error ? "FAIL" : "OK",
        reason: error ? error.message : "Accessible",
      };
    })
  );

  return NextResponse.json({
    session: { status: "OK", email: user.email, role: user.role },
    env: envCheck,
    tables: tableResults,
    buckets: bucketResults,
  });
}
