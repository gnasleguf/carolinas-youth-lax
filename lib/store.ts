import { promises as fs } from "fs";
import path from "path";

/** Best-effort append to /tmp (ephemeral on serverless) plus a structured log line visible in Vercel runtime logs. */
export async function record(kind: "subscriber" | "submission", payload: Record<string, unknown>) {
  const entry = { kind, receivedAt: new Date().toISOString(), ...payload };
  console.log(`[carolinas-youth-lax] ${kind}`, JSON.stringify(entry));
  try {
    await fs.appendFile(path.join("/tmp", `cyl-${kind}.jsonl`), JSON.stringify(entry) + "\n", "utf8");
  } catch {}
  return entry;
}

export function cleanStr(v: unknown, max = 500): string {
  return typeof v === "string" ? v.trim().slice(0, max) : "";
}

export function validEmail(e: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e) && e.length <= 200;
}
