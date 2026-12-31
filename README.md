# knoxified-copilot

The owner's copilot, kept apart from the customer voice agent. Skeleton only: it chats, and has no business data or actions yet.

- Secrets (Cloudflare → Settings → Variables and Secrets): `COPILOT_SECRET` (long random text, the dashboard will use the same one), `GEMINI_API_KEY`.
- `npm test`, then `npm run deploy`.
- Test chat: see `scripts/chat.mjs`. Add the variable `TEST_MODE` = `on` in Cloudflare to force a provider, and `GEMINI_FALLBACK` = `on` only after testing Gemini. Use made-up data only.
