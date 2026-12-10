# PRD — 게임 컬렉션 프론트엔드 (w26w14-frontend)

## 1. 개요

| 항목 | 내용 |
|---|---|
| 목적 | 로그인한 사용자가 자신이 좋아하는 게임을 이미지와 함께 등록·조회·수정·삭제하는 웹 앱 |
| 백엔드 | Spring Boot + JPA (`w26w14-backend`), DB는 Supabase PostgreSQL, 인증은 Supabase Auth(JWT) |
| API 명세 | `api-1.json` (OpenAPI 3) |
| 기본 API 주소 | 개발: `http://localhost:8080` (환경변수 `VITE_API_BASE_URL`) |
| 프론트 주소 | 개발: `http://localhost:5173` (백엔드 CORS 허용 Origin과 같아야 함) |

### 1.1 기술 제약 (필수)

- **React Router** (v8, 이미 설치됨): 라우팅, 보호 라우트
- **Zustand**: 인증 상태(토큰, 로그인 여부) 전역 관리
- **TanStack Query**: 서버 상태(게임 목록/상세) 조회·캐싱·뮤테이션
- **Axios**: HTTP 클라이언트, 인터셉터로 토큰 첨부·재발급
- **Tailwind CSS** (v4, 이미 설치됨): 전체 스타일링
- **이미지 출력**: 게임 `image` URL을 목록 카드와 상세 화면에 표시
- 백엔드: Spring Boot JPA, Supabase Database (구축 완료)

추가 설치: `pnpm add zustand @tanstack/react-query axios`

---

## 2. 사용자 시나리오

1. 사용자는 이메일/비밀번호로 **회원가입**한다.
2. **로그인**하면 Access/Refresh Token을 받고 게임 목록 화면으로 이동한다.
3. **게임 목록**에서 자신이 등록한 게임을 이미지 카드 그리드로 본다 (최신 등록순).
4. **게임 등록** 폼에서 이름·장르·이미지 URL·설명을 입력해 추가한다.
5. 카드를 눌러 **상세**를 보고, **수정**하거나 **삭제**한다.
6. Access Token이 만료되면 자동으로 재발급되고, 재발급도 실패하면 로그인 화면으로 이동한다.
7. **로그아웃**하면 토큰을 지우고 로그인 화면으로 이동한다.

---

## 3. 화면 및 라우트

| 경로 | 화면 | 접근 | 주요 기능 |
|---|---|---|---|
| `/login` | 로그인 | 비로그인 전용 | 이메일/비밀번호 입력, 회원가입 링크 |
| `/signup` | 회원가입 | 비로그인 전용 | 이메일/비밀번호 입력, 완료 후 `/login`으로 이동 |
| `/` → `/games` | 게임 목록 | 로그인 필요 | 이미지 카드 그리드, 등록 버튼, 빈 목록 안내 |
| `/games/new` | 게임 등록 | 로그인 필요 | 등록 폼 + 이미지 미리보기 |
| `/games/:id` | 게임 상세 | 로그인 필요 | 큰 이미지, 정보, 수정/삭제 버튼 |
| `/games/:id/edit` | 게임 수정 | 로그인 필요 | 기존 값이 채워진 폼 + 이미지 미리보기 |
| `*` | 404 | 모두 | 목록으로 돌아가기 링크 |

- 공통 레이아웃: 상단 헤더(앱 이름, 로그인 상태에 따라 로그아웃 버튼)
- 보호 라우트: 로그인하지 않았으면 `/login`으로 리다이렉트, 로그인 상태로 `/login`·`/signup` 접근 시 `/games`로 리다이렉트

---

## 4. API 명세 요약 (api-1.json 기준)

### 4.1 인증 (`/api/v1/auth`, 토큰 불필요)

| 메서드 | 경로 | 요청 본문 | 응답 |
|---|---|---|---|
| POST | `/api/v1/auth/signup` | `AuthRequest` | 객체 (가입 결과) |
| POST | `/api/v1/auth/login` | `AuthRequest` | `SupabaseTokenResponse` |
| POST | `/api/v1/auth/refresh` | `{ refreshToken }` | `SupabaseTokenResponse` |
| POST | `/api/v1/auth/logout` | 없음 (헤더 `Authorization: Bearer <token>`) | 200 |

### 4.2 게임 (`/api/v1/games`, 모두 `Authorization: Bearer <access_token>` 필요)

| 메서드 | 경로 | 요청 본문 | 응답 |
|---|---|---|---|
| GET | `/api/v1/games` | — | `GameResponse[]` (내 게임, 최신순) |
| GET | `/api/v1/games/{id}` | — | `GameResponse` |
| POST | `/api/v1/games` | `CreateGameRequest` | `GameResponse` (**201 Created**) |
| PUT | `/api/v1/games/{id}` | `UpdateGameRequest` | `GameResponse` |
| DELETE | `/api/v1/games/{id}` | — | 204 No Content |

> 명세에는 POST 응답이 200으로 적혀 있지만 실제 백엔드는 201을 반환합니다. 2xx 전체를 성공으로 처리하세요.

### 4.3 TypeScript 타입

```ts
// app/types/api.ts
export interface AuthRequest { email: string; password: string }

export interface TokenResponse {
  access_token: string;
  refresh_token: string;
  expires_in: number;
  token_type: string;
}

export interface Game {
  id: string;            // uuid
  createdAt: string;     // ISO date-time
  userId: string;        // uuid
  name: string;
  genre: string;
  image: string;         // 이미지 URL
  description: string | null;
}

export interface GameInput {   // Create / Update 공통
  name: string;          // 필수
  genre: string;         // 필수
  image: string;         // 필수 (URL)
  description?: string | null;
}

export interface ErrorResponse {
  timestamp: string;
  status: number;
  error: string;
  message: string;
}
```

### 4.4 에러 응답

모든 에러는 `ErrorResponse` 형식이며, 화면에는 `message`를 그대로 표시합니다.

| 상태 | 의미 | 프론트 처리 |
|---|---|---|
| 400 | 검증 실패 (`name: 게임 이름은 필수입니다.` 등) | 폼 아래 에러 메시지 |
| 401 | 토큰 없음/만료, 로그인 실패 | 토큰 재발급 시도 → 실패 시 로그아웃 후 `/login` |
| 403 | 권한 없음 | 안내 메시지 |
| 404 | 게임 없음 | 404 안내 + 목록으로 이동 링크 |
| 422 | 이미 가입된 이메일 | 회원가입 폼 에러 |
| 500 | 서버 오류 | "잠시 후 다시 시도" 토스트/메시지 |

---

## 5. 기능 요구사항

### 5.1 인증 (Zustand + Axios)

- **F-A1 로그인**: 성공 시 `access_token`, `refresh_token`을 Zustand store에 저장하고 `persist` 미들웨어로 localStorage에 유지. `/games`로 이동.
- **F-A2 회원가입**: 성공 시 "가입 완료, 로그인해 주세요" 안내 후 `/login` 이동. (Supabase 이메일 인증이 켜져 있으면 메일 확인 안내 문구 표시)
- **F-A3 토큰 첨부**: Axios 요청 인터셉터가 store의 access token을 `Authorization: Bearer ...`로 붙인다.
- **F-A4 자동 재발급**: 응답 인터셉터가 401을 받으면 `/auth/refresh`를 **한 번만** 호출해 토큰을 갱신하고 원래 요청을 재시도한다. 동시에 여러 요청이 401이면 재발급 요청은 하나만 보내고 나머지는 대기한다. 재발급도 실패하면 store를 비우고 `/login`으로 이동.
- **F-A5 로그아웃**: `/auth/logout` 호출(실패해도 무시) → store 초기화 → `queryClient.clear()` → `/login` 이동.

```ts
// app/stores/authStore.ts (개요)
interface AuthState {
  accessToken: string | null;
  refreshToken: string | null;
  isLoggedIn: () => boolean;
  setTokens: (t: TokenResponse) => void;
  clear: () => void;
}
```

### 5.2 게임 (TanStack Query)

Query Key 규칙: `['games']` (목록), `['games', id]` (상세)

| ID | 기능 | 훅 | 성공 후 처리 |
|---|---|---|---|
| F-G1 | 목록 조회 | `useGames()` → `useQuery` | — |
| F-G2 | 상세 조회 | `useGame(id)` → `useQuery` | — |
| F-G3 | 등록 | `useCreateGame()` → `useMutation` | `['games']` 무효화, 상세 페이지로 이동 |
| F-G4 | 수정 | `useUpdateGame(id)` | `['games']`, `['games', id]` 무효화, 상세로 이동 |
| F-G5 | 삭제 | `useDeleteGame()` | 확인 대화상자 → 삭제 → `['games']` 무효화, 목록으로 이동 |

- 로딩 중에는 스켈레톤 카드, 에러 시 에러 메시지 + 다시 시도 버튼.
- 목록이 비어 있으면 "아직 등록한 게임이 없어요" + 등록 버튼.
- 뮤테이션 진행 중에는 제출 버튼 비활성화.

### 5.3 폼 검증 (클라이언트)

| 필드 | 규칙 |
|---|---|
| email | 필수, 이메일 형식 |
| password | 필수, 6자 이상 (Supabase 기본 정책) |
| name | 필수, 공백만 입력 불가 |
| genre | 필수 |
| image | 필수, `http://` 또는 `https://`로 시작하는 URL |
| description | 선택 (비우면 `null`로 전송), 여러 줄 입력 |

서버 400 응답의 `message`도 폼 상단에 표시합니다.

### 5.4 이미지 출력

- 목록 카드: 16:9 또는 4:3 비율 썸네일, `object-cover`, `loading="lazy"`.
- 상세: 큰 이미지 + 이름·장르 배지·설명·등록일(`createdAt`을 `YYYY.MM.DD`로 표시).
- 등록/수정 폼: 이미지 URL 입력 시 즉시 미리보기.
- 이미지 로딩 실패(`onError`) 시 회색 플레이스홀더와 "이미지를 불러올 수 없음" 표시.
- `alt`는 게임 이름.

---

## 6. UI 가이드 (Tailwind CSS)

- 반응형 카드 그리드: `grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4`, 최대 폭 `max-w-6xl mx-auto px-4`.
- 카드: 이미지 + 이름 + 장르 배지, hover 시 살짝 확대/그림자.
- 버튼: 주요(채움), 보조(테두리), 위험(빨강) 3종 공통 컴포넌트.
- 다크 모드: Tailwind `dark:` 변형 지원 (기존 템플릿 유지).
- 모바일 375px 폭에서 가로 스크롤이 생기지 않을 것.

---

## 7. 폴더 구조 (제안)

```
app/
  api/
    client.ts          # axios 인스턴스 + 인터셉터
    auth.ts            # login, signup, refresh, logout
    games.ts           # getGames, getGame, createGame, updateGame, deleteGame
  hooks/
    useGames.ts        # TanStack Query 훅
  stores/
    authStore.ts       # Zustand
  types/
    api.ts
  components/
    Header.tsx  GameCard.tsx  GameForm.tsx  GameImage.tsx  ProtectedRoute.tsx
  routes/
    login.tsx  signup.tsx  games.tsx  game-new.tsx  game-detail.tsx  game-edit.tsx  not-found.tsx
  routes.ts
  root.tsx             # QueryClientProvider 설정
```

환경변수 `.env`:
```
VITE_API_BASE_URL=http://localhost:8080
```

---

## 8. 비기능 요구사항

- TypeScript strict, `pnpm typecheck` 통과.
- 토큰은 콘솔이나 URL에 남기지 않는다.
- 백엔드 CORS: 프론트 Origin을 백엔드 `CORS_ORIGIN` 환경변수에 등록 (기본값 `http://localhost:5173`).
- SSR 사용 시 localStorage 접근은 클라이언트에서만 (`react-router.config.ts`에서 `ssr: false`로 SPA 모드 권장).

---

## 9. 완료 기준 (Acceptance Criteria)

- [ ] 회원가입 → 로그인 → 목록 화면 진입이 된다.
- [ ] 로그인하지 않고 `/games` 접근 시 `/login`으로 이동한다.
- [ ] 게임을 등록하면 목록 맨 앞에 이미지와 함께 나타난다.
- [ ] 설명 없이 등록해도 정상 동작한다 (`description: null`).
- [ ] 상세에서 수정·삭제가 되고 목록에 즉시 반영된다.
- [ ] 잘못된 이미지 URL은 플레이스홀더로 표시된다.
- [ ] Access Token 만료 후 요청 시 자동 재발급되어 요청이 성공한다.
- [ ] 로그아웃 후 뒤로 가기로 보호 페이지에 접근할 수 없다.
- [ ] 다른 사용자의 게임 ID로 접근하면 404 안내가 나온다.
- [ ] 모바일(375px)과 데스크톱에서 레이아웃이 깨지지 않는다.

---

## 10. 개발 순서

1. 패키지 설치, `.env`, `types/api.ts`, axios 클라이언트
2. Zustand 인증 store + 로그인/회원가입 화면 + 보호 라우트
3. 토큰 재발급 인터셉터, 로그아웃
4. TanStack Query 훅 + 게임 목록(이미지 카드)
5. 상세 / 등록 / 수정 / 삭제
6. 에러·로딩·빈 상태, 이미지 플레이스홀더, 반응형 마무리
