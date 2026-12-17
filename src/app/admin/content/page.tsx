import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/auth";
import ContentManager from "./view";
export const dynamic = "force-dynamic";
export default async function ContentPage() { const admin = await getAdminSession(); if (!admin) redirect("/admin"); return <ContentManager email={admin.email}/>; }
