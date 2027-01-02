import { todayInEastern } from "@/lib/dates";
import { buildLlmsTxt } from "@/lib/llms";

/** Hourly ISR so the Next 30 days list follows America/New_York without a new deploy. */
export const revalidate = 3600;

export function GET() {
  return new Response(buildLlmsTxt(todayInEastern()), {
    headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "public, max-age=3600" },
  });
}
