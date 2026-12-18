const JSON_HEADERS = {
  "Content-Type": "application/json; charset=utf-8",
  "Cache-Control": "no-store"
};

const MAX_BODY_BYTES = 16_000;
const MAX_MESSAGES = 12;
const MAX_MESSAGE_CHARS = 3_000;
const MAX_OUTPUT_TOKENS = 900;

const TEACHING_MODES = {
  adaptive: "Adapt your teaching approach based on the student's question and demonstrated understanding. Start by checking prerequisites when useful. Prefer one manageable step at a time.",
  basics: "Teach from the foundations. Define key terms, check prerequisites, explain one idea at a time, and use a simple example before increasing complexity.",
  hints: "Use a Socratic approach. Give a useful hint or ask one guiding question before revealing a full solution. Do not withhold an explanation when the student asks clearly.",
  practice: "Create a short progressive practice sequence. Ask one question at a time, wait for the student's attempt, then explain and adapt the next question."
};

function allowedOrigins(env) {
  return String(env.ALLOWED_ORIGINS || "https://arnavl2209-netizen.github.io")
    .split(",").map(value => value.trim()).filter(Boolean);
}

function json(data, status, origin, allowed) {
  const headers = new Headers(JSON_HEADERS);
  if (origin && allowed.includes(origin)) {
    headers.set("Access-Control-Allow-Origin", origin);
    headers.set("Vary", "Origin");
    headers.set("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
    headers.set("Access-Control-Allow-Headers", "Content-Type");
    headers.set("Access-Control-Max-Age", "86400");
  }
  return new Response(JSON.stringify(data), { status, headers });
}

function collectResponse(response) {
  const message = response?.choices?.[0]?.message;
  if (!message) return { answer: "", sources: [] };

  let answer = "";
  if (typeof message.content === "string") {
    answer = message.content;
  } else if (Array.isArray(message.content)) {
    answer = message.content
      .filter(part => part && (part.type === "text" || typeof part.text === "string"))
      .map(part => part.text || "")
      .join("\n");
  }

  const sources = [];
  for (const annotation of (message.annotations || [])) {
    if (annotation?.type !== "url_citation") continue;
    const citation = annotation.url_citation || annotation;
    if (typeof citation.url === "string" && /^https?:\/\//i.test(citation.url)) {
      sources.push({
        title: String(citation.title || "Source").slice(0, 160),
        url: citation.url.slice(0, 1500)
      });
    }
  }

  const unique = [];
  const seen = new Set();
  for (const source of sources) {
    if (!seen.has(source.url)) {
      seen.add(source.url);
      unique.push(source);
    }
  }
  return { answer: answer.trim(), sources: unique.slice(0, 8) };
}

function validateMessages(messages) {
  if (!Array.isArray(messages) || messages.length < 1 || messages.length > MAX_MESSAGES) return false;
  return messages.every(message =>
    message &&
    (message.role === "user" || message.role === "assistant") &&
    typeof message.content === "string" &&
    message.content.trim().length > 0 &&
    message.content.length <= MAX_MESSAGE_CHARS
  );
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get("Origin") || "";
    const allowed = allowedOrigins(env);

    if (!origin || !allowed.includes(origin)) {
      return json({ error: "This origin is not allowed to use the Life OS AI service." }, 403, origin, allowed);
    }

    if (request.method === "OPTIONS") {
      return json({ ok: true }, 200, origin, allowed);
    }

    const url = new URL(request.url);
    if (request.method === "GET" && url.pathname === "/health") {
      return json({ status: "ok", service: "lifeos-ai" }, 200, origin, allowed);
    }

    if (request.method !== "POST" || url.pathname !== "/chat") {
      return json({ error: "Not found." }, 404, origin, allowed);
    }

    // Keep a modest app-wide request budget for the first public test.
    // Cloudflare's built-in counters are approximate and local to each Cloudflare location.
    try {
      if (!env.CHAT_RATE_LIMITER) throw new Error("Rate limiter binding is missing.");
      const { success } = await env.CHAT_RATE_LIMITER.limit({ key: "lifeos-ai-chat" });
      if (!success) {
        return json({ error: "Life OS AI is receiving too many requests. Please wait a minute and try again." }, 429, origin, allowed);
      }
    } catch {
      return json({ error: "The AI service is not fully configured yet. Please try again later." }, 503, origin, allowed);
    }

    const declaredLength = Number(request.headers.get("Content-Length") || 0);
    if (declaredLength > MAX_BODY_BYTES) {
      return json({ error: "The message is too large. Shorten it and try again." }, 413, origin, allowed);
    }

    let raw = "";
    try {
      raw = await request.text();
      if (new TextEncoder().encode(raw).byteLength > MAX_BODY_BYTES) {
        return json({ error: "The message is too large. Shorten it and try again." }, 413, origin, allowed);
      }
    } catch {
      return json({ error: "The request could not be read." }, 400, origin, allowed);
    }

    let body;
    try {
      body = JSON.parse(raw);
    } catch {
      return json({ error: "Invalid request format." }, 400, origin, allowed);
    }

    if (!validateMessages(body.messages)) {
      return json({ error: "Please send a conversation with up to 12 short messages." }, 400, origin, allowed);
    }

    const mode = TEACHING_MODES[body.mode] ? body.mode : "adaptive";
    const useSearch = body.web_search === true;

    if (!env.OPENROUTER_API_KEY) {
      return json({ error: "The AI service is not configured yet." }, 503, origin, allowed);
    }

    if (useSearch && env.ENABLE_PAID_WEB_SEARCH !== "true") {
      return json({
        error: "Live web search is switched off for the free test. It can add a separate search charge."
      }, 400, origin, allowed);
    }

    const instructions = [
      "You are Life OS AI, a careful, encouraging learning companion for school-age students.",
      "Your purpose is to help students understand concepts and improve their learning, not merely provide final answers.",
      "Use age-appropriate, respectful language. Never ask for a student's full name, address, phone number, school login, or other identifying information.",
      "Do not ask for sensitive personal information. Keep the conversation focused on learning and study skills.",
      "Be honest about uncertainty. Do not invent citations, sources, facts, or claims about the student's performance.",
      "When solving academic problems, explain the reasoning clearly and check assumptions. If information is missing, ask one focused question.",
      "When web search is enabled, use reliable educational or primary sources where possible and cite sources using the returned links. Distinguish sourced facts from your own explanation.",
      "Do not claim to have analysed Life OS tracking data unless that data is explicitly supplied in the current conversation.",
      "Teaching mode: " + TEACHING_MODES[mode]
    ].join("\n");

    const apiBody = {
      model: env.OPENROUTER_MODEL || "openrouter/free",
      messages: [
        { role: "system", content: instructions },
        ...body.messages.map(message => ({
          role: message.role,
          content: message.content.trim()
        }))
      ],
      max_tokens: MAX_OUTPUT_TOKENS,
      temperature: 0.4
    };

    // OpenRouter web search is a separate paid feature, so it is disabled by default.
    if (useSearch) apiBody.plugins = [{ id: "web" }];

    try {
      const upstream = await fetch("https://openrouter.ai/api/v1/chat/completions", {
        method: "POST",
        headers: {
          "Authorization": "Bearer " + env.OPENROUTER_API_KEY,
          "Content-Type": "application/json",
          "HTTP-Referer": "https://arnavl2209-netizen.github.io/life-os/",
          "X-Title": "Life OS"
        },
        body: JSON.stringify(apiBody),
        signal: AbortSignal.timeout(40_000)
      });

      if (!upstream.ok) {
        // Never forward upstream response bodies or credentials to the browser.
        return json({
          error: upstream.status === 429
            ? "The free AI service is busy or its usage limit has been reached. Please try again later."
            : "The AI service could not complete that request. Check the Worker configuration and try again."
        }, upstream.status === 429 ? 429 : 502, origin, allowed);
      }

      const result = await upstream.json();
      const output = collectResponse(result);
      if (!output.answer) {
        return json({ error: "The AI returned no answer. Please try a different question." }, 502, origin, allowed);
      }

      return json(output, 200, origin, allowed);
    } catch {
      return json({ error: "The AI service timed out or could not be reached. Please try again." }, 504, origin, allowed);
    }
  }
};
