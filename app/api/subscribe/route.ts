import { NextResponse } from "next/server";
import { cleanStr, record, validEmail } from "@/lib/store";

export async function POST(req: Request) {
  let body: Record<string, unknown> = {};
  try { body = await req.json(); } catch { return NextResponse.json({ error: "Invalid request." }, { status: 400 }); }
  const email = cleanStr(body.email, 200).toLowerCase();
  if (!validEmail(email)) return NextResponse.json({ error: "Please enter a valid email address." }, { status: 400 });
  await record("subscriber", { email, source: cleanStr(body.source, 60) || "unknown" });
  return NextResponse.json({ ok: true, message: "You're on the list for the Weekly Carolinas Lax Deadline Alert." });
}
