export async function onRequestPost(context) {
  const body = await context.request.json()
  const { userId, provider, token } = body || {}

  if (!userId || !provider || !token) {
    return json({ error: 'userId, provider, token이 필요해.' }, 400)
  }

  return json({
    ok: true,
    message: `${userId} 사용자의 ${provider} 계정 연결이 저장된 것으로 처리했어. 실제 서비스에서는 서버측 암호화 저장이 필요해.`,
  })
}

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json' },
  })
}
