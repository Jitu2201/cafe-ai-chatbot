# Maple & Bean Café – Website AI Chatbot (demo)

An AI assistant for a café website. Customers ask questions in normal words – hours, prices, vegan options, delivery – and get answers **only from the café's own menu and FAQ**. When the assistant isn't sure (for example allergy questions), it says so honestly and hands the customer to staff on WhatsApp.

> Demo project for a portfolio – the café is fictional.

## How it works
1. **Website** (`docs/index.html`) – one-page café site with a chat bubble, hosted free on GitHub Pages.
2. **Café knowledge** (`knowledge/cafe-info.md`) – the menu and FAQ. This is the only information the assistant may use.
3. **Chat brain** (coming next) – a Supabase Edge Function that sends the question + café knowledge to the Claude API and returns the answer. The API key stays on the server, never in the website.
4. **Human handover** – a WhatsApp button with the customer's question already typed.

## Reusing it for a new client
Change only: the menu + FAQ text, the name/colours/logo, and the WhatsApp number. Everything else stays the same.
