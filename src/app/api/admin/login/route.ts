import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { createAdminSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { fingerprint, isRateLimited, requestAddress } from "@/lib/security";
import { hasValidOrigin } from "@/lib/origin";

const schema = z.object({ email: z.string().email().max(254), password: z.string().min(1).max(200) });
export async function POST(request: Request) {
  if (!hasValidOrigin(request)) return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  const ipHash = requestAddress(request);
  try {
    if (await isRateLimited(ipHash, "admin-login", 8, 15 * 60 * 1000)) return NextResponse.json({ error: "Too many attempts. Try again later." }, { status: 429 });
    const body = schema.safeParse(await request.json());
    if (!body.success) return NextResponse.json({ error: "Invalid email or password." }, { status: 400 });
    const user = await prisma.adminUser.findUnique({ where: { email: body.data.email.trim().toLowerCase() } });
    const valid = user?.active && await bcrypt.compare(body.data.password, user.passwordHash);
    await prisma.auditLog.create({ data: { adminId: valid ? user.id : null, action: valid ? "LOGIN_SUCCESS" : "LOGIN_FAILURE", entityType: "AdminUser", detail: fingerprint(body.data.email), ipAddress: ipHash } });
    if (!valid || !user) return NextResponse.json({ error: "Invalid email or password." }, { status: 401 });
    await createAdminSession(user.id, user.role);
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Authentication service is unavailable." }, { status: 503 });
  }
}
