import "dotenv/config";
import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();
async function main() {
  const email = process.env.INITIAL_ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.INITIAL_ADMIN_PASSWORD;
  if (!email || !password || password.length < 14) throw new Error("Set INITIAL_ADMIN_EMAIL and a unique INITIAL_ADMIN_PASSWORD of at least 14 characters in your private environment.");
  const existing = await prisma.adminUser.findUnique({ where: { email } });
  if (existing) throw new Error("An administrator with this email already exists; this initialization command never overwrites credentials.");
  await prisma.adminUser.create({ data: { email, passwordHash: await bcrypt.hash(password, 12), role: "OWNER" } });
  console.log(`Initial administrator created for ${email}. Remove the initialization credentials from the environment after setup.`);
}
main().catch(error => { console.error(error instanceof Error ? error.message : "Unable to create administrator."); process.exitCode = 1; }).finally(() => prisma.$disconnect());
