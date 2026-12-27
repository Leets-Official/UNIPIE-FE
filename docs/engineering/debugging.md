# 디버깅 지침

오류가 발생한 경로를 확인하고 같은 조건에서 재현한 뒤 원인을 해결해요. 진단부터 재검증까지 필요한 기록은 팀원이 같은 문제를 확인할 수 있게 PR에 남겨요.

## 1. 문제를 진단해요

- 실제 동작과 기대 동작을 구분하고 오류 메시지, 스택, 발생 경로, 실행 환경과 최근 변경을 확인해요. 처음 관찰한 증상과 확인된 원인을 구분해요.
- UI 입력에서 라우터, 컴포넌트, Hook, Zustand·Query, 검증 스키마, API 경계까지 데이터와 제어 흐름을 따라가요. 어느 단계에서 최초로 기대와 다른 값이나 상태가 발생했는지 좁혀요.
- 실행 환경과 의존성 버전을 확인해요. 특정 요청, 화면, OS, 개발·프로덕션 모드에서만 발생하는지 비교해요.

참고 문서 [오류 메시지 활용](https://frontend-fundamentals.com/debug/pages/diagnose/error-message.html), [데이터 흐름 파악](https://frontend-fundamentals.com/debug/pages/diagnose/map.html)

## 2. 재현 범위를 좁혀요

- 동작 순서, 입력값, 시작 상태, URL·파라미터, 네트워크와 기기 조건을 기록하고 반복할 수 있는 최소 재현 절차를 찾아요.
- 빈 값, 경계값 주변, 예상 범위를 벗어난 값, 실패한 요청, 연속 입력, 중복 호출, 빠른 화면 전환처럼 문제가 나타날 수 있는 조건을 확인해요.
- DevTools의 중단점, 조건부 중단점, 예외 발생 시 일시 정지, 네트워크 기록을 활용해 상태 변화와 호출 순서를 살펴요. 로그에는 관찰하는 값과 실행 단계를 식별할 수 있는 맥락을 추가해요.
- 성능 문제는 렌더링 횟수, 실제 실행 시간, 메모리나 네트워크 사용량을 측정한 뒤 원인이 발생하는 코드와 실행 조건을 확인해요. 반복해서 재현하기 어려운 조건은 기존 테스트나 작은 재현 코드로 확인해요.

참고 문서 [최소 재현](https://frontend-fundamentals.com/debug/pages/reproduce/simply.html), [디버거 활용](https://frontend-fundamentals.com/debug/pages/reproduce/debugger.html), [경계값](https://frontend-fundamentals.com/debug/pages/reproduce/out-range.html), [발생 경로 추적](https://frontend-fundamentals.com/debug/pages/reproduce/trace.html)

## 3. 확인한 원인을 수정해요

- 문제가 발생한 계층의 입력과 반환 계약, 상태 변화, 호출 순서를 수정해요. TypeScript 단언, 임의의 기본값이나 지연 시간, 무의미한 재시도로 오류를 가리는 방식은 피하고 실제 실패 흐름을 처리해요.
- Zod 검증 실패 시 사용자에게 오류가 전달되는지 확인해요. Query의 반환 타입이 실제 데이터와 일치하는지 확인하고 필요한 데이터 변환은 적절한 Query API나 기능의 데이터 가공 코드에서 처리해요.
- 외부 ID 같은 값은 API의 원본 계약을 유지해요. 문자 식별자를 숫자로 바꾸거나 안전 정수 범위를 넘어서는 값을 일반 수치 연산으로 처리할 때 정밀도 손실이 있는지 확인해요.
- 계산에 외부 상태나 시간에 대한 의존성이 불필요하면 입출력이 명확한 순수 로직으로 분리해요. 타이머, 이벤트 구독, 소켓 등의 자원은 소유자의 수명에 맞춰 해제하고 취소 가능한 요청의 생명주기를 확인해요.
- 문제를 확인한 조건에서 수정 결과를 재현하고 정상 입력, 연관된 화면과 호출자의 동작도 검증해요. 임시 로그, 중단점과 사용하지 않는 실험 코드를 정리해요.

참고 문서 [근본 원인 수정](https://frontend-fundamentals.com/debug/pages/fix/correct.html), [React Query 반환 타입 사례](https://frontend-fundamentals.com/debug/pages/contribute/typescript/react_query_refetch_typescript.html), [자원 정리 사례](https://frontend-fundamentals.com/debug/pages/contribute/react/react_unmount_cleanup.html)

## 4. 재발을 방지해요

- 반복해서 발생할 수 있는 오류는 재현 절차를 회귀 검사로 남길 수 있는지 확인해요. 코드 구조와 타입으로 예방할 수 있으면 [공통 컨벤션](conventions.md#반복되는-실수를-정적-분석으로-예방해요)의 정적 분석 기준을 적용해요. 여러 기능에서 같은 원인으로 발생하면 [코드 품질 지침](code-quality.md)의 공통화 기준도 검토해요.
- 오류 로그에는 실패한 기능, 실행 단계, 안전한 오류 종류 등 진단에 필요한 맥락을 남겨요. 요청·응답 객체, 오류 객체의 메시지·스택, 채팅 내용, 업로드 자료, 인증 토큰과 개인정보 등은 안전한 정보만 선별해서 기록해요. 상세 스택은 민감한 값이 제거되었는지 확인한 뒤 사용하거나 개발 중 중단점으로 확인해요.
- 버그 수정 PR에는 재현 조건과 절차, 확인된 원인, 수정 내용, 동일 조건의 검증 결과와 남은 확인 항목을 적어요. 발생 환경과 임시 대응이 있는 경우 함께 기록해요.

참고 문서 [오류 로그](https://frontend-fundamentals.com/debug/pages/prevent/error-log.html), [버그 리포트](https://frontend-fundamentals.com/debug/pages/prevent/bug-report.html), [팀 공유와 공통화](https://frontend-fundamentals.com/debug/pages/prevent/util.html)

## 웹 SSR에서 확인해요

| 현상 | 우선 확인할 위치 |
| --- | --- |
| 최초 URL 접근에서 HTTP 오류·빈 HTML | 서버 로그, SSR 진입점, 라우트 로더, Network 응답 |
| 초기 스타일 누락 | JavaScript 실행 전 HTML, Emotion·ELI CSS와 에셋 요청 |
| 하이드레이션 경고·상호작용 실패 | 브라우저 Console, 서버·브라우저의 첫 렌더 입력과 출력 |
| 앱 내부 경로 이동 실패 | 이동 경로·파라미터, 라우터 상태, 로더와 Query |
| 사용자별 데이터가 섞이는 현상 | SSR 요청마다 생성하는 객체와 데이터·인증 정보의 범위 |
| 렌더링·실행 성능 저하 | React DevTools Profiler, 브라우저 Performance 및 Network |

- [웹 검증 절차](../web/verification.md)에 따라 문제의 개발·운영 환경을 재현해요. 직접 URL 접근, 새로고침과 앱 내부 이동을 구분하고 발생한 계층의 로그와 중단점을 확인해요.
- 자체 SSR 오류 로그는 `ssr/shared/logSsrError.ts`에서 실행 단계, 안전한 오류 종류와 선언된 라우트 ID만 기록해요. 외부 API 오류는 향후 연동 시 라우터에 전달하기 전에 민감한 데이터가 포함되지 않는 오류 계약으로 변환해요.
- 프로덕션 스택을 추적할 때 해당 빌드와 일치하는 소스맵을 사용해요. 소스맵이 필요하면 Vite 빌드의 sourcemap 옵션을 확인하고 공개 배포 범위는 배포 환경에서 결정해요.
- 렌더링 성능은 측정된 원인에 맞춰 상태 구독 범위와 컴포넌트 책임을 검토해요. 수동 메모이제이션을 추가할 때는 [웹의 React Compiler 적용 기준](../web/ui.md#react-compiler를-사용해요)을 따라요.

참고 문서 [Chrome DevTools JavaScript 디버깅](https://developer.chrome.com/docs/devtools/javascript/), [Vite SSR](https://vite.dev/guide/ssr.html)

## 모바일에서 확인해요

- iOS·Android, OS와 기기, 시뮬레이터·에뮬레이터·실기기, Expo Go·개발 빌드·릴리스 빌드 중 어떤 환경에서 발생했는지 기록해요.
- `yarn dev`에서 Expo와 Metro의 로그를 확인해요. React Native DevTools를 열어 JavaScript 예외, 중단점, React 상태와 프로파일링 결과를 확인해요. 딥링크나 뒤로 가기 문제는 실제 경로·파라미터와 내비게이션 상태를 함께 확인해요.
- JavaScript 도구로 확인하기 어려운 네이티브 크래시는 iOS의 Xcode 기기 로그, Android의 Logcat 등 플랫폼 로그에서 예외와 호출 스택을 찾고 해당 OS에서 재현해요.
- 릴리스 모드에서만 나타나는 문제는 [앱 검증 절차](../mobile/guidelines.md#검증)와 함께 해당 실행 환경에서 확인해요.

참고 문서 [Expo 디버깅 도구](https://docs.expo.dev/debugging/tools/), [React Native DevTools](https://reactnative.dev/docs/react-native-devtools)

## 도구 오류와 앱 오류를 구분해요

- 에디터의 진단과 CLI 결과가 다르면 각 앱 폴더에서 `lint`와 `typecheck` 스크립트를 실행하고 [워크스페이스 ESLint 설정](conventions.md#코드와-도구를-관리해요)을 확인해요.
- 라우트 타입 문제는 현재 라우트 파일과 생성된 타입을 함께 확인하고 앱의 타입 생성 스크립트를 실행해요. 생성 파일은 생성 도구를 통해 갱신해요.
- 의존성·빌드 오류는 [개발 환경 버전](../initial-plan.md#개발-시작), 앱별 manifest·lockfile, 설치 결과와 오류 스택을 먼저 확인해요. 오래된 캐시가 원인으로 확인되면 해당 도구의 캐시 초기화 옵션을 사용해요. lockfile은 합의한 의존성을 재현하기 위해 관리해요.
- 검증 명령과 실행 범위는 [웹](../web/verification.md), [앱](../mobile/guidelines.md#검증) 지침을 따라요.
