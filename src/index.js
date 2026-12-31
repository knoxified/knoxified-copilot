import { verifyToken } from './auth.js';
import { complete } from './llm.js';
import { systemPrompt, recentTurns } from './prompt.js';

const json = (data, status = 200) => Response.json(data, { status });

export default {
  async fetch(request, env) {
    const { pathname } = new URL(request.url);
    if (pathname === '/health') return json({ ok: true });
    if (pathname !== '/chat' || request.method !== 'POST') return json({ error: 'Not found' }, 404);

    const user = await verifyToken(request.headers.get('Authorization')?.replace(/^Bearer /, ''), env.COPILOT_SECRET);
    if (!user) return json({ error: 'Not signed in' }, 401);

    const body = await request.json().catch(() => null);
    const turns = recentTurns(body?.messages);
    if (turns.at(-1)?.role !== 'user') return json({ error: 'Send a user message' }, 400);

    const reply = await complete(env, [{ role: 'system', content: systemPrompt(user) }, ...turns], body.provider);
    return reply ? json(reply) : json({ error: 'No model could answer. Try again.' }, 502);
  },
};
