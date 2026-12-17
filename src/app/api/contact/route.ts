import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requestAddress } from "@/lib/security";

const schema = z.object({
  name: z.string().trim().min(2).max(100).regex(/^[^\r\n]+$/),
  email: z.string().trim().email().max(254).regex(/^[^\r\n]+$/),
  subject: z.string().trim().min(3).max(160).regex(/^[^\r\n]+$/),
  message: z.string().trim().min(10).max(5000),
  website: z.string().optional()
});

const ownerEmail = "anjanaharshan8@gmail.com";
const contactAttempts = new Map<string, number[]>();
const contactWindowMs = 60 * 60 * 1000;
const contactLimit = 3;

function isContactRateLimited(key: string) {
  const now = Date.now();
  const recentAttempts = (contactAttempts.get(key) ?? []).filter(timestamp => now - timestamp < contactWindowMs);
  if (recentAttempts.length >= contactLimit) {
    contactAttempts.set(key, recentAttempts);
    return true;
  }
  recentAttempts.push(now);
  contactAttempts.set(key, recentAttempts);
  if (contactAttempts.size > 5000) {
    for (const [attemptKey, timestamps] of contactAttempts) {
      if (!timestamps.some(timestamp => now - timestamp < contactWindowMs)) contactAttempts.delete(attemptKey);
    }
  }
  return false;
}

async function deliverContactEmail({ name, email, subject, message }: { name: string; email: string; subject: string; message: string }) {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.CONTACT_FROM_EMAIL;
  if (!apiKey || !from || !z.string().email().safeParse(from).success) throw new Error("CONTACT_EMAIL_NOT_CONFIGURED");

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: `Anjana's Portfolio <${from}>`,
      to: [ownerEmail],
      reply_to: email,
      subject: `Portfolio message: ${subject}`,
      text: [
        "A new message was sent through Anjana T.H.'s portfolio.",
        "",
        `Name: ${name}`,
        `Email: ${email}`,
        `Subject: ${subject}`,
        "",
        "Message:",
        message
      ].join("\n")
    }),
    signal: AbortSignal.timeout(15_000)
  });
  if (!response.ok) throw new Error("CONTACT_EMAIL_DELIVERY_FAILED");
}

export async function POST(request: Request) {
  try {
    const parsed = schema.safeParse(await request.json());
    if (!parsed.success) return NextResponse.json({ error: "Please check the form details and try again." }, { status: 400 });
    if (parsed.data.website) return NextResponse.json({ ok: true });
    if (isContactRateLimited(requestAddress(request))) return NextResponse.json({ error: "Too many messages were sent. Please try again later." }, { status: 429 });
    const { name, email, subject, message } = parsed.data;
    try {
      await deliverContactEmail({ name, email, subject, message });
    } catch (error) {
      if (error instanceof Error && error.message === "CONTACT_EMAIL_NOT_CONFIGURED") {
        return NextResponse.json({ error: "Email delivery is not configured yet. Please email Anjana directly." }, { status: 503 });
      }
      throw error;
    }
    try {
      await prisma.contactMessage.create({ data: { name, email, subject, message } });
    } catch {
      // Email delivery is the primary contact action; local development can still work without PostgreSQL.
      console.error("Contact email was delivered, but database persistence failed.");
    }
    return NextResponse.json({ ok: true }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Your message could not be delivered right now. Please email Anjana directly." }, { status: 503 });
  }
}
