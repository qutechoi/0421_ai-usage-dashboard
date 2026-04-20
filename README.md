# 0421_ai-usage-dashboard

직원이 각자 자신의 OpenAI / Anthropic 계정을 직접 연결하고, 본인 사용량을 조회할 수 있으며, 관리자는 전체 직원 사용량을 집계해서 볼 수 있는 웹앱 MVP입니다.

## Concept

- 직원: 본인 로그인 + 본인 provider 계정 연결 + 본인 사용량 조회
- 관리자: 모든 직원의 연결 상태와 사용량 집계 조회
- 초기 MVP는 mock API 기반으로 흐름과 UI를 먼저 검증합니다.

## Features

- 역할 전환 가능한 로그인 시뮬레이션 UI
- OpenAI / Anthropic 연결 폼
- 개인 사용량 대시보드
- 관리자 집계 대시보드
- Cloudflare Pages Functions 기반 mock backend

## Stack

- React
- Vite
- Cloudflare Pages Functions

## Local Development

```bash
npm install
npm run dev
```

## API

### `GET /api/dashboard?userId=u1`
사용자별 개인 대시보드와 관리자 요약 데이터를 반환합니다.

### `POST /api/connect-provider`
provider 연결 저장 흐름을 모의 처리합니다.

Request example:

```json
{
  "userId": "u1",
  "provider": "openai",
  "token": "sk-..."
}
```

## Production Ideas

실서비스로 확장할 때 권장:
- Google Workspace 또는 SSO 로그인
- provider token 서버측 암호화 저장
- OpenAI / Anthropic usage API 연동
- cron 기반 usage sync
- role-based access control 강화
- audit log 및 privacy notice 추가
