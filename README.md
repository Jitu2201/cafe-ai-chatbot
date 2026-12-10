# Maple & Bean Café – Website AI Chatbot (demo)

An AI assistant for a café website. Customers ask questions in normal words – hours, prices, vegan options, delivery – and get answers **only from the café's own menu and FAQ**. When the assistant isn't sure (for example allergy questions), it says so honestly and hands the customer to staff on WhatsApp. Every unanswered question is saved, so the owner knows what to add to the FAQ.

> Demo project for a portfolio – the café is fictional.

## How it works
```
Website chat bubble  →  Supabase function "chat"  →  Claude API
   (docs/index.html)       adds menu + FAQ + rules      writes the answer
        ↑                  keeps the API key secret            │
        └──────────── answer (+ "talk to staff" button) ◄──────┘
```
- `docs/index.html` – one-page café website with the chat bubble (GitHub Pages).
- `supabase/functions/chat/cafe_info.ts` – the menu and FAQ: the only information the assistant may use.
- `supabase/functions/chat/brain.ts` – the rules: answer only from the info, never guess allergies, hand over when unsure.
- `supabase/functions/chat/handler.ts` – receives the question, asks Claude, logs unanswered questions.
- `supabase/migrations/` – the `unanswered_questions` table.
- `.github/workflows/deploy.yml` – on every push: run tests, then deploy to Supabase.

## Safety
- The Claude API key lives only in GitHub Secrets → Supabase secrets. Never in the website.
- Messages over 500 characters, empty messages and bad requests are refused before any AI cost.
- If the AI is down, customers still get a polite reply and the staff button.
- 12 automated tests run before every deploy.

## Reusing it for a new client
Change only: `cafe_info.ts` (name + menu + FAQ), the colours/logo in `docs/index.html`, and the hand-over buttons in `docs/index.html` (`HANDOVER`: WhatsApp and/or SMS, with `WHATSAPP` / `SMS_NUMBER`; set `DEMO_MODE = false` for a real café). Or skip the demo page and paste just the chat bubble into the client's existing website.
