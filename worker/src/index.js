// FERROUS "Ask the Foundry" proxy: browser -> this Worker -> Workers AI.
// No secrets live in the site; the AI binding is server-side only.
const ALLOWED_ORIGINS = [
  'https://danielquinteroraz-creator.github.io',
  'https://ferrous-foundry-store.netlify.app',
  'https://ferrous.crostudio.org',
  'http://localhost:8812'
];
const MAX_MESSAGES = 12;
const MAX_CHARS = 4000;
const MAX_SYSTEM_CHARS = 9000;

function cors(origin) {
  const allowed = ALLOWED_ORIGINS.includes(origin) ? origin : ALLOWED_ORIGINS[0];
  return {
    'Access-Control-Allow-Origin': allowed,
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Max-Age': '86400',
    Vary: 'Origin'
  };
}

function json(body, status, origin) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', ...cors(origin) }
  });
}

function clean(messages) {
  if (!Array.isArray(messages) || !messages.length) return null;
  const out = [];
  for (const m of messages.slice(-MAX_MESSAGES)) {
    if (!m || typeof m.content !== 'string' || !['system', 'user', 'assistant'].includes(m.role)) return null;
    const limit = m.role === 'system' ? MAX_SYSTEM_CHARS : MAX_CHARS;
    out.push({ role: m.role, content: m.content.slice(0, limit) });
  }
  // Only the first message may be a system prompt.
  if (out.slice(1).some(m => m.role === 'system')) return null;
  return out;
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get('Origin') || '';
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors(origin) });
    if (request.method !== 'POST') return json({ error: 'Method not allowed' }, 405, origin);
    if (!ALLOWED_ORIGINS.includes(origin)) return json({ error: 'Origin not allowed' }, 403, origin);

    let body;
    try { body = await request.json(); } catch { return json({ error: 'Invalid JSON' }, 400, origin); }
    const messages = clean(body?.messages);
    if (!messages) return json({ error: 'Invalid messages' }, 400, origin);

    try {
      const result = await env.AI.run(env.MODEL, { messages, max_tokens: 400 });
      const content = typeof result?.response === 'string' ? result.response.trim() : '';
      if (!content) return json({ error: 'Empty reply' }, 502, origin);
      // OpenAI-style shape so the site's client stays provider-neutral.
      return json({ choices: [{ message: { role: 'assistant', content } }] }, 200, origin);
    } catch {
      // Includes the free daily allowance running out; the site falls back to offline mode.
      return json({ error: 'AI unavailable' }, 503, origin);
    }
  }
};
