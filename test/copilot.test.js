import test from 'node:test';
import assert from 'node:assert/strict';
import worker from '../src/index.js';
import { signToken } from '../src/auth.js';

const env = { COPILOT_SECRET: 's', CF_MODEL: 'm', GEMINI_FALLBACK: 'off', AI: { run: async () => ({ response: 'Hello' }) } };
const ask = async (token, e = env) => worker.fetch(new Request('https://x/chat', {
  method: 'POST', headers: { Authorization: `Bearer ${token}` }, body: JSON.stringify({ messages: [{ role: 'user', content: 'hi' }] }),
}), e);
const token = (exp, secret = 's') => signToken({ uid: 'u', exp: Date.now() / 1000 + exp }, secret);

test('signed token gets a reply', async () => {
  assert.deepEqual(await (await ask(await token(60))).json(), { text: 'Hello', provider: 'cloudflare' });
});
test('forged, expired or missing tokens are refused', async () => {
  for (const t of [await token(60, 'wrong'), await token(-1), 'u']) assert.equal((await ask(t)).status, 401);
});
test('untested fallback stays off', async () => {
  const down = { ...env, GEMINI_API_KEY: 'k', AI: { run: async () => { throw new Error('down'); } } };
  assert.equal((await ask(await token(60), down)).status, 502);
});
