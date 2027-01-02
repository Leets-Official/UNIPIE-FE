import styled from '@emotion/styled';

// 공통 ProgressBar가 준비되면 교체할 임시 컴포넌트예요.
// 같은 수치를 사용처에서 글자로 표시하므로 막대는 보조 기술에서 제외해요.
export function ProgressBar({ value, max }: { value: number; max: number }) {
  const percent = max > 0 ? Math.min(Math.max((value / max) * 100, 0), 100) : 0;

  return (
    <Track aria-hidden="true">
      <Indicator style={{ width: `${percent}%` }} />
    </Track>
  );
}

const Track = styled.span`
  display: block;
  flex: none;
  width: 100px;
  height: var(--eli-layout-scale-2);
  overflow: hidden;
  border-radius: var(--eli-layout-scale-1);
  background: var(--eli-background-subtle);
`;

const Indicator = styled.span`
  display: block;
  height: 100%;
  border-radius: inherit;
  background: var(--eli-background-interaction-brand-default);
`;
