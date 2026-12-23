# 접근성 지침

웹과 앱의 사용자가 입력 방식이나 보조 기술의 사용 여부에 관계없이 콘텐츠를 이해하고 주요 기능을 조작할 수 있도록 구현해요.

## 공통 인터랙션 원칙

- 모든 인터랙션 요소의 역할, 접근 가능한 이름, 현재 상태가 화면의 동작과 일치하게 해요. 아이콘만 있는 버튼은 해당 동작을 설명하는 이름을 제공해요.
- 같은 이름의 컨트롤이 반복될 때는 목록 구조나 대상과 연결된 이름으로 어느 항목을 조작하는지 이해할 수 있게 해요.
- 텍스트와 배경의 명도 대비를 확보하고 오류, 선택, 읽지 않은 상태와 같은 정보는 텍스트나 형태 등으로도 전달해요. 사용자가 글자 크기를 키웠을 때도 중요한 내용과 컨트롤을 사용할 수 있게 해요.
- 입력 필드에 무엇을 입력해야 하는지 이름으로 알려 주고 검증 실패의 원인과 해결 방법을 해당 입력 근처에 표시해요. 필요한 상태 변화는 보조 기술에도 전달해요.
- 모달, 메뉴, 탭, 아코디언, 선택 컨트롤은 열림·선택·비활성 상태와 포커스 이동이 실제 동작과 일치하게 해요. ELI Design 컴포넌트를 사용할 때는 실제 렌더링 결과와 접근성 속성 전달 여부를 확인해요.

참고 문서 [접근성 원칙](https://frontend-fundamentals.com/a11y/principles.html), [역할](https://frontend-fundamentals.com/a11y/basic-guide/role.html), [레이블](https://frontend-fundamentals.com/a11y/basic-guide/label.html), [상태](https://frontend-fundamentals.com/a11y/basic-guide/state.html)

## 웹에서는 HTML의 의미와 키보드 동작을 활용해요

- 화면의 제목 계층, 주요 영역(`main`, `nav` 등), 목록과 표에 실제 의미에 맞는 태그를 사용해요. 내비게이션은 링크나 TanStack Router의 `Link`로, 현재 화면의 동작은 `button`으로 구현해요.
- 링크와 버튼 같은 인터랙션 요소를 서로 중첩하지 않아요. 테이블 행에 동작이 필요하면 셀 안에 링크 또는 버튼을 배치해요.
- 입력 요소에 `label`을 연결하고 입력 예시를 보여 주는 placeholder와 필드 이름의 역할을 구분해요. 제출하는 입력 그룹은 `form`과 `onSubmit`으로 연결하고 버튼의 `type`을 의도에 맞게 지정해요.
- 정보를 전달하는 이미지는 맥락에 맞는 대체 텍스트를 제공하고 장식 이미지는 `alt=""`로 표시해요. 이미 접근 가능한 이름이 있는 버튼 안의 장식 아이콘은 중복해서 읽히지 않게 해요.
- HTML이 제공하는 역할과 동작을 우선 활용하고 필요한 경우에 ARIA 속성을 적용해요. 라벨이나 상태가 실제 내용과 함께 업데이트되도록 하고, 비동기 작업의 결과를 알려야 하는 경우 적절한 라이브 영역을 사용해요.
- Tab·Shift+Tab으로 일반 컨트롤과 복합 UI의 진입 지점에 접근하고 Enter·Space 등 역할에 맞는 키로 조작할 수 있게 해요. 복합 UI 내부의 이동은 아래 패턴별 조작 규칙을 따라요. 포커스 위치를 시각적으로 확인할 수 있게 유지해요. 모달을 열면 내부로 포커스를 옮기고 열린 동안 내부에서 탐색하게 하며, 닫을 때 기존 흐름으로 돌려줘요.
- SSR의 초기 문서부터 제목과 폼 이름 같은 구조가 제공되고 첫 렌더링과 하이드레이션 사이에 접근성 상태가 일치하는지 확인해요.
- 명도 대비는 WCAG 2.2의 AA 기준 중 텍스트 대비 기준을 참고해 일반 텍스트 4.5:1 이상, 큰 텍스트 3:1 이상을 목표로 해요. 포인터로 조작하는 요소는 24×24 CSS px 이상의 영역을 우선 확보하고 작은 요소의 간격과 예외 조건도 확인해요.

| 복합 UI | 구현 및 조작 기준 |
| --- | --- |
| 탭 | `tablist`·`tab`·`tabpanel`의 연결, 선택 상태와 방향키 탐색 |
| 아코디언 | 제목의 버튼, `aria-expanded`와 제어 대상의 연결 |
| 모달 | 대화상자의 이름, 모달 상태, 포커스 이동·복원과 Escape |
| 라디오 | 같은 선택 그룹의 이름, 단일 선택과 방향키 조작 |
| 체크박스·스위치 | 이름과 체크·켜짐 상태, Space 조작, 네이티브 입력 요소 우선 |

참고 문서 [A11y Fundamentals 실전 가이드](https://frontend-fundamentals.com/a11y/), [WAI-ARIA APG 패턴](https://www.w3.org/WAI/ARIA/apg/patterns/), [WCAG 텍스트 대비](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html), [WCAG 조작 영역 크기](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html)

## 모바일에서는 네이티브 접근성을 활용해요

- React Native의 Button, Pressable, TextInput 등 동작에 맞는 컴포넌트를 사용해요. 실제 기능에 맞는 `accessibilityRole`, `accessibilityLabel`, `accessibilityState`를 설정하고 동작 결과에 추가 설명이 필요한 경우 `accessibilityHint`를 사용해요.
- 항목의 읽기 순서와 상호작용 여부를 확인해요. 접근성 요소 묶음 때문에 자식 버튼이나 링크가 개별 조작 대상에서 사라지지 않게 해요. 장식 요소는 보조 기술에서 제외해요.
- 상태 변경을 알려야 할 때 Android의 `accessibilityLiveRegion` 등 플랫폼에서 지원하는 접근성 API를 확인해요. iOS와 Android에서 안내가 읽히는 시점과 내용도 검증해요.
- 모달이 열린 동안 보조 기술의 탐색 범위를 모달 내부로 제한하고 닫았을 때 사용자가 탐색하던 위치로 돌아오도록 해요.
- 터치 영역은 iOS의 기본 권장 크기 44×44 pt, Android의 권장 크기 48×48 dp와 주변 컨트롤의 간격을 고려해 확보해요. 시스템 글자 크기 설정을 지원하고 좁은 화면, 키보드와 안전 영역 때문에 주요 행동이 가려지지 않게 해요.
- 스와이프 같은 제스처로 주요 기능을 조작할 때 같은 행동을 실행할 수 있는 버튼 등의 방법도 제공해요.

참고 문서 [React Native 접근성](https://reactnative.dev/docs/accessibility), [Apple 접근성 지침](https://developer.apple.com/design/human-interface-guidelines/accessibility), [Android 접근성 지침](https://developer.android.com/guide/topics/ui/accessibility/apps)

## 자동 검사와 실제 조작을 함께 확인해요

- 현재 접근성은 코드 리뷰와 실행 확인으로 검증해요. 웹 접근성 린트를 추가하는 경우 `eslint-plugin-jsx-a11y`의 이미지 대체 텍스트, 컨트롤 이름, 입력 레이블, 키보드 조작 관련 규칙부터 실제 허용·위반 사례와 함께 검토해요. 도입한 규칙은 [공통 컨벤션](conventions.md)의 검사 목록과 동기화해요.
- HTML 전용 접근성 ESLint 규칙을 도입할 때는 웹에 적용해요. ELI 컴포넌트를 린트 대상으로 매핑할 때는 실제 HTML 요소, 다형성 속성, 접근성 속성 전달 방식을 먼저 확인해요.

| 대상 | UI 변경 시 확인할 사항 |
| --- | --- |
| 웹 | 브라우저 접근성 트리의 이름·역할·상태, 키보드 탐색과 조작, 좁은 화면과 확대, 필요한 경우 스크린 리더 |
| iOS | VoiceOver의 읽기 순서·이름·상태·조작, 큰 글자 크기, 터치 영역과 모달을 변경 내용에 맞게 확인 |
| Android | TalkBack의 읽기 순서·이름·상태·조작, 큰 글자 크기, 터치 영역과 모달을 변경 내용에 맞게 확인 |

UI 테스트가 필요하면 접근 가능한 역할과 이름을 이용한 조회를 우선 활용해요. PR에는 실행 환경과 실제 확인한 범위를 기록해요. 자동 린트 결과와 빌드 통과 여부는 실제 키보드 또는 스크린 리더 사용 결과와 구분해요.

참고 문서 [접근성 ESLint 규칙](https://frontend-fundamentals.com/a11y/eslint/rules.html), [디자인 시스템 매핑](https://frontend-fundamentals.com/a11y/eslint/design-system.html), [Chrome 접근성 도구](https://developer.chrome.com/docs/devtools/accessibility/reference/)
