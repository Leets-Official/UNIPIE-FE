# Unipie 작업 지침

Unipie는 대학생이 팀 프로젝트를 진행할 때 소통, 진행 상황 확인, 자료 공유를 한 공간에서 할 수 있도록 돕는 협업 서비스예요.

확정된 핵심 기능은 채팅, 팀원별 진행 현황, 알림, 드라이브예요. 세부 기능 명세, 화면 흐름, 서비스 정책, API 계약은 기획이 확정된 뒤 반영해요.

이 저장소는 프론트엔드 전용 모노레포예요. 웹은 Vite SSR, 모바일 앱은 Expo를 기반으로 동시에 개발하며, 상세 개발 지침은 `docs/`에서 관리해요.

## 먼저 지켜요

- 작업을 시작할 때 대상 플랫폼과 변경 범위를 확인해요. 공통 동작이나 디자인 기준을 바꾸면 웹과 앱에 미치는 영향을 함께 확인해요.
- UI 구현이나 코드 작성 전 [이슈 작업 절차](docs/engineering/branch.md#이슈를-만들고-완료해요)에 따라 GitHub 이슈를 만들거나 기존 이슈를 확인해요.
- 웹과 앱은 각자의 패키지 매니저와 lockfile을 사용해요. 의존성을 설치하거나 검증할 때는 대상 앱의 지침을 확인해요.
- UI를 구현할 때는 확정된 기획·디자인 시안과 대상 플랫폼 지침을 확인해요.
- 웹과 앱의 공통 디자인 시스템은 npm의 `eli-design`으로 정해요. 플랫폼별 공개 지원 상태는 해당 플랫폼 지침에서 확인하고, 외부 패키지는 실제로 사용하는 버전의 공개 API와 사용법을 따라요.
- 규칙은 담당 문서 한 곳에 두고 다른 문서에서 링크해요. 구조나 사용법이 바뀌면 관련 지침을 같은 변경에 반영해요.
- 기존 작업을 보존하고 변경 범위에 맞는 검증을 실행해요. 검증 결과와 아직 확인할 항목을 구분해 기록해요.

## 작업에 맞는 지침을 읽어요

코드나 문서를 변경하기 전에 해당하는 행의 문서를 읽어요. 여러 범위에 걸치는 작업은 관련 지침을 모두 확인해요.

| 작업 | 읽을 문서 |
| --- | --- |
| 초기 계획과 진행 순서 | [초기 계획](docs/initial-plan.md) |
| 구조·설정·공유 코드 변경 | [저장소 구조](docs/engineering/architecture.md), [공통 컨벤션](docs/engineering/conventions.md) |
| 코드 작성·리팩터링·리뷰 | [코드 품질](docs/engineering/code-quality.md), [공통 컨벤션](docs/engineering/conventions.md) |
| 빌드·번들링·의존성 변경 | [번들링](docs/engineering/bundling.md), [저장소 구조](docs/engineering/architecture.md) |
| UI 구현·접근성 검증 | [접근성](docs/engineering/accessibility.md), [웹 UI](docs/web/ui.md)·[앱](docs/mobile/guidelines.md) 중 대상 플랫폼 지침 |
| 오류 재현·디버깅·성능 문제 | [디버깅](docs/engineering/debugging.md), [웹 검증](docs/web/verification.md)·[앱](docs/mobile/guidelines.md) 중 대상 플랫폼 지침 |
| 웹 개발 환경·폴더 구조 | [웹 지침](docs/web/guidelines.md), [웹 구조](docs/web/architecture.md), [저장소 구조](docs/engineering/architecture.md), [공통 컨벤션](docs/engineering/conventions.md) |
| 웹 페이지 추가·레이아웃·라우팅 | [웹 라우팅](docs/web/routing.md), [웹 UI](docs/web/ui.md), [웹 검증](docs/web/verification.md) |
| 웹 SSR·하이드레이션·빌드 설정 | [웹 SSR](docs/web/ssr.md), [웹 구조](docs/web/architecture.md), [번들링](docs/engineering/bundling.md), [웹 검증](docs/web/verification.md) |
| 웹 실행·검증 | [웹 검증](docs/web/verification.md) |
| 앱 코드·내비게이션·설정·검증 | [앱 지침](docs/mobile/guidelines.md), [저장소 구조](docs/engineering/architecture.md), [공통 컨벤션](docs/engineering/conventions.md) |
| 한국어 지침·기술 문서 작성 | [문서 작성 규칙](docs/engineering/writing.md) |
| 이슈·브랜치·커밋·PR | [이슈부터 병합까지](docs/engineering/branch.md) |

## 지침을 관리해요

반복해서 적용할 공통 규칙과 문서 링크를 여기에서 관리해요. 구현 절차와 플랫폼별 예외는 작업별 상세 지침에 적어요. 현재 적용하는 규칙, 초기화 단계에서 적용할 계획, 미정인 항목을 구분해요.
