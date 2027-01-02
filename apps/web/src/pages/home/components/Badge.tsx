import styled from '@emotion/styled';
import type { ReactNode } from 'react';

type BadgeTone = 'neutral' | 'outline' | 'caution' | 'error' | 'success';

// 공통 Badge가 준비되면 교체할 임시 컴포넌트예요. 과제 상태나 팀 역할은 사용처에서 tone으로 바꿔 전달해요.
export function Badge({ tone, children }: { tone: BadgeTone; children: ReactNode }) {
  return (
    <Container className="eli-typo-label-medium" data-tone={tone}>
      {children}
    </Container>
  );
}

const Container = styled.span`
  box-sizing: border-box;
  flex: none;
  padding: var(--eli-layout-scale-2) var(--eli-layout-scale-3);
  border-radius: var(--eli-layout-scale-2);
  white-space: nowrap;

  &[data-tone='neutral'] {
    color: var(--eli-foreground-subtle);
    background: var(--eli-background-subtle);
  }

  &[data-tone='outline'] {
    color: var(--eli-foreground-subtle);
    background: var(--eli-background-default);
    box-shadow: inset 0 0 0 1px var(--eli-border-subtle);
  }

  &[data-tone='caution'] {
    color: var(--eli-foreground-caution);
    background: var(--eli-background-caution);
  }

  &[data-tone='error'] {
    color: var(--eli-foreground-error);
    background: var(--eli-background-error);
  }

  &[data-tone='success'] {
    color: var(--eli-foreground-success);
    background: var(--eli-background-success);
  }
`;
