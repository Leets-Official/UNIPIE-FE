# 코드 품질 지침

웹과 모바일 앱에서 새로운 요구를 쉽게 반영할 수 있는 코드를 작성하고 리뷰해요. 코드를 이해하는 비용, 동작을 예측할 수 있는지, 함께 변경하는 코드의 위치, 변경이 퍼지는 범위를 기준으로 판단해요. 네 기준이 충돌하면 실제로 함께 변경될 가능성과 수정 누락의 위험을 고려해 우선순위를 정해요. [Frontend Fundamentals의 네 가지 기준](https://frontend-fundamentals.com/code-quality/code/)

공통 도구와 타입 규칙은 [공통 컨벤션](conventions.md), 파일 배치와 import 경계는 [저장소 구조](architecture.md)를 따라요. 이 문서의 코드 조각은 판단 기준을 설명하기 위한 예시예요.

## 1. 가독성을 높여요

### 읽어야 할 맥락을 줄여요

- 조건별 역할과 변경 이유가 다르면 상위 흐름에서 분기하고 각각의 컴포넌트나 함수에 책임을 맡겨요. 여러 내부 위치에서 같은 분기를 반복해야 하는지 확인해요. 짧은 조건부 렌더링은 사용처에서 표현해요. [조건별 코드 분리 사례](https://frontend-fundamentals.com/code-quality/code/examples/submit-button.html)
- 준비 과정이나 복잡한 구현을 분리할 때는 사용자의 행동이나 모듈의 책임이 이름에 드러나도록 해요. 화면을 읽으며 필요한 것이 무엇인지 파악할 수 있고 분리한 코드의 계약도 일관적이어야 해요. [구현 상세 사례](https://frontend-fundamentals.com/code-quality/code/examples/login-start-page.html)
- 페이지 전체의 URL 파라미터·UI 상태·서버 데이터·API 호출을 범용 Hook 하나로 묶으면 각각의 소비자와 변경 이유를 확인해요. 실제 사용자 행동이나 함께 사용하는 상태를 기준으로 나눠요. [Hook 분리 사례](https://frontend-fundamentals.com/code-quality/code/examples/use-page-state-readability.html)

### 의도가 드러나는 이름을 써요

- 복합 조건이 어떤 의미인지 읽기 어렵다면 `is`, `has`, `can`, `should` 등 의미 있는 변수나 함수로 표현해요. 의미가 분명한 비교는 가까운 위치에 유지해요. 조건을 재사용할 필요가 없다면 지역 변수로도 충분해요. [조건 표현 사례](https://frontend-fundamentals.com/code-quality/code/examples/condition-name.html)
- 업무 기준, 파일 크기, 시간 간격처럼 의미 있는 값은 이름과 단위를 드러내요. 디자인 토큰은 ELI Design의 공개 사용법을 따라요. 배열의 첫 번째 인덱스처럼 일반적으로 의미가 명확한 리터럴은 문맥에 맞게 사용해요. [값에 이름 붙이기 사례](https://frontend-fundamentals.com/code-quality/code/examples/magic-number-readability.html)

```ts
const hasContent = draft.trim().length > 0;
const canSubmit = hasContent && !isSubmitting;
```

### 위에서 아래로 자연스럽게 읽히게 해요

- 단순한 정책이나 작은 계산은 사용처에서 읽기 쉬운 분기 또는 타입 안전한 매핑으로 표현해요. 호출 경로를 따라 여러 파일과 함수를 오가야 하는 경우에 분리한 책임이 실제로 가치가 있는지 확인해요. [읽는 시점 이동 사례](https://frontend-fundamentals.com/code-quality/code/examples/user-policy.html)
- 같은 조건식의 조건이나 분기 안에서 삼항이 중첩되면 `if`, `switch`, 조기 반환으로 풀어서 우선순위를 보여줘요. 단일 삼항식이나 별도 함수 안의 독립적인 삼항식은 간결한 선택 표현에 사용해요. [삼항식 사례](https://frontend-fundamentals.com/code-quality/code/examples/ternary-operator.html)
- 조건에 따라 렌더링할 때는 단순 표시 여부에는 `&&`, 두 결과 중 선택할 때는 삼항식, 여러 상태를 분리할 때는 `if`·`switch`와 조기 반환을 사용해요. 분기문은 [공통 중괄호 컨벤션](conventions.md#코드와-도구를-관리해요)을 따라요.
- JSX의 `&&` 조건은 의미가 분명한 boolean 표현식을 사용해요. 숫자와 bigint를 그대로 조건에 두면 0, NaN 또는 0n 같은 값이 자식으로 전달될 수 있어요. 숫자의 존재 여부와 양수 여부를 구분해 `count > 0` 또는 `count != null`처럼 실제 의도에 맞게 비교해요.
- 값의 검증과 조건부 렌더링은 같은 표현식에서 관리해 TypeScript의 타입 좁히기와 JavaScript의 단락 평가를 활용해요. 일반적인 조건부 렌더링은 JavaScript 조건식으로 작성해요. 별도의 컴포넌트는 권한이나 상태 등 반복되는 의미 있는 책임과 props 계약이 있을 때 도입해요. 범용 `If`·`Show` 컴포넌트는 JSX children 표현식이 전달 전에 평가되는 특성과 타입 좁히기의 영향을 고려해 사용 여부를 결정해요. [조건부 렌더링 토론](https://github.com/toss/frontend-fundamentals/discussions/4), [React 조건부 렌더링](https://react.dev/learn/conditional-rendering)
- 범위를 확인할 때는 `min <= value && value <= max`처럼 대상이 경계 사이에 있도록 작성해요. 동등성이나 서로 관련 없는 비교는 의도에 맞는 자연스러운 순서를 사용해요. [범위 비교 사례](https://frontend-fundamentals.com/code-quality/code/examples/comparison-order.html)

```ts
function getStatusLabel(isPending: boolean, hasError: boolean) {
  if (isPending) {
    return '처리 중';
  }
  if (hasError) {
    return '실패';
  }
  return '완료';
}
```

```tsx
{items.length > 0 && <ItemList items={items} />}
{selectedItem != null && <ItemDetail item={selectedItem} />}
{isPending ? <Loading /> : <ItemList items={items} />}
```

## 2. 동작을 예측할 수 있게 해요

- 이름, 입력값, 반환값, 오류 및 부수 효과가 일관된 계약을 설명하도록 작성해요. 외부 라이브러리와 유사하지만 인증, 데이터 변환, 재시도 등이 추가된 인터페이스는 역할이 드러나는 이름으로 구분해요. [이름의 계약 사례](https://frontend-fundamentals.com/code-quality/code/examples/http.html)
- 같은 역할의 함수는 일관된 반환 계약을 제공해 호출자가 동작을 예측할 수 있게 해요. API Hook의 구체적인 반환 계약은 [공통 컨벤션](conventions.md#상태와-api를-분리해요)을 따라요. [반환 계약 사례](https://frontend-fundamentals.com/code-quality/code/examples/use-user.html)
- 검증 결과가 참·거짓만 필요한지, 오류 이유나 검증된 데이터가 필요한지에 맞춰 boolean 또는 구분 가능한 객체 결과를 사용해요. Zod의 `safeParse` 등 실제 공개 계약을 활용해요. 0, 빈 문자열, `null`, `undefined`를 구분해야 하는 조건은 명시적으로 비교해요.
- 조회 함수의 이름에서 예상하기 힘든 데이터 변경, 사용자 행동 로깅, 추가 요청은 작업 흐름에서 명시적으로 연결해요. 로그 실패가 조회 성공을 좌우하지 않도록 책임을 검토해요. 인증 헤더·취소·통신 오류 처리 같은 공통 동작의 계약은 API 경계에서 관리하고 웹의 사용자별 상태는 SSR 요청 범위에서 다뤄요. [부수 효과 사례](https://frontend-fundamentals.com/code-quality/code/examples/hidden-logic.html)

```ts
const result = messageSchema.safeParse(input);

if (!result.success) {
  return { ok: false as const, error: result.error };
}

return { ok: true as const, data: result.data };
```

예시처럼 결과의 성공 여부와 payload를 연결하면 호출자가 각 분기의 타입과 처리 책임을 확인할 수 있어요.

## 3. 함께 변경될 코드를 함께 관리해요

- 함께 수정·삭제되는 코드는 한곳에서 파악할 수 있게 구성해요. 실제 파일 배치는 [저장소 구조](architecture.md#화면과-기능을-조립해요)를 따라요. [파일 배치 사례](https://frontend-fundamentals.com/code-quality/code/examples/code-directory.html)
- 함께 변경되어야 하는 정책값은 하나의 정의를 사용해 수정 누락을 예방해요. 두 값이 우연히 같아도 독립적인 정책이라면 각각의 의미를 보존해요. 완료 시점을 이벤트나 실제 Promise로 확인할 수 있다면 추측한 지연 시간에 의존할 필요가 있는지 검토해요. [매직 넘버와 응집도 사례](https://frontend-fundamentals.com/code-quality/code/examples/magic-number-cohesion.html)
- 폼의 독립적인 필드 검증은 필드 가까이에 둘 수 있어요. 제출 계약이나 여러 필드가 영향을 주는 검증은 폼 가까운 Zod 객체 스키마에서 관리해요. 단일 필드를 수정할 때 관련 검증도 함께 수정할 수 있는 위치를 선택해요. 실제 서비스 폼의 스키마와 UI는 기획·디자인·API 계약을 확인하고 작성해요. [폼 설계 사례](https://frontend-fundamentals.com/code-quality/code/examples/form-fields.html)

## 4. 변경이 퍼지는 범위를 줄여요

- Hook과 상태는 사용자 행동 및 실제 소비자가 필요한 계약을 중심으로 관리해요. Zustand 상태를 사용할 때는 필요한 값이나 행동만 선택하고 파생 가능한 값을 중복 저장하지 않도록 해요. 플랫폼의 내비게이션 계약과 TanStack Query 캐시, 컴포넌트 상태의 책임을 유지해요. [책임 분리 사례](https://frontend-fundamentals.com/code-quality/code/examples/use-page-state-coupling.html)
- 여러 코드가 겉으로 비슷해도 서로 다른 요구사항으로 수정될 가능성이 있으면 각 사용처에서 관리할 수 있어요. 반드시 함께 수정해야 한다는 근거가 생기거나 공통 계약이 정해지면 단일 정의 또는 공통 기능으로 옮겨요. 중복된 정책의 수정 누락 위험과 추상화가 만드는 의존성을 비교해요. [중복 코드 사례](https://frontend-fundamentals.com/code-quality/code/examples/use-bottom-sheet.html)
- 상위 컴포넌트가 하위 컴포넌트에 필요한 값을 전달하는 명확한 props 계약은 유지해요. 사용하지 않는 값을 전달만 하는 중간 컴포넌트가 여러 개 생기면 컴포넌트 합성 또는 `children`을 검토해요. 여러 하위 컴포넌트가 같은 지역 정보를 공유해야 하면 범위가 제한된 Context를 고려해요. Zustand는 실제 공유 클라이언트 상태에 사용하고 웹은 요청별 상태 생성 기준을 지켜요. [Props Drilling 사례](https://frontend-fundamentals.com/code-quality/code/examples/item-edit-modal.html)

예를 들어 화면이 조립한 `<Toolbar actions={<SaveButton onSave={save} />}>`처럼 필요한 UI를 전달하면 Toolbar가 버튼의 작업 상태와 저장 계약에 직접 의존할 필요가 줄어들어요. Button과 상위 호출자의 명확한 props 계약은 그대로 사용해요.

## 검사하고 리뷰해요

- 중첩 삼항을 검사하는 공통 AST 규칙과 다른 정적 분석 기준은 [공통 컨벤션](conventions.md#반복되는-실수를-정적-분석으로-예방해요)을 따라요.
- 이름, 로직의 의미, 상태의 책임, 폼 응집도와 공통화 여부는 변경 맥락을 보면서 코드 리뷰로 확인해요. 규칙 도입은 현재 코드의 정상 동작, 허용 사례 및 영향 범위를 검증한 뒤 판단해요.
- `strict-boolean-expressions`의 엄격한 옵션, 매직 넘버 전체 금지와 일괄적인 파일·함수 길이 제한은 실제 코드와 리뷰 경험을 바탕으로 적용 범위를 다시 검토할 수 있어요.

참고 자료는 [Frontend Fundamentals 코드 품질](https://frontend-fundamentals.com/code-quality/), [공식 사례 목록](https://github.com/toss/frontend-fundamentals/tree/main/fundamentals/code-quality/code/examples), [커뮤니티 토론 모음](https://frontend-fundamentals.com/code-quality/code/community/good-discussions.html)이에요.
