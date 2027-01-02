# 모바일 앱 지침

앱 구현은 `apps/mobile`에 둬요.

## 기술 스택

| 영역 | 사용 기술 |
| --- | --- |
| 프레임워크 | React Native, Expo |
| 패키지 매니저 | Yarn Classic |
| UI·스타일 | ELI Design (네이티브 공개 지원 대기) |
| 내비게이션 | Expo Router, Typed Routes |
| HTTP 통신 | Axios |
| 클라이언트 상태 | Zustand |
| 서버 상태 | TanStack Query |
| 데이터 검증 | Zod |

의존성 설치는 `apps/mobile`에서 `packageManager`에 고정된 Yarn Classic을 사용해요. 고정 설치와 도구 버전 확인 방법은 [개발 시작](../initial-plan.md#개발-시작)을 따라요. `EXPO_PUBLIC_API_BASE_URL`은 서버 주소가 확정되면 대상 환경의 설정에 입력해요. 상태와 데이터 검증의 공통 기준은 [공통 컨벤션](../engineering/conventions.md)을 따라요.

## 구현 기준

- 앱 코드를 작성하거나 리뷰할 때 [공통 코드 품질 지침](../engineering/code-quality.md)과 Expo Router의 타입 안전 이동 계약을 함께 적용해요.
- `src/app`에서 파일 기반 라우트를 정의하고 `src/screens`의 화면 컴포넌트를 연결해요. Expo Router의 Typed Routes를 활성화하고 자동 생성된 경로 타입을 사용해 화면 이동을 확인해요.
- 동적 경로와 딥링크에서 전달되는 실제 파라미터는 `src/navigation`에 둔 Zod 스키마로 검증해요. 이 폴더에는 다른 화면과 기능에서 공유하는 href 생성 함수도 함께 둬요. 화면 컴포넌트는 검증한 값을 사용해 Section을 조립해요.
- 경로 또는 검색 파라미터가 있는 화면으로 이동할 때는 스키마에서 `z.input`으로 추론한 타입을 받는 href 생성 함수를 사용해요. 반환값은 Expo Router의 `Href` 타입으로 검사해요. `setParams`에는 스키마에서 추론한 타입으로 확인한 값을 전달해요.
- [라우팅 AST 규칙](../../apps/mobile/eslint-rules/require-typed-route-params.mjs)은 Expo Router의 직접 이동 호출과 `Link`에 전달된 인라인 `params` 객체, 내부 경로의 인라인 검색 문자열을 검사해요. `setParams`의 인라인 객체는 스키마에서 추론한 타입으로 `satisfies`를 적용할 수 있어요. import 별칭과 `useRouter()`의 반환값, 구조 분해한 메서드 등 정적으로 식별 가능한 인라인 표현식을 검사해요. 별도 변수나 래퍼 함수에도 스키마에서 추론한 타입을 사용해요.
- Expo의 공개 환경 변수는 `process.env.EXPO_PUBLIC_API_BASE_URL`처럼 직접 참조해요. ESLint는 환경 변수 객체를 별도로 저장하거나 전달하는 표현, `process.env`와 `process`에서 `env`를 구조 분해하는 표현, 계산된 접근을 검사해요.
- 앱은 현재 Expo 기본 컴파일 설정과 React Hooks의 공통 정확성 규칙을 사용해요. React Compiler를 도입할 때 컴파일러 설정과 메모이제이션 보존 관련 린트 진단도 함께 검토해요.
- 화면 이동과 시스템 뒤로 가기는 앱의 내비게이션에서 처리해요. 버튼과 입력은 플랫폼의 터치·키보드 인터랙션에 맞춰 구현해요.
- 화면에 필요한 배치와 스타일은 React Native에 맞게 작성해요. ELI Design의 네이티브 지원이 공개되기 전에는 초기 확인 화면에 React Native 기본 컴포넌트를 사용해요.
- UI를 구현할 때 [접근성 지침](../engineering/accessibility.md#모바일에서는-네이티브-접근성을-활용해요)의 앱 기준을 적용해요.

## 앱 글꼴을 적용해요

화면의 텍스트는 [AppText](../../apps/mobile/src/shared/ui/AppText.tsx)를 사용해요. 루트 레이아웃에서 `expo-font`로 단일 가변 TTF를 로드해요. 굵기는 `fontWeight`로 지정해요. 폰트 로딩에 실패하면 시스템 글꼴로 화면을 표시해요.

루트 레이아웃의 정적 `require`는 Metro가 Pretendard Variable TTF를 에셋으로 인식하도록 사용해요. ESLint 예외는 이 파일의 폰트 경로에만 적용해요.

글꼴을 변경하면 iOS와 Android 번들에 TTF가 한 번씩 포함되는지 확인해요. 실제 화면에서 제목, 본문과 버튼의 글꼴 및 굵기를 확인해요.

## ELI Design 네이티브 적용

2026-12-19에 npm CLI `eli-design@0.7.0`과 로컬 네이티브 콘텐츠 `0.1.0`으로 임시 Unipie 앱의 Button을 검증했어요. Expo SDK 58에서 iPhone 16 Pro(iOS 18.4) 시뮬레이터와 Android API 31 에뮬레이터의 렌더링, 터치, `onPress`에 따른 화면 상태 전환 및 `yarn run check`를 통과했어요. 공개 콘텐츠는 릴리스 후 같은 절차로 확인할 예정이에요.

네이티브 레지스트리가 공개되면 [ELI 릴리스](https://github.com/ELI-team/ELI/releases)에서 네이티브 콘텐츠 버전과 지원 CLI 버전을 확인해요. `apps/mobile`에서 아래의 `CLI_VERSION`과 `NATIVE_VERSION`을 실제 공개 버전으로 바꿔 설치해요.

```sh
CLI_VERSION='공개 CLI 버전'
NATIVE_VERSION='공개 네이티브 콘텐츠 버전'
npx --yes "eli-design@$CLI_VERSION" add button --platform native --content-version "$NATIVE_VERSION" --dir src/shared/ui/eli
npx --yes "eli-design@$CLI_VERSION" status --platform native
```

- `src/screens/home/sections/SetupStatusSection.tsx`에서 `Pressable`을 `@/shared/ui/eli/button`의 `<Button icon={null} onPress={onConfirm}>실행 확인</Button>`으로 교체해요. 버튼의 글꼴도 확인해요.
- 설치한 원본 소스와 `.eli/native.config.json`, `.eli/native.lock.json`을 함께 관리해요.
- `yarn run check`를 실행하고 iOS·Android에서 버튼 렌더링과 터치 동작을 다시 검증해요.

## 검증

`expo-router/entry`를 진입점으로 사용해요. `yarn build`는 Metro로 iOS와 Android의 번들 및 에셋을 각각 `dist/ios/`, `dist/android/`에 생성해요. 모듈과 에셋 처리, 번들 최적화 기준은 [번들링 지침](../engineering/bundling.md#모바일은-플랫폼별-번들을-확인해요)을 따라요.

`apps/mobile`에서 다음 명령을 실행해요.

| 명령 | 역할 |
| --- | --- |
| `yarn dev` | Expo 개발 서버 실행 |
| `yarn ios`, `yarn android` | 해당 플랫폼 개발 앱 실행 |
| `yarn format:check` | 포맷 검사 |
| `yarn lint` | ESLint 검사 |
| `yarn test:lint-rules` | 프로젝트 전용 AST 규칙의 허용·위반 사례 검사 |
| `yarn typecheck` | 라우팅 타입 생성 및 TypeScript 검사 |
| `yarn build` | iOS·Android 프로덕션 JS 번들 생성 |
| `yarn run check` | 전체 기본 검사 |

실제 화면을 확인하려면 프로젝트의 Expo SDK 버전과 호환되는 Expo Go를 준비해요. `yarn dev`를 실행한 뒤 실기기에서 QR 코드를 읽거나 Xcode iOS 시뮬레이터(macOS), Android Studio 에뮬레이터로 실행해요. [Expo 개발 환경 설정](https://docs.expo.dev/get-started/set-up-your-environment/)

개발 서버를 실행할 때 Typed Routes가 실제 라우트에 대응하는지 확인해요. 변경에 영향을 받는 iOS와 Android 환경에서 화면 조작과 [접근성](../engineering/accessibility.md#자동-검사와-실제-조작을-함께-확인해요)을 검증해요. 시뮬레이터·에뮬레이터·실기기 등 실제 설치·실행 확인 범위는 번들 생성 결과와 구분해 기록해요.

화면 오류, Metro 번들 오류, OS별 크래시를 확인할 때는 [앱 디버깅 지침](../engineering/debugging.md#모바일에서-확인해요)을 따라요.
