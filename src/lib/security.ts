import "server-only";
import { createHash, createHmac } from "node:crypto";
import { prisma } from "@/lib/prisma";

export function requestAddress(request: Request) {
  // Trust only the direct connection address unless the deployment proxy is explicitly configured.
  const address = request.headers.get("x-real-ip") ?? request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  return createHmac("sha256", process.env.SESSION_SECRET || "local-unconfigured").update(address).digest("hex");
}
export function fingerprint(value: string) { return createHash("sha256").update(value.trim().toLowerCase()).digest("hex"); }
export async function isRateLimited(keyHash: string, endpoint: string, max: number, windowMs: number) {
  const since = new Date(Date.now() - windowMs);
  const count = await prisma.abuseAttempt.count({ where: { keyHash, endpoint, createdAt: { gte: since } } });
  await prisma.abuseAttempt.create({ data: { keyHash, endpoint } });
  return count >= max;
}
