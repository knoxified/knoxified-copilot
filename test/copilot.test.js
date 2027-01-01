import test from 'node:test';
import assert from 'node:assert/strict';
import worker from '../src/index.js';

const env = (run) => ({ CF_MODEL: 'm', AI: { run } });
const ask = (e, extra = { userId: 'u' }) => worker.fetch(new Request('https://x/chat', { method: 'POST', body: JSON.stringify({ ...extra, messages: [{ role: 'user', content: 'hi' }] }) }), e);

test('an on/off request comes back as a proposal', async () => {
  const data = await (await ask(env(async () => ({ response: 'Tap to approve. [[off:ReminderBot]]' })))).json();
  assert.deepEqual(data.action, { name: 'ReminderBot', turnOn: false });
  assert.equal(data.text, 'Tap to approve.');
});
test('no user, no answer', async () => assert.equal((await ask(env(async () => ({})), {})).status, 400));
test('untested fallback stays off', async () => assert.equal((await ask({ ...env(async () => { throw new Error('down'); }), GEMINI_API_KEY: 'k' })).status, 502));
test('a move request comes back as a proposal', async () => {
  const data = await (await ask(env(async () => ({ response: 'Tap to confirm. [[move:abc|2027-01-02T15:00:00+01:00]]' })))).json();
  assert.deepEqual(data.move, { leadId: 'abc', newStart: '2027-01-02T15:00:00+01:00' });
});
