# Life OS AI API

This Cloudflare Worker is the server-side gateway between the Life OS GitHub Pages frontend and OpenRouter.

## Current MVP behaviour

- Uses OpenRouter's OpenAI-compatible Chat Completions endpoint.
- Defaults to `openrouter/free`, which routes requests to an available free model.
- Keeps the OpenRouter key in a Cloudflare Worker secret.
- Allows browser requests only from the configured Life OS origin.
- Validates message count, message size and request-body size.
- Applies an approximate app-wide cap of 10 chat requests per minute per Cloudflare location through a Worker rate-limit binding.
- Supports adaptive, basics, hints and practice teaching modes.
- Returns answer text and URL citations when the upstream response supplies them.
- Keeps conversation history in the browser page's memory only; the Worker does not persist chat history or write messages to its own logs.
- Does not send Life OS tracker, journal, habit or expense data automatically.

The selected upstream model/provider and OpenRouter have their own data-handling policies. Do not send identifying, sensitive or confidential information.

## Before deployment

1. Ask a parent or guardian to review account setup, provider terms and any billing settings.
2. Revoke any API key that has been shared in a chat or repository. Create a new OpenRouter key with a low usage limit.
3. Install Node.js, then from this directory run `npx wrangler login` to connect your Cloudflare account.
4. Add the new key interactively: `npx wrangler secret put OPENROUTER_API_KEY`. Paste it only into the hidden terminal prompt. Never put it in GitHub, frontend JavaScript, or `wrangler.jsonc`.
5. The Wrangler config includes a built-in approximate limit of 10 chat requests per minute per Cloudflare location. This is not strict global enforcement and is not authentication; a non-browser caller can forge an Origin header. Keep usage monitoring enabled and do not treat this MVP as production-ready until stronger abuse controls are in place.
6. Deploy with `npx wrangler deploy`.
7. Copy the deployed Worker URL into `AI-Assistant/config.js` as `window.LIFEOS_AI_API_URL = "https://YOUR-WORKER-URL";`.
8. Keep `ALLOWED_ORIGINS` restricted to the exact production site origin.

## Free model limits and optional web search

OpenRouter's `openrouter/free` route uses free model variants when available. Free usage is rate-limited and model availability can change. The Worker can return a rate-limit response when the provider or free tier is busy.

Live web search is disabled by default because OpenRouter's web plugin can add a separate charge, even when the language model itself is free. The UI keeps the switch disabled for this first-response MVP. Do not enable `ENABLE_PAID_WEB_SEARCH` unless its separate pricing has been reviewed with a parent or guardian.

## API

- `GET /health` returns a minimal service status.
- `POST /chat` accepts JSON:
  - `messages`: 1–12 messages, each with `role` (`user` or `assistant`) and `content` (maximum 3,000 characters).
  - `mode`: `adaptive`, `basics`, `hints` or `practice`.
  - `web_search`: boolean; disabled unless `ENABLE_PAID_WEB_SEARCH=true`.

## Local preview

Run `npx wrangler dev` after setting `OPENROUTER_API_KEY` as a local secret. Keep `.dev.vars` out of Git.

## Production hardening still required

This is an MVP foundation, not a public-production launch. The built-in rate limit is approximate and separately enforced in each Cloudflare location. Add strict quotas, usage alerts, abuse monitoring and appropriate authentication before allowing broader public access.
