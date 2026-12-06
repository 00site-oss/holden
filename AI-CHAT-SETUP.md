# Holden AI chat: setup (5 minutes)

The chat window talks to a small server function (`/api/chat`) that calls Claude. The API key lives only on the server, never in the page.

1. Create an API key at https://console.anthropic.com (Settings > API keys).
2. Vercel: Project > Settings > Environment Variables > add `ANTHROPIC_API_KEY` = your key (Production). Then redeploy.
   Netlify: Site settings > Environment variables > same name. Then redeploy.
3. Optional variables: `ANTHROPIC_MODEL` (default `claude-haiku-5-5`, fast and low cost) and `ALLOWED_ORIGINS` (extra domains, comma separated).
4. Test: open the site, click Let's Chat, text a question like "my furnace stopped working".

If the function is missing or the key is wrong, the chat falls back to the older guided answers, so customers never see an error.

Files: `api/chat.js` (Vercel), `netlify/functions/chat.js` (Netlify), `api/_core.js` (shared: rules, prices, limits).
Prices in `api/_core.js` (the KB text) must be updated when you change `js/data.js`.
Limits built in: 20 messages per minute per visitor, 16 messages of history, short answers (350 tokens).
Set a monthly spend limit in the Anthropic console.
