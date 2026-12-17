import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import AdminOverview from "./view";

export const dynamic = "force-dynamic";
export default async function OverviewPage() {
  const admin = await getAdminSession(); if (!admin) redirect("/admin");
  const [projects, certificates, achievements, gallery, messages, unpublished] = await Promise.all([
    prisma.project.count(), prisma.certificate.count({ where: { deletedAt: null } }), prisma.achievement.count(), prisma.galleryImage.count(), prisma.contactMessage.count(),
    Promise.all([prisma.project.count({ where: { published: false } }), prisma.certificate.count({ where: { published: false, deletedAt: null } }), prisma.achievement.count({ where: { published: false } })]).then((values: number[])=>values.reduce((sum: number,value: number)=>sum+value,0))
  ]);
  return <AdminOverview email={admin.email} counts={{projects,certificates,achievements,gallery,messages,unpublished}}/>;
}
