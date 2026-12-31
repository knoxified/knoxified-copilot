// No public address: only the dashboard reaches this, over a service binding,
// after it has checked the login and gathered that user's own data.
import { complete } from './llm.js';
import { systemPrompt, recentTurns, parseReply } from './prompt.js';

export default {
  async fetch(request, env) {
    if (request.method !== 'POST' || new URL(request.url).pathname !== '/chat') return new Response('Not found', { status: 404 });
    const body = await request.json().catch(() => null);
    const turns = recentTurns(body?.messages);
    if (!body?.userId || turns.at(-1)?.role !== 'user') return Response.json({ error: 'Bad request' }, { status: 400 });
    const reply = await complete(env, [{ role: 'system', content: systemPrompt(body) }, ...turns], body.provider);
    if (!reply) return Response.json({ error: 'No model could answer' }, { status: 502 });
    return Response.json({ ...parseReply(reply.text), provider: reply.provider });
  },
};
