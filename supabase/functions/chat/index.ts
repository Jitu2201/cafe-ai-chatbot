// Supabase Edge Function "chat": the website's chat bubble calls this URL.
//
// Settings (Supabase secrets, set by GitHub Actions – never in code):
//   ANTHROPIC_API_KEY   required; the Claude API key
//   ANTHROPIC_MODEL     optional; default claude-haiku-5-5
// Supabase adds SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY by itself.

import { handle } from "./handler.ts";
import { CAFE_INFO, CAFE_NAME } from "./cafe_info.ts";
import type { Turn } from "./brain.ts";

const env = (k: string) => Deno.env.get(k) ?? "";

async function askClaude(system: string, messages: Turn[]): Promise<string> {
  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "x-api-key": env("ANTHROPIC_API_KEY"),
      "anthropic-version": "2023-06-01",
      "content-type": "application/json",
    },
    body: JSON.stringify({
      model: env("ANTHROPIC_MODEL") || "claude-haiku-5-5",
      max_tokens: 300,
      system,
      messages,
    }),
  });
  if (!res.ok) throw new Error(`Anthropic ${res.status}: ${(await res.text()).slice(0, 300)}`);
  const data = await res.json();
  return (data.content ?? [])
    .filter((b: { type: string }) => b.type === "text")
    .map((b: { text: string }) => b.text)
    .join("\n");
}

// Saves questions the assistant couldn't answer, so the owner can add them to the FAQ.
async function logUnanswered(question: string): Promise<void> {
  const res = await fetch(`${env("SUPABASE_URL")}/rest/v1/unanswered_questions`, {
    method: "POST",
    headers: {
      apikey: env("SUPABASE_SERVICE_ROLE_KEY"),
      Authorization: `Bearer ${env("SUPABASE_SERVICE_ROLE_KEY")}`,
      "Content-Type": "application/json",
      Prefer: "return=minimal",
    },
    body: JSON.stringify({ question }),
  });
  if (!res.ok) throw new Error(`DB ${res.status}`);
}

Deno.serve((req) => handle(req, { cafeName: CAFE_NAME, cafeInfo: CAFE_INFO, askClaude, logUnanswered }));
