import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { hasValidOrigin } from "@/lib/origin";
import { prisma } from "@/lib/prisma";

const entitySchema = z.enum(["projects", "achievements", "interests", "skills"]);
const fieldsSchema = z.object({
  slug: z.string().trim().min(2).max(100).regex(/^[a-z0-9-]+$/).optional(),
  title: z.string().trim().min(2).max(180).optional(),
  name: z.string().trim().min(2).max(120).optional(),
  eventName: z.string().trim().min(2).max(180).optional(),
  institution: z.string().trim().min(2).max(180).optional(),
  category: z.string().trim().min(2).max(80).optional(),
  description: z.string().trim().min(2).max(8000).optional(),
  objective: z.string().trim().max(8000).optional(),
  background: z.string().trim().max(8000).optional(),
  methodology: z.string().trim().max(8000).optional(),
  observations: z.string().trim().max(8000).optional(),
  findings: z.string().trim().max(8000).optional(),
  date: z.string().datetime().nullable().optional(),
  duration: z.string().trim().max(100).optional(),
  patentNote: z.string().trim().max(500).optional(),
  icon: z.string().trim().max(40).optional(),
  level: z.string().trim().max(30).optional(),
  order: z.number().int().min(0).max(100000).optional(),
  published: z.boolean().optional()
}).strict();
const requiredByEntity: Record<string, string[]> = {
  projects: ["slug", "title", "category", "description"],
  achievements: ["title", "eventName", "institution", "category"],
  interests: ["title", "description"],
  skills: ["name", "category"]
};

export async function GET(_request: Request, context: { params: Promise<{ entity: string }> }) {
  try {
    await requireAdmin(); const { entity: rawEntity } = await context.params; const parsed = entitySchema.safeParse(rawEntity);
    if (!parsed.success) return NextResponse.json({ error: "Unknown content type." }, { status: 404 });
    const entity = parsed.data;
    const records = entity === "projects" ? await prisma.project.findMany({ orderBy: { order: "asc" } })
      : entity === "achievements" ? await prisma.achievement.findMany({ orderBy: { order: "asc" } })
      : entity === "interests" ? await prisma.researchInterest.findMany({ orderBy: { order: "asc" } })
      : await prisma.skill.findMany({ orderBy: { order: "asc" } });
    return NextResponse.json({ records });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error && error.message === "UNAUTHORIZED" ? "Unauthorized." : "Content could not be loaded." }, { status: error instanceof Error && error.message === "UNAUTHORIZED" ? 401 : 503 });
  }
}

export async function POST(request: Request, context: { params: Promise<{ entity: string }> }) {
  if (!hasValidOrigin(request)) return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  try {
    const admin = await requireAdmin(); const { entity: rawEntity } = await context.params; const parsedEntity = entitySchema.safeParse(rawEntity);
    if (!parsedEntity.success) return NextResponse.json({ error: "Unknown content type." }, { status: 404 });
    const body = z.object({ fields: fieldsSchema }).safeParse(await request.json());
    if (!body.success) return NextResponse.json({ error: "Invalid content fields." }, { status: 400 });
    const entity = parsedEntity.data; const fields = body.data.fields as Record<string, unknown>;
    const missing = requiredByEntity[entity].filter(field => typeof fields[field] !== "string" || !String(fields[field]).trim());
    if (missing.length) return NextResponse.json({ error: `Required fields: ${missing.join(", ")}.` }, { status: 400 });
    const data = { ...fields, ...(typeof fields.date === "string" ? { date: new Date(fields.date) } : {}) };
    const record = entity === "projects" ? await prisma.project.create({ data: data as never })
      : entity === "achievements" ? await prisma.achievement.create({ data: data as never })
      : entity === "interests" ? await prisma.researchInterest.create({ data: data as never })
      : await prisma.skill.create({ data: data as never });
    await prisma.auditLog.create({ data: { adminId: admin.id, action: "CONTENT_CREATE", entityType: entity, entityId: record.id } });
    return NextResponse.json({ record }, { status: 201 });
  } catch (error) {
    const unauthorized = error instanceof Error && error.message === "UNAUTHORIZED";
    return NextResponse.json({ error: unauthorized ? "Unauthorized." : "Content could not be saved. Check for duplicate project slugs." }, { status: unauthorized ? 401 : 400 });
  }
}
