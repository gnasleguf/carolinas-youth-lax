import { NextResponse } from "next/server";
import { cleanStr, record, validEmail } from "@/lib/store";

export async function POST(req: Request) {
  let body: Record<string, unknown> = {};
  try { body = await req.json(); } catch { return NextResponse.json({ error: "Invalid request." }, { status: 400 }); }
  if (cleanStr(body.company)) return NextResponse.json({ ok: true, message: "Thanks! Your submission was received." });
  const type = cleanStr(body.type, 30) === "sponsorship" ? "sponsorship" : "listing";
  const clubName = cleanStr(body.clubName, 160);
  const contactEmail = cleanStr(body.contactEmail, 200).toLowerCase();
  if (!clubName) return NextResponse.json({ error: type === "sponsorship" ? "Please enter your organization." : "Please enter the club or program name." }, { status: 400 });
  if (!validEmail(contactEmail)) return NextResponse.json({ error: "Please enter a valid email address." }, { status: 400 });
  let ig = cleanStr(body.instagramHandle, 60);
  if (ig && !ig.startsWith("@")) ig = "@" + ig.replace(/^https?:\/\/(www\.)?instagram\.com\//i, "").replace(/\/$/, "");
  await record("submission", {
    type,
    role: cleanStr(body.role, 40),
    clubName,
    eventName: cleanStr(body.eventName, 200),
    state: cleanStr(body.state, 10),
    region: cleanStr(body.region, 80),
    city: cleanStr(body.city, 120),
    dates: cleanStr(body.dates, 300),
    instagramHandle: ig,
    url: cleanStr(body.url, 400),
    website: cleanStr(body.website, 300),
    contactEmail,
    details: cleanStr(body.details, 2000),
  });
  return NextResponse.json({
    ok: true,
    message: type === "sponsorship" ? "Thanks — your sponsorship inquiry was received. We'll follow up by email." : "Thanks! Your submission was received and will be checked against the club's own sources before listing.",
  });
}
