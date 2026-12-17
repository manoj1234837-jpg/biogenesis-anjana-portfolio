import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { hasValidOrigin } from "@/lib/origin";
import { prisma } from "@/lib/prisma";
const entitySchema = z.enum(["projects", "achievements", "interests", "skills"]);
const fieldsSchema = z.object({
  slug: z.string().trim().min(2).max(100).regex(/^[a-z0-9-]+$/).optional(),
  title: z.string().trim().min(2).max(180).optional(), name: z.string().trim().min(2).max(120).optional(),
  eventName: z.string().trim().min(2).max(180).optional(), institution: z.string().trim().min(2).max(180).optional(),
  category: z.string().trim().min(2).max(80).optional(), description: z.string().trim().min(2).max(8000).optional(),
  objective: z.string().trim().max(8000).optional(), background: z.string().trim().max(8000).optional(),
  methodology: z.string().trim().max(8000).optional(), observations: z.string().trim().max(8000).optional(),
  findings: z.string().trim().max(8000).optional(), date: z.string().datetime().nullable().optional(),
  duration: z.string().trim().max(100).optional(), patentNote: z.string().trim().max(500).optional(),
  icon: z.string().trim().max(40).optional(), level: z.string().trim().max(30).optional(),
  order: z.number().int().min(0).max(100000).optional(), published: z.boolean().optional()
}).strict();
type Context = { params: Promise<{ entity: string; id: string }> };
function routeStatus(error: unknown) { return error instanceof Error && error.message === "UNAUTHORIZED" ? 401 : 400; }
export async function PATCH(request: Request, context: Context) {
  if (!hasValidOrigin(request)) return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  try {
    const admin = await requireAdmin(); const { entity: rawEntity, id } = await context.params; const parsed = entitySchema.safeParse(rawEntity);
    if (!parsed.success) return NextResponse.json({ error: "Unknown content type." }, { status: 404 });
    const body = z.object({ fields: fieldsSchema }).safeParse(await request.json());
    if (!body.success || Object.keys(body.data.fields).length === 0) return NextResponse.json({ error: "Provide valid fields to update." }, { status: 400 });
    const fields = body.data.fields; const data = { ...fields, ...(typeof fields.date === "string" ? { date: new Date(fields.date) } : {}) };
    const entity = parsed.data;
    const record = entity === "projects" ? await prisma.project.update({ where: { id }, data: data as never })
      : entity === "achievements" ? await prisma.achievement.update({ where: { id }, data: data as never })
      : entity === "interests" ? await prisma.researchInterest.update({ where: { id }, data: data as never })
      : await prisma.skill.update({ where: { id }, data: data as never });
    await prisma.auditLog.create({ data: { adminId: admin.id, action: "CONTENT_UPDATE", entityType: entity, entityId: id } });
    return NextResponse.json({ record });
  } catch (error) { const status = routeStatus(error); return NextResponse.json({ error: status === 401 ? "Unauthorized." : "Content could not be updated." }, { status }); }
}
export async function DELETE(request: Request, context: Context) {
  if (!hasValidOrigin(request)) return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  try {
    const admin = await requireAdmin(); const { entity: rawEntity, id } = await context.params; const parsed = entitySchema.safeParse(rawEntity);
    if (!parsed.success) return NextResponse.json({ error: "Unknown content type." }, { status: 404 });
    const entity = parsed.data;
    if (entity === "projects") await prisma.project.delete({ where: { id } });
    else if (entity === "achievements") await prisma.achievement.delete({ where: { id } });
    else if (entity === "interests") await prisma.researchInterest.delete({ where: { id } });
    else await prisma.skill.delete({ where: { id } });
    await prisma.auditLog.create({ data: { adminId: admin.id, action: "CONTENT_DELETE", entityType: entity, entityId: id } });
    return NextResponse.json({ ok: true });
  } catch (error) { const status = routeStatus(error); return NextResponse.json({ error: status === 401 ? "Unauthorized." : "Content could not be deleted." }, { status }); }
}
