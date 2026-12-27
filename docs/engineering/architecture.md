# 저장소 구조

프론트엔드 전용 모노레포에서 웹과 모바일 앱을 독립적으로 개발해요. 백엔드와 연동할 때는 확정된 API 계약을 사용해요.

## 앱과 문서를 배치해요

| 경로 | 역할 |
| --- | --- |
| `apps/web` | 웹 애플리케이션과 SSR 실행 환경 |
| `apps/web/ssr/` | 서버 렌더링, 하이드레이션, SSR 전용 HTTP 실행과 에셋 제공 |
| `apps/web/src/application/` | 공통 라우터, Provider, 캐시 생성과 오류 화면 등 애플리케이션 전역 구성 |
| `apps/web/eslint-rules` | 웹 전용 ESLint 규칙과 규칙 검증 |
| `apps/web/tests` | SSR 동작 검증 |
| `apps/mobile` | 앱 내비게이션, 화면, iOS·Android 설정 |
| `apps/mobile/eslint-rules` | 모바일 전용 ESLint 규칙과 규칙 검증 |
| `eslint-rules/` | 웹·앱 공통 AST 규칙 |
| `docs/engineering` | 저장소 구조, 공통 컨벤션, 코드 품질, 번들링, 접근성, 디버깅, Git 운영, 문서 작성 규칙 |
| `docs/web`, `docs/mobile` | 플랫폼별 구현과 검증 지침 |
| `packages/` | 두 앱에서 사용하는 코드나 제품 전용 토큰이 생겼을 때 추가하는 공간 |

## 화면과 기능을 조립해요

```text
apps/web/src/              apps/mobile/src/
├── application/           │
├── routes/                ├── app/
├── pages/                 ├── screens/
├── features/              ├── features/
├── layouts/               ├── layouts/
│                          ├── navigation/
└── shared/                └── shared/
```

| 경로 | 책임 |
| --- | --- |
| `application/` (웹) | 애플리케이션 전역 의존성 구성 |
| `routes/` (웹), `app/` (앱) | 라우트 정의, 파라미터 검증과 화면 연결 |
| `pages/`, `screens/` | 최종 화면 조립 및 해당 화면에서만 사용하는 코드 |
| `features/` | 여러 화면에서 재사용하는 서비스 기능 |
| `layouts/` | 여러 화면이 공유하는 공통 레이아웃. 단일 컴포넌트는 `layouts/CommonLayout.tsx`처럼 바로 두고 전용 보조 파일이 필요하면 레이아웃별 폴더를 만들어요. |
| `navigation/` (앱) | 화면 이동에 필요한 경로·파라미터 스키마와 href 생성 함수 |
| `shared/` | 화면이나 특정 도메인에 의존하지 않는 공통 코드 |

화면은 큰 영역과 세부 UI를 조립해 구성해요. 다음은 채팅 화면을 개발할 때 참고할 배치 예시예요.

```text
pages/chat/
├── ChatPage.tsx
├── sections/
│   ├── MessageListSection.tsx
│   └── MessageInputSection.tsx
├── components/
│   └── MessageItem.tsx
├── api/
│   ├── getMessages.ts
│   └── sendMessage.ts
├── hooks/
│   ├── useGetMessages.ts
│   └── useSendMessage.ts
└── schemas/
    └── messageSchema.ts
```

- Page·Screen은 Section을 조립해 화면을 구성해요. 큰 영역은 `sections`, 세부 UI는 `components`에 둬요.
- API·Hook·스키마·타입·스타일은 실제 사용처 가까이에 둬요. 다른 화면에서도 동일한 기능을 사용하면 [공통화와 결합도 기준](code-quality.md#4-변경이-퍼지는-범위를-줄여요)에 따라 `features`로 이동할지 결정해요.
- 파일 분리는 책임과 변경 이유를 기준으로 정해요. 각 폴더는 해당 역할의 코드가 필요해질 때 생성해요.

## 공통 코드와 의존 방향을 관리해요

```text
shared/
├── api/       # HTTP 클라이언트 등의 공통 통신 도구
├── ui/        # 공통 UI
├── hooks/     # 플랫폼 내부의 공통 Hook
├── utils/     # 도메인에 독립적인 유틸리티
├── config/    # 환경과 공통 설정
└── types/     # 공통 타입
```

| 참조하는 계층 | 허용하는 하위 계층 |
| --- | --- |
| `routes`, `app` | 화면, 레이아웃, 기능, 이동 계약, 공통 코드 |
| `pages`, `screens` | 레이아웃, 기능, 이동 계약, 공통 코드 |
| `layouts` | 기능, 이동 계약, 공통 코드 |
| `features` | 이동 계약, 공통 코드 |
| `navigation` | 공통 코드 |
| `shared` | 공통 코드 |

각 계층은 같은 화면·기능·레이아웃의 내부 코드와 표에서 허용하는 하위 계층을 참조해요. 레이아웃은 여러 화면에 표시하는 알림 같은 기능을 조립할 수 있어요. 앱의 이동 계약은 `navigation/`에 두고 화면·기능에서 함께 사용해요. 이동 계약에는 화면 구현을 import하지 않아요. 다른 화면에서 같은 코드가 필요하면 공통 계약과 변경 이유를 확인한 뒤 역할에 따라 `features`, `layouts`, `navigation`, `shared`로 이동해요. `shared`는 상위 기능·화면·라우트를 몰라도 동작해야 해요. `eslint.shared.mjs`의 공통 경계 규칙에서 정의되지 않은 코드 위치, 상대 경로·별칭·교차 앱 import를 검사해요.

웹의 `ssr/`은 SSR 진입점과 실행 환경을 관리해요. `src/application/`은 라우트 트리와 Provider를 연결하며 SSR에서도 사용해요. 화면·기능·공통 코드는 초기화 계층에 의존하지 않아요. SSR 진입점과 서버 전용 폴더의 경계를 검사하고 일반 초기화·SSR 보조 코드는 폴더 단위로 분류해 확장할 수 있게 해요. 전체 파일 배치와 의존 방향은 [웹 구조](../web/architecture.md)을 따라요.

- 앱에서 직접 만드는 공통 UI는 `shared/ui/`에 둬요. 외부 디자인 시스템의 원본 설치 소스는 `shared/ui/eli/`에 모아 포맷과 린트를 분리해요. 해당 파일도 컴파일 과정에서 타입을 확인해요.

## 앱별 경계를 유지해요

- 각 앱은 자기 의존성, lockfile, 실행·검증 명령을 관리해요. 웹의 `package.json`과 `pnpm-lock.yaml`은 `apps/web`에, 앱의 `package.json`과 `yarn.lock`은 `apps/mobile`에 둬요. 의존성 명령은 해당 앱 루트에서 실행해요.
- React, TypeScript, Axios, Zustand, TanStack Query, Zod와 공통 개발 도구는 양쪽에서 호환되는 버전을 우선 사용해요. Expo처럼 프레임워크가 요구하는 버전은 호환성 기준에 따라 정해요. 공통 의존성을 변경하면 두 앱의 manifest와 검사 결과를 함께 확인해요.
- 공유 패키지를 도입할 때는 pnpm과 Yarn Classic 양쪽의 설치·빌드 방식을 확인한 뒤 연동 구조를 정해요. 웹과 앱의 배포는 각 플랫폼의 절차로 진행해요.
- 다른 앱의 내부 코드가 필요해지면 두 앱이 함께 사용할 인터페이스를 정하고 `packages/`에 배치해요. 공유 후보는 플랫폼 API에 의존하지 않는 코드로 시작해요.
- 변경 범위에 따른 검증과 통합 절차는 [브랜치 지침](branch.md#검증하고-리뷰해요)을 따라요.
