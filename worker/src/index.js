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
  let answer = "";
  const sources = [];
  for (const item of (response.output || [])) {
    if (item.type !== "message" || !Array.isArray(item.content)) continue;
    for (const part of item.content) {
      if (part.type === "output_text" && typeof part.text === "string") {
        answer += part.text;
        for (const annotation of (part.annotations || [])) {
          if (annotation.type === "url_citation" && annotation.url) {
            sources.push({
              title: String(annotation.title || "Source").slice(0, 160),
              url: String(annotation.url).slice(0, 1500)
            });
          }
        }
      }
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

    if (!env.OPENAI_API_KEY) {
      return json({ error: "The AI service is not configured yet." }, 503, origin, allowed);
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
      model: env.OPENAI_MODEL || "gpt-6.3-astra",
      instructions,
      input: body.messages.map(message => ({
        role: message.role,
        content: message.content.trim()
      })),
      max_output_tokens: MAX_OUTPUT_TOKENS,
      store: false
    };

    if (useSearch) apiBody.tools = [{ type: "web_search" }];

    try {
      const upstream = await fetch("https://api.openai.com/v1/responses", {
        method: "POST",
        headers: {
          "Authorization": "Bearer " + env.OPENAI_API_KEY,
          "Content-Type": "application/json"
        },
        body: JSON.stringify(apiBody),
        signal: AbortSignal.timeout(40_000)
      });

      if (!upstream.ok) {
        // Keep upstream response bodies and credentials out of browser-facing errors.
        return json({
          error: upstream.status === 429
            ? "The AI service is busy or its usage limit has been reached. Please try again later."
            : "The AI service could not complete that request. Please try again."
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
