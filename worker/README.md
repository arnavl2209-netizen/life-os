# Life OS AI API

This Worker is the private server-side gateway between the Life OS GitHub Pages frontend and the OpenAI Responses API.

## What it does

- Keeps the OpenAI API key in a Cloudflare Worker secret.
- Allows requests only from the configured Life OS origin.
- Validates the message list and payload size.
- Supports adaptive, basics, hints and practice teaching modes.
- Optionally enables the Responses API `web_search` tool.
- Returns answer text and verified URL citation annotations when present.
- Uses a stateless request flow and sets `store: false` on the Responses API call.
- Does not write student messages to Worker logs.

## Before deployment

1. Have a parent or guardian review account setup and API billing. API usage is billed separately from a ChatGPT subscription.
2. Create a Cloudflare Worker project and install Wrangler in this directory.
3. Review the current API model available to your OpenAI API project. Set `OPENAI_MODEL` in `wrangler.jsonc` to an available model that supports the Responses API and web search.
4. Add the secret locally with `npx wrangler secret put OPENAI_API_KEY`. Never put the key in GitHub, frontend JavaScript, or `wrangler.jsonc`.
5. Configure Cloudflare platform-level rate limiting and a usage alert/budget before exposing the endpoint publicly. CORS is not authentication and does not prevent non-browser clients from calling an endpoint.
6. Deploy with `npx wrangler deploy`.
7. Copy the deployed Worker URL into `AI-Assistant/config.js` as `window.LIFEOS_AI_API_URL = "https://YOUR-WORKER-URL";`.
8. Keep `ALLOWED_ORIGINS` restricted to the exact production site origin. Add a local development origin only while testing, then remove it before launch.

## Local preview

Run `npx wrangler dev` after setting `OPENAI_API_KEY` as a local secret. Keep `.dev.vars` out of Git (the standard Wrangler ignore pattern should be retained).

## API

- `GET /health` returns a minimal service status.
- `POST /chat` accepts JSON:
  - `messages`: 1–12 messages, each with `role` (`user` or `assistant`) and `content` (maximum 3,000 characters).
  - `mode`: `adaptive`, `basics`, `hints`, or `practice`.
  - `web_search`: boolean.

The frontend currently keeps the chat in memory only. It does not send existing Life OS tracker data automatically.

## Production hardening still required

This is an MVP foundation, not a public-production launch. Configure Cloudflare rate limiting, usage alerts, abuse monitoring and a support contact before public rollout. Consider adding authentication and stronger per-user quotas before allowing broad public access.
