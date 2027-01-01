# Unipie 프론트엔드 초기 계획

웹과 앱을 동시에 개발하는 프론트엔드 모노레포의 초기 계획이에요. 서비스 소개와 확정된 핵심 기능은 [AGENTS.md](../AGENTS.md)에서 확인해요. 개발 기반을 초기화하고 공통 규칙을 적용해요.

## 저장소 구성

```text
unipie/
├── AGENTS.md
├── .node-version
├── eslint.shared.mjs
├── eslint-rules/
├── .github/
│   ├── ISSUE_TEMPLATE/
│   │   ├── ui.yml
│   │   ├── code.yml
│   │   └── bug.yml
│   ├── pull_request_template.md
│   └── workflows/
│       └── frontend-checks.yml
├── docs/
│   ├── initial-plan.md
│   ├── engineering/
│   │   ├── architecture.md
│   │   ├── conventions.md
│   │   ├── code-quality.md
│   │   ├── bundling.md
│   │   ├── accessibility.md
│   │   ├── debugging.md
│   │   ├── branch.md
│   │   └── writing.md
│   ├── web/
│   │   ├── guidelines.md
│   │   ├── architecture.md
│   │   ├── routing.md
│   │   ├── ui.md
│   │   ├── ssr.md
│   │   └── verification.md
│   └── mobile/
│       └── guidelines.md
└── apps/
    ├── web/
    └── mobile/
```

루트 [AGENTS.md](../AGENTS.md)는 모든 에이전트가 작업을 시작할 때 읽는 공통 지침이에요. 공통 개발 규칙과 플랫폼별 상세 규칙은 `docs/`에 두고, 앱의 코드와 설정은 `apps/`에 둬요.

## 진행 순서

1. 문서 구조와 공통 작업 기준을 잡아요. [저장소 구조](engineering/architecture.md), [브랜치 전략](engineering/branch.md), [공통 컨벤션](engineering/conventions.md)을 기준으로 초기화 작업을 준비해요.
2. [웹](web/guidelines.md)은 pnpm, [앱](mobile/guidelines.md)은 Yarn Classic을 사용해 각자 초기화해요. 앱마다 의존성·lockfile·실행·검증 명령을 관리해요. 공유 코드가 생기면 두 앱의 사용 사례를 확인하고 공통 패키지를 추가해요.
3. 각 앱에서 공통 타입·포맷·린트 설정과 타입 안전 라우팅을 연결하고, 최소 확인 화면을 개발해요. 구체적인 개발 명령은 대상 플랫폼 지침에 있어요.
4. 의존성 고정 설치와 기본 검사, 웹의 SSR 클라이언트·서버 빌드와 실행, 앱 iOS·Android 번들 및 실행 환경을 확인해요.
5. 초기 세팅을 `main`에 반영한 뒤 [브랜치 통합 전략](engineering/branch.md#통합과-병합-전략)에 따라 `develop`을 만들고 팀 개발을 시작해요.

## 개발 시작

Node.js는 루트 `.node-version`에 맞추고 앱별 `packageManager`에 지정된 도구 버전을 사용해요. 개발을 시작하기 전에 다음 버전을 확인해요.

| 확인 명령 | 기준 버전 |
| --- | --- |
| `node --version` | `v24.21.0` |
| `pnpm --version` | `12.8.1` |
| `yarn --version` | `1.22.22` (Yarn Classic) |

버전이 다르거나 설치 도구가 없으면 사용하는 버전 관리 도구에서 지정 버전을 설치해요. Node.js 버전을 먼저 맞추고, npm으로 패키지 매니저를 설치하는 환경에서는 담당 앱의 도구를 다음 명령으로 설치할 수 있어요.

```sh
npm install --global pnpm@12.8.1
npm install --global yarn@1.22.22
```

Corepack을 사용하는 환경에서는 `corepack enable` 후 각 앱 폴더에서 버전을 확인해요. 홈 디렉터리의 Yarn 설정이 Classic 실행을 다른 버전으로 전달하는 경우 macOS·Linux에서는 `YARN_IGNORE_PATH=1 yarn --version`으로 실제 버전을 확인하고 모바일 명령에도 같은 환경 변수를 적용해요.

Codex와 Claude Code는 루트 `AGENTS.md`를 공통 진입점으로 사용해요. Claude Code는 2.1.277 이상에서 지원하며 2.1.281 이상을 권장해요. 세션을 시작한 뒤 `/memory`에서 프로젝트의 `AGENTS.md`가 로드됐는지 확인해요. [Claude Code 프로젝트 지침 설정](https://code.claude.com/docs/en/memory#agentsmd)

Volta를 사용하며 시스템에 여러 Node.js와 Yarn 버전이 설치되어 있다면 모바일 폴더에서 `YARN_IGNORE_PATH=1 volta run --node 24.21.0 --yarn 1.22.22 yarn run check`로 프로젝트 버전을 명시해 실행할 수 있어요.

| 플랫폼 | 대상 폴더 | 설치 | 실행 | 검증 |
| --- | --- | --- | --- | --- |
| 웹 | `apps/web` | `pnpm install --frozen-lockfile` | `pnpm dev` (SSR) | `pnpm check` |
| 앱 | `apps/mobile` | `yarn install --frozen-lockfile` | `yarn dev` | `yarn run check` |

최소 확인 화면의 `실행 확인` 버튼은 라우팅과 입력값 검증, UI 연결을 확인하는 용도예요. 화면에서 백엔드 API를 호출할 때는 확정된 계약과 환경 변수를 사용해요.

확인 화면까지 개발을 시작할 때는 별도의 서버 주소가 필요하지 않아요. 실제 API를 연결하는 환경에서는 각 앱의 `.env.example`을 `.env`로 복사하고 합의된 값을 입력해요. 웹에 설치된 ELI Design 원본 파일과 설치 정보는 저장소에 포함돼요.

## 문서 목차

| 범위 | 문서 |
| --- | --- |
| 공통 개발 | [저장소 구조](engineering/architecture.md), [공통 컨벤션](engineering/conventions.md), [코드 품질](engineering/code-quality.md), [이슈와 PR](engineering/branch.md), [문서 작성 규칙](engineering/writing.md) |
| 빌드·품질 검증 | [번들링](engineering/bundling.md), [접근성](engineering/accessibility.md), [디버깅](engineering/debugging.md) |
| 플랫폼 | [웹](web/guidelines.md), [앱](mobile/guidelines.md) |

개별 앱의 라우팅, 빌드, SSR 구조와 검증 절차는 플랫폼별 지침을 따라요. PR 자동 검증과 리뷰 기준은 [브랜치와 PR 지침](engineering/branch.md)을 따라요. 배포 환경과 제품 기능 명세는 후속 단계에서 확정해요.
