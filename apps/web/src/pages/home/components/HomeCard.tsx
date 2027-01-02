import styled from '@emotion/styled';
import { useId } from 'react';
import type { ReactNode } from 'react';

type HomeCardProps = {
  title: string;
  titleAside?: ReactNode;
  description?: string;
  children: ReactNode;
};

// 제목은 고정하고 내용이 길어지면 카드 안에서 스크롤해요.
export function HomeCard({ title, titleAside, description, children }: HomeCardProps) {
  const titleId = useId();

  return (
    <Card aria-labelledby={titleId}>
      <Header>
        <TitleRow>
          <h2 id={titleId} className="eli-typo-heading-h4">
            {title}
          </h2>
          {titleAside}
        </TitleRow>
        {description != null && <p className="eli-typo-label-large">{description}</p>}
      </Header>
      {/* 항목에 링크가 없어도 키보드로 스크롤할 수 있도록 포커스를 받아요. */}
      <ScrollArea role="group" aria-label={`${title} 목록`} tabIndex={0}>
        {children}
      </ScrollArea>
    </Card>
  );
}

const Card = styled.section`
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  gap: var(--eli-layout-scale-6);
  min-width: 0;
  padding: var(--eli-layout-scale-5);
  border-radius: var(--eli-layout-scale-2);
  color: var(--eli-foreground-strong);
  background: var(--eli-background-default);
  box-shadow: 0 3px 8px var(--eli-effect-shadow);
  overflow-wrap: anywhere;

  @media (min-width: 768px) {
    padding: var(--eli-layout-scale-8);
  }

  @media (min-width: 1024px) {
    min-height: 24rem;
  }

  h2,
  p,
  ul {
    margin: 0;
  }

  ul {
    padding: 0;
    list-style: none;
  }
`;

const Header = styled.div`
  display: flex;
  flex-direction: column;
  gap: var(--eli-layout-scale-2);
`;

const TitleRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--eli-layout-scale-2);
`;

// 시안의 개인 과제 5개가 스크롤 없이 보이는 높이예요.
const ScrollArea = styled.div`
  max-height: 16.5rem;
  overflow-y: auto;
`;
