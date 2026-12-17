import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";
export async function GET() {
  try {
    const [profile, interests, projects, achievements, certificates, education, skills, journey, gallery, resume] = await Promise.all([
      prisma.profile.findFirst(),
      prisma.researchInterest.findMany({ where: { published: true }, orderBy: { order: "asc" } }),
      prisma.project.findMany({ where: { published: true }, include: { media: { where: { public: true } } }, orderBy: { order: "asc" } }),
      prisma.achievement.findMany({ where: { published: true }, orderBy: [{ order: "asc" }, { date: "desc" }] }),
      prisma.certificate.findMany({ where: { published: true, deletedAt: null }, orderBy: [{ order: "asc" }, { issueDate: "desc" }] }),
      prisma.education.findMany({ where: { published: true }, orderBy: { order: "asc" } }),
      prisma.skill.findMany({ where: { published: true }, orderBy: { order: "asc" } }),
      prisma.researchJourney.findMany({ where: { published: true }, orderBy: [{ order: "asc" }, { date: "desc" }] }),
      prisma.galleryImage.findMany({ where: { published: true }, orderBy: { order: "asc" } }),
      prisma.resume.findFirst({ where: { published: true }, orderBy: { updatedAt: "desc" }, select: { id: true, title: true, updatedAt: true } })
    ]);
    return NextResponse.json({ profile, interests, projects, achievements, certificates, education, skills, journey, gallery, resume }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return NextResponse.json({ error: "Portfolio records are temporarily unavailable." }, { status: 503 });
  }
}
