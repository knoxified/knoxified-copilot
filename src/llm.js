const GEMINI_URL = 'https://generativelanguage.googleapis.com/v1beta/openai/chat/completions';

async function cloudflare(env, messages) {
  const out = await env.AI.run(env.CF_MODEL, { messages, max_tokens: 800, temperature: 0.4 });
  const items = Array.isArray(out?.output) ? out.output : [];
  return out?.response || out?.choices?.[0]?.message?.content
    || items.filter((i) => i.type === 'message').flatMap((i) => i.content || []).map((c) => c.text || '').join(' ');
}

async function gemini(env, messages) {
  if (!env.GEMINI_API_KEY) throw new Error('GEMINI_API_KEY is not set');
  const res = await fetch(GEMINI_URL, {
    method: 'POST',
    headers: { Authorization: `Bearer ${env.GEMINI_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ model: env.GEMINI_MODEL, messages, max_tokens: 800 }),
    signal: AbortSignal.timeout(15000),
  });
  if (!res.ok) throw new Error(`Gemini ${res.status}: ${(await res.text()).slice(0, 200)}`);
  return (await res.json()).choices?.[0]?.message?.content;
}

const providers = { cloudflare, gemini };

export async function complete(env, messages, forced) {
  const order = env.TEST_MODE === 'on' && providers[forced] ? [forced]
    : env.GEMINI_FALLBACK === 'on' ? ['cloudflare', 'gemini'] : ['cloudflare'];
  for (const name of order) {
    try {
      const text = String((await providers[name](env, messages)) || '').trim();
      if (text) return { text, provider: name };
      console.error(`[llm] ${name}: empty reply`);
    } catch (err) {
      console.error(`[llm] ${name}: ${err.message}`);
    }
  }
  return null;
}
