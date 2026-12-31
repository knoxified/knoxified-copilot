// Chat with the copilot from your terminal:
//   COPILOT_SECRET=... node scripts/chat.mjs https://<worker-url> [cloudflare|gemini]
import readline from 'node:readline/promises';
import { signToken } from '../src/auth.js';

const [url, provider] = process.argv.slice(2);
const token = await signToken({ uid: 'test-user', name: 'Calista', business: 'Test Dental', exp: Date.now() / 1000 + 3600 }, process.env.COPILOT_SECRET);
const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
const messages = [];
for (;;) {
  messages.push({ role: 'user', content: await rl.question('you: ') });
  const res = await fetch(`${url}/chat`, { method: 'POST', headers: { Authorization: `Bearer ${token}` }, body: JSON.stringify({ messages, provider }) });
  const data = await res.json();
  console.log(data.text ? `${data.provider}: ${data.text}` : data);
  if (data.text) messages.push({ role: 'assistant', content: data.text });
  else messages.pop();
}
