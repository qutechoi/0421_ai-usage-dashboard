import { useEffect, useMemo, useState } from 'react'
import './App.css'

const mockUsers = [
  { id: 'u1', name: 'Jina Kim', email: 'jina@company.com', role: 'member' },
  { id: 'u2', name: 'Min Park', email: 'min@company.com', role: 'member' },
  { id: 'u3', name: 'Alex Admin', email: 'alex@company.com', role: 'admin' },
]

function App() {
  const [viewer, setViewer] = useState(mockUsers[0])
  const [dashboard, setDashboard] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [connectForm, setConnectForm] = useState({ provider: 'openai', token: '' })

  useEffect(() => {
    loadDashboard(viewer.id)
  }, [viewer.id])

  const teamTotal = useMemo(() => {
    if (!dashboard?.adminSummary) return null
    return dashboard.adminSummary.reduce((acc, item) => acc + item.cost, 0)
  }, [dashboard])

  async function loadDashboard(userId) {
    setLoading(true)
    setError('')
    try {
      const response = await fetch(`/api/dashboard?userId=${encodeURIComponent(userId)}`)
      const data = await response.json()
      if (!response.ok) throw new Error(data.error || '대시보드를 불러오지 못했어.')
      setDashboard(data)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  async function handleConnect(event) {
    event.preventDefault()
    setError('')
    try {
      const response = await fetch('/api/connect-provider', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: viewer.id,
          provider: connectForm.provider,
          token: connectForm.token,
        }),
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.error || '연결에 실패했어.')
      setConnectForm((current) => ({ ...current, token: '' }))
      await loadDashboard(viewer.id)
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <main className="page-shell">
      <section className="hero-card">
        <div>
          <span className="eyebrow">0421 AI Usage Dashboard</span>
          <h1>직원별 GPT / Claude 사용량 대시보드</h1>
          <p>
            직원은 자신의 계정을 직접 연결하고 본인 사용량만 확인할 수 있고, 관리자는 모든 직원의 연결 상태와 사용량을
            집계해서 볼 수 있는 내부 웹앱 MVP야.
          </p>
        </div>

        <div className="viewer-card">
          <span>현재 로그인 시뮬레이션</span>
          <select value={viewer.id} onChange={(event) => setViewer(mockUsers.find((item) => item.id === event.target.value) || mockUsers[0])}>
            {mockUsers.map((user) => (
              <option key={user.id} value={user.id}>
                {user.name} ({user.role})
              </option>
            ))}
          </select>
          <p>{viewer.email}</p>
        </div>
      </section>

      <section className="layout-grid">
        <aside className="panel side-panel">
          <div>
            <h2>계정 연결</h2>
            <p>직원이 각자 자신의 provider token을 연결하는 흐름이야.</p>
          </div>

          <form className="connect-form" onSubmit={handleConnect}>
            <label>
              <span>Provider</span>
              <select
                value={connectForm.provider}
                onChange={(event) => setConnectForm((current) => ({ ...current, provider: event.target.value }))}
              >
                <option value="openai">OpenAI</option>
                <option value="anthropic">Anthropic</option>
              </select>
            </label>

            <label>
              <span>API Token</span>
              <input
                type="password"
                value={connectForm.token}
                onChange={(event) => setConnectForm((current) => ({ ...current, token: event.target.value }))}
                placeholder="sk-... 또는 ant-..."
              />
            </label>

            <button type="submit" className="primary-button">
              계정 연결하기
            </button>
          </form>

          <div className="info-card">
            <h3>권한 원칙</h3>
            <ul>
              <li>직원은 본인 데이터만 조회</li>
              <li>관리자는 팀 전체 집계 확인</li>
              <li>외부 provider 계정은 직원이 직접 연결</li>
            </ul>
          </div>
        </aside>

        <section className="panel main-panel">
          {loading ? (
            <div className="loading-state">대시보드 불러오는 중...</div>
          ) : dashboard ? (
            <>
              <section className="card-grid">
                <MetricCard title="연결된 계정" value={String(dashboard.connections.length)} detail="OpenAI / Anthropic" />
                <MetricCard title="이번 달 요청 수" value={String(dashboard.personalSummary.requests)} detail="개인 사용량 기준" />
                <MetricCard title="이번 달 비용" value={`$${dashboard.personalSummary.cost.toFixed(2)}`} detail="개인 사용량 기준" />
                <MetricCard title="마지막 동기화" value={dashboard.personalSummary.lastSynced} detail="모의 데이터" />
              </section>

              <section className="section-block">
                <div className="section-head">
                  <h2>내 연결 상태</h2>
                  <span>{viewer.role === 'admin' ? 'admin' : 'member'}</span>
                </div>
                <div className="connection-list">
                  {dashboard.connections.map((connection) => (
                    <article key={connection.provider} className="connection-card">
                      <strong>{connection.providerLabel}</strong>
                      <span>{connection.status}</span>
                      <small>{connection.maskedToken}</small>
                    </article>
                  ))}
                </div>
              </section>

              <section className="section-block">
                <div className="section-head">
                  <h2>내 사용량</h2>
                  <span>personal only</span>
                </div>
                <div className="usage-table">
                  <div className="usage-row usage-head">
                    <span>Provider</span>
                    <span>Requests</span>
                    <span>Input Tokens</span>
                    <span>Output Tokens</span>
                    <span>Cost</span>
                  </div>
                  {dashboard.personalUsage.map((row) => (
                    <div key={row.provider} className="usage-row">
                      <span>{row.providerLabel}</span>
                      <span>{row.requests}</span>
                      <span>{row.inputTokens.toLocaleString()}</span>
                      <span>{row.outputTokens.toLocaleString()}</span>
                      <span>${row.cost.toFixed(2)}</span>
                    </div>
                  ))}
                </div>
              </section>

              {viewer.role === 'admin' && (
                <section className="section-block admin-block">
                  <div className="section-head">
                    <h2>관리자 대시보드</h2>
                    <span>team total ${teamTotal?.toFixed(2)}</span>
                  </div>
                  <div className="usage-table">
                    <div className="usage-row usage-head">
                      <span>직원</span>
                      <span>Email</span>
                      <span>Provider Count</span>
                      <span>Requests</span>
                      <span>Cost</span>
                    </div>
                    {dashboard.adminSummary.map((row) => (
                      <div key={row.userId} className="usage-row">
                        <span>{row.name}</span>
                        <span>{row.email}</span>
                        <span>{row.providerCount}</span>
                        <span>{row.requests}</span>
                        <span>${row.cost.toFixed(2)}</span>
                      </div>
                    ))}
                  </div>
                </section>
              )}
            </>
          ) : null}

          {error && <div className="error-banner">{error}</div>}
        </section>
      </section>
    </main>
  )
}

function MetricCard({ title, value, detail }) {
  return (
    <article className="metric-card">
      <span>{title}</span>
      <strong>{value}</strong>
      <p>{detail}</p>
    </article>
  )
}

export default App
