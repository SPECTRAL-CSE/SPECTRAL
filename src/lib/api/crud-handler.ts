import { NextRequest, NextResponse } from "next/server";
import type { ZodSchema } from "zod";
import { requireAuth } from "@/lib/auth/session";
import type { CrudRepository } from "@/lib/data/repositories/interfaces";
import { slugify } from "@/lib/utils/cn";

export function createCollectionHandlers<
  T extends { id: string; createdAt: string; updatedAt: string },
>(
  getRepo: () => CrudRepository<T>,
  schema: ZodSchema,
  options?: {
    slugField?: keyof T;
    publicFilter?: (item: T) => boolean;
  }
) {
  async function GET() {
    const user = await requireAuth();
    const items = await getRepo().getAll();
    const result =
      !user && options?.publicFilter
        ? items.filter(options.publicFilter)
        : items;
    return NextResponse.json({ data: result });
  }

  async function POST(req: NextRequest) {
    const user = await requireAuth(["super_admin", "lab_manager"]);
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    try {
      const body = await req.json();
      const parsed = schema.safeParse(body);
      if (!parsed.success) {
        const flat = parsed.error.flatten();
        const firstField = Object.entries(flat.fieldErrors).find(
          ([, v]) => Array.isArray(v) && v.length > 0
        );
        const reason = firstField && Array.isArray(firstField[1])
          ? `${firstField[0]}: ${firstField[1][0]}`
          : flat.formErrors[0] || "Invalid input";
        return NextResponse.json(
          { error: `Validation failed (${reason})`, details: flat },
          { status: 400 }
        );
      }
      const data = parsed.data as Record<string, unknown>;
      if (options?.slugField && !data.slug) {
        const source = String(data.title || data.fullName || Date.now());
        data.slug = slugify(source);
      }
      const created = await getRepo().create(
        data as Omit<T, "id" | "createdAt" | "updatedAt">
      );
      return NextResponse.json({ data: created }, { status: 201 });
    } catch (err) {
      return NextResponse.json(
        { error: err instanceof Error ? err.message : "Failed to create record" },
        { status: 500 }
      );
    }
  }

  return { GET, POST };
}

export function createItemHandlers<
  T extends { id: string; createdAt: string; updatedAt: string },
>(
  getRepo: () => CrudRepository<T>,
  schema: ZodSchema
) {
  async function GET(
    _req: NextRequest,
    context: { params: Promise<{ id: string }> }
  ) {
    const { id } = await context.params;
    const item = await getRepo().getById(id);
    if (!item) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }
    return NextResponse.json({ data: item });
  }

  async function PUT(
    req: NextRequest,
    context: { params: Promise<{ id: string }> }
  ) {
    const user = await requireAuth(["super_admin", "lab_manager"]);
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    try {
      const { id } = await context.params;
      const body = await req.json();
      const parsed = schema.safeParse(body);
      if (!parsed.success) {
        const flat = parsed.error.flatten();
        const firstField = Object.entries(flat.fieldErrors).find(
          ([, v]) => Array.isArray(v) && v.length > 0
        );
        const reason = firstField && Array.isArray(firstField[1])
          ? `${firstField[0]}: ${firstField[1][0]}`
          : flat.formErrors[0] || "Invalid input";
        return NextResponse.json(
          { error: `Validation failed (${reason})`, details: flat },
          { status: 400 }
        );
      }
      const updated = await getRepo().update(id, parsed.data as Partial<T>);
      if (!updated) {
        return NextResponse.json({ error: "Not found" }, { status: 404 });
      }
      return NextResponse.json({ data: updated });
    } catch {
      return NextResponse.json(
        { error: "Failed to update record" },
        { status: 500 }
      );
    }
  }

  async function DELETE(
    _req: NextRequest,
    context: { params: Promise<{ id: string }> }
  ) {
    const user = await requireAuth(["super_admin", "lab_manager"]);
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const { id } = await context.params;
    const deleted = await getRepo().delete(id);
    if (!deleted) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }
    return NextResponse.json({ ok: true });
  }

  return { GET, PUT, DELETE };
}
