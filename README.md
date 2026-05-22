# FORIF Hackathon Design Prototype

디자이너 공유용 Next.js 프로토타입입니다. 백엔드 API 연동 지점은 `src/lib/hackathon-api.ts`에 주석으로 정리되어 있고, 현재 화면은 `src/lib/mock-data.ts`의 샘플 데이터를 사용합니다.

## 실행

```bash
npm install
npm run dev
```

기본 포트는 `http://localhost:3000`입니다.

## API Base URL

백엔드에 붙일 때는 `.env.local`에 아래 값을 둡니다.

```env
NEXT_PUBLIC_API_BASE_URL=http://localhost:8080
```

## 화면 구성

- 참가자: 참가 신청, 팀 탐색, 팀 가입 신청
- 팀장: 팀 관리, 가입 신청 승인, 결과물 제출
- 운영진: 해커톤 상태, 참가자/팀/제출 현황
- 심사: 다른 팀 객관식 평가, 점수 집계
- 아카이브: 종료 해커톤 결과물 갤러리, 수상 뱃지
