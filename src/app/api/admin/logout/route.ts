import { NextResponse } from "next/server";
import { clearAdminSession } from "@/lib/auth";
import { hasValidOrigin } from "@/lib/origin";
export async function POST(request: Request) {
	if (!hasValidOrigin(request)) return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
	await clearAdminSession();
	return NextResponse.json({ ok: true });
}
