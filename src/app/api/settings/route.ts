export const dynamic = "force-static";
import { NextRequest, NextResponse } from "next/server";
import { getDataProvider } from "@/lib/data";
import { requireAuth } from "@/lib/auth/session";

export async function GET() {
  const db = getDataProvider();
  const [siteSettings, aboutContent] = await Promise.all([
    db.settings.getSiteSettings(),
    db.settings.getAboutContent(),
  ]);
  return NextResponse.json({ siteSettings, aboutContent });
}

export async function PUT(req: NextRequest) {
  const user = await requireAuth(["super_admin", "lab_manager"]);
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const body = await req.json();
  const db = getDataProvider();
  if (body.type === "about") {
    const updated = await db.settings.updateAboutContent(body.data);
    return NextResponse.json({ data: updated });
  }
  const updated = await db.settings.updateSiteSettings(body.data);
  return NextResponse.json({ data: updated });
}

export function generateStaticParams() { return [{ id: "placeholder" }]; }
