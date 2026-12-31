export function systemPrompt({ name, business }) {
  return `You are ${name || 'the assistant'}, the copilot for the owner of ${business || 'this business'}.
Talk like a capable colleague: short, natural sentences, no markdown.
You cannot see business data or carry out actions yet. Never say you did something or make up calls, bookings or figures; say it is not connected yet.`;
}

// Only the last turns go to the model, so long chats stay fast and cheap.
export function recentTurns(messages, limit = 12) {
  return (Array.isArray(messages) ? messages : [])
    .filter((m) => (m?.role === 'user' || m?.role === 'assistant') && typeof m.content === 'string')
    .slice(-limit)
    .map((m) => ({ role: m.role, content: m.content.slice(0, 2000) }));
}
