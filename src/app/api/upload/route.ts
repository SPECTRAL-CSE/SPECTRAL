import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth/session";
import { getSupabaseAdminClient } from "@/lib/supabase/client";

const ALLOWED_BUCKETS = new Set([
  "publications-pdfs",
  "media-assets",
  "notices-attachments",
]);

const MAX_BYTES = 25 * 1024 * 1024; // 25 MB

export async function POST(req: NextRequest) {
  const user = await requireAuth();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { bucket, path, contentType, size } = await req.json();
    if (!ALLOWED_BUCKETS.has(bucket)) {
      return NextResponse.json({ error: "Invalid storage bucket" }, { status: 400 });
    }
    if (!path || typeof path !== "string") {
      return NextResponse.json({ error: "File path is required" }, { status: 400 });
    }
    if (typeof size === "number" && size > MAX_BYTES) {
      return NextResponse.json(
        { error: "File exceeds 25 MB limit. Use an external link for large datasets." },
        { status: 400 }
      );
    }

    const sbAdmin = getSupabaseAdminClient();
    const cleanPath = path.replace(/^\/+/, "");
    const { data, error } = await sbAdmin.storage
      .from(bucket)
      .createSignedUploadUrl(cleanPath);

    if (error || !data) {
      return NextResponse.json(
        { error: error?.message || "Failed to create signed upload URL" },
        { status: 500 }
      );
    }

    const { data: pub } = sbAdmin.storage.from(bucket).getPublicUrl(cleanPath);

    return NextResponse.json({
      signedUrl: data.signedUrl,
      token: data.token,
      path: cleanPath,
      publicUrl: pub.publicUrl,
      contentType,
    });
  } catch {
    return NextResponse.json({ error: "Invalid upload request" }, { status: 400 });
  }
}
