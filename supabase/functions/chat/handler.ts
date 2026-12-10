// The counter: receives the website's question, asks Claude, sends the answer back.
// Claude and the database are passed in, so tests can use fakes.

import { buildSystemPrompt, cleanHistory, cleanMessage, readReply, type Turn } from "./brain.ts";

export type AskClaude = (system: string, messages: Turn[]) => Promise<string>;
export type LogUnanswered = (question: string) => Promise<void>;

export type Deps = {
  cafeName: string;
  cafeInfo: string;
  askClaude: AskClaude;
  logUnanswered: LogUnanswered;
};

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "content-type",
};

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...CORS, "Content-Type": "application/json" },
  });
}

export async function handle(req: Request, deps: Deps): Promise<Response> {
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: CORS });
  if (req.method !== "POST") return json({ error: "Use POST" }, 405);

  let body: { message?: unknown; history?: unknown };
  try {
    body = await req.json();
  } catch {
    return json({ error: "Bad request" }, 400);
  }

  const message = cleanMessage(body.message);
  if (!message) return json({ error: "Message must be 1–500 characters" }, 400);

  const messages: Turn[] = [...cleanHistory(body.history), { role: "user", content: message }];
  const system = buildSystemPrompt(deps.cafeName, deps.cafeInfo);

  let result: { reply: string; handover: boolean };
  let claudeAnswered = true;
  try {
    result = readReply(await deps.askClaude(system, messages));
  } catch (e) {
    console.error("Claude failed:", e instanceof Error ? e.message : e);
    result = { reply: "Sorry, I can't answer right now. Please message our staff.", handover: true };
    claudeAnswered = false;
  }

  // Only real "I don't know" answers go in the owner's list (not outages).
  if (result.handover && claudeAnswered) {
    // Never let the log break the customer's answer.
    try {
      await deps.logUnanswered(message);
    } catch (e) {
      console.error("Log failed:", e instanceof Error ? e.message : e);
    }
  }

  return json(result);
}
