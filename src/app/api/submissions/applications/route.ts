export const dynamic = "force-static";
import { NextRequest, NextResponse } from "next/server";
import { getDataProvider } from "@/lib/data";
import { opportunityApplicationSchema } from "@/lib/validation/schemas";
import { checkRateLimit } from "@/lib/auth/rate-limit";

export async function POST(req: NextRequest) {
  try {
    const ip = req.headers.get("x-forwarded-for") || "local";
    const rl = checkRateLimit(`apply:${ip}`, 5, 60_000);
    if (!rl.allowed) {
      return NextResponse.json(
        { error: "Too many submissions. Please wait a minute." },
        { status: 429 }
      );
    }

    const body = await req.json();
    const parsed = opportunityApplicationSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid application data.", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const created = await getDataProvider().submissions.createApplication(
      parsed.data
    );
    return NextResponse.json({ id: created.id }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Failed to submit application." },
      { status: 500 }
    );
  }
}

export function generateStaticParams() { return [{ id: "placeholder" }]; }
