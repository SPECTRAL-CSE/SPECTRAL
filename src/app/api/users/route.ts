import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { getDataProvider } from "@/lib/data";
import { requireAuth } from "@/lib/auth/session";
import { adminUserCreateSchema } from "@/lib/validation/schemas";

export const dynamic = "force-static";

export async function GET() {
  const user = await requireAuth(["super_admin"]);
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const users = await getDataProvider().users.getAll();
  const safeUsers = users.map(({ passwordHash: _, ...rest }) => rest);
  return NextResponse.json({ data: safeUsers });
}

export async function POST(req: NextRequest) {
  const user = await requireAuth(["super_admin"]);
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const body = await req.json();
  const parsed = adminUserCreateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", details: parsed.error.flatten() },
      { status: 400 }
    );
  }
  const passwordHash = await bcrypt.hash(parsed.data.password, 10);
  const created = await getDataProvider().users.create({
    name: parsed.data.name,
    email: parsed.data.email.toLowerCase(),
    passwordHash,
    role: parsed.data.role,
    active: parsed.data.active,
  });
  const { passwordHash: _, ...safe } = created;
  return NextResponse.json({ data: safe }, { status: 201 });
}

export function generateStaticParams() { return [{ id: "placeholder" }]; }
