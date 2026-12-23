# 번들링 지침

웹은 Vite의 Rolldown 기반 빌드, 모바일은 Expo의 Metro를 사용해요. 번들러는 앱 진입점에서 시작해 모듈 의존성을 해석하고 변환한 뒤 실행에 필요한 코드와 에셋을 만들어요.

## 의존성과 에셋을 관리해요

- 새 모듈을 import할 때 [저장소 구조](architecture.md)의 의존 방향을 유지해요. 순환 참조와 다른 앱의 내부 코드 참조를 피하고, 경로 별칭은 TypeScript와 실제 번들러에서 같은 파일을 가리키게 해요.
- 외부 패키지는 공개된 import 경로를 사용해요. 의존성을 추가할 때는 대상 플랫폼의 실행 환경, 패키지 사이의 버전 호환성, 실제로 포함되는 코드를 확인해요.
- ESM 모듈의 정적 import와 export를 활용해 사용하지 않는 코드가 트리 셰이킹될 수 있도록 해요. CSS import나 초기화처럼 필요한 부수 효과를 보존하고, 패키지 전체에 `sideEffects: false`를 지정하거나 순수 호출 주석을 추가하기 전에 실제 동작을 확인해요.
- 이미지와 폰트 등 에셋은 각 플랫폼에서 번들러가 지원하는 경로로 참조해요. 설치된 패키지의 에셋이 프로덕션 빌드에도 포함되는지 확인해요.

참고 문서 [번들링 과정](https://frontend-fundamentals.com/bundling/deep-dive/bundling-process/overview.html), [트리 셰이킹](https://frontend-fundamentals.com/bundling/deep-dive/optimization/tree-shaking.html)

## 웹은 브라우저와 SSR 산출물을 구분해요

- 진입점, 브라우저와 서버 산출물, Node.js 모듈의 실행 경계는 [웹 SSR 지침](../web/guidelines.md#서버-렌더링ssr)을 따라요.
- 소스에서 가져오는 에셋은 Vite의 import를 사용해 빌드 시 경로와 파일 이름이 처리되게 해요. 고정 URL이나 원본 파일 이름이 필요한 정적 파일은 `public/`에 두고 루트 기준 URL로 참조해요.
- 큰 기능이 늦게 필요할 때 추가 동적 import를 검토하고 초기 경로의 전송량과 요청 수를 함께 측정해요. 비동기 모듈을 불러오는 동안의 로딩과 실패도 처리해요.
- 코드 분할과 CSS·SSR 설정을 변경하면 [웹 검증 지침](../web/guidelines.md#검증)에 따라 운영 빌드와 첫 화면의 동작을 확인해요.

참고 문서 [코드 분할](https://frontend-fundamentals.com/bundling/deep-dive/optimization/code-splitting.html), [Vite SSR](https://vite.dev/guide/ssr.html), [Vite 정적 에셋](https://vite.dev/guide/assets.html)

## 모바일은 플랫폼별 번들을 확인해요

- 플랫폼별 진입점과 export 산출물은 [앱 지침](../mobile/guidelines.md#검증)을 확인해요.
- 로컬 이미지와 폰트는 React Native와 Expo에서 지원하는 정적 import·require 방식으로 연결해요. 파일 경로를 실행 중 조합하는 방식은 Metro가 에셋을 찾을 수 있는지 확인해요.
- 의존성·네이티브 모듈을 변경하면 대상 플랫폼의 Expo SDK 호환성과 실제 앱 실행 여부를 확인해요.
- 번들 크기나 시작 성능을 개선하는 작업은 iOS와 Android의 JavaScript·Hermes 번들과 에셋을 각각 비교해요. 추가 분석이 필요할 때는 Expo Atlas로 포함된 모듈을 확인해요.
- Expo Router의 네이티브 Async Routes 지원 범위는 개발 환경과 프로덕션 환경이 달라요. 현재 SDK에서 지원하는 방식과 실제 export 결과를 확인한 뒤 지연 로딩 도입 여부를 결정해요.

참고 문서 [Expo 번들 분석](https://docs.expo.dev/guides/analyzing-bundles/), [React Native 이미지](https://reactnative.dev/docs/images), [Expo Router Async Routes](https://docs.expo.dev/router/web/async-routes/)

## 빌드와 성능을 검증해요

- 빌드 설정이나 의존성이 변경되면 [웹 검증](../web/guidelines.md#검증), [앱 검증](../mobile/guidelines.md#검증)의 해당 명령을 실행해요. 개발 서버 설정을 변경하면 HMR·Fast Refresh도 확인해요.
- 번들에서 발생한 오류를 원본 코드와 연결하는 소스맵의 사용 기준은 [디버깅 지침](debugging.md#웹-ssr에서-확인해요)을 따라요.
- 큰 의존성 추가나 번들 최적화 작업은 같은 빌드 모드·플랫폼·설정에서 변경 전후 산출물 크기를 비교해요. 웹은 초기 경로의 전송량, 요청 수와 실행 비용도 살펴요. 모바일은 각 플랫폼의 번들 크기와 앱 시작 및 화면 전환을 측정해요.
- 분석 결과를 바탕으로 필요한 모듈만 가져오기, 중복 의존성 정리, 지연 로딩을 검토해요. 번들 예산과 상시 분석 도구는 실제 성능 요구가 정해질 때 결정해요.

참고 문서 [번들 분석기](https://frontend-fundamentals.com/bundling/deep-dive/optimization/bundle-analyzer.html)
