const users = {
  u1: {
    user: { id: 'u1', name: 'Jina Kim', email: 'jina@company.com', role: 'member' },
    connections: [
      { provider: 'openai', providerLabel: 'OpenAI', status: 'active', maskedToken: 'sk-...2af9' },
      { provider: 'anthropic', providerLabel: 'Anthropic', status: 'active', maskedToken: 'ant-...8fd1' },
    ],
    personalUsage: [
      { provider: 'openai', providerLabel: 'OpenAI', requests: 84, inputTokens: 124000, outputTokens: 54000, cost: 18.4 },
      { provider: 'anthropic', providerLabel: 'Anthropic', requests: 41, inputTokens: 76000, outputTokens: 31000, cost: 9.8 },
    ],
    personalSummary: { requests: 125, cost: 28.2, lastSynced: '2026-04-21 05:36 UTC' },
  },
  u2: {
    user: { id: 'u2', name: 'Min Park', email: 'min@company.com', role: 'member' },
    connections: [
      { provider: 'openai', providerLabel: 'OpenAI', status: 'active', maskedToken: 'sk-...7cc1' },
    ],
    personalUsage: [
      { provider: 'openai', providerLabel: 'OpenAI', requests: 59, inputTokens: 88000, outputTokens: 26000, cost: 11.6 },
    ],
    personalSummary: { requests: 59, cost: 11.6, lastSynced: '2026-04-21 05:32 UTC' },
  },
  u3: {
    user: { id: 'u3', name: 'Alex Admin', email: 'alex@company.com', role: 'admin' },
    connections: [
      { provider: 'openai', providerLabel: 'OpenAI', status: 'active', maskedToken: 'sk-...1dff' },
    ],
    personalUsage: [
      { provider: 'openai', providerLabel: 'OpenAI', requests: 12, inputTokens: 18000, outputTokens: 6000, cost: 2.6 },
    ],
    personalSummary: { requests: 12, cost: 2.6, lastSynced: '2026-04-21 05:39 UTC' },
  },
}

function adminSummary() {
  return Object.values(users).map((entry) => ({
    userId: entry.user.id,
    name: entry.user.name,
    email: entry.user.email,
    providerCount: entry.connections.length,
    requests: entry.personalSummary.requests,
    cost: entry.personalSummary.cost,
  }))
}

export async function onRequestGet(context) {
  const userId = new URL(context.request.url).searchParams.get('userId') || 'u1'
  const record = users[userId]

  if (!record) {
    return json({ error: '사용자를 찾을 수 없어.' }, 404)
  }

  return json({
    user: record.user,
    connections: record.connections,
    personalUsage: record.personalUsage,
    personalSummary: record.personalSummary,
    adminSummary: record.user.role === 'admin' ? adminSummary() : undefined,
  })
}

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json' },
  })
}
