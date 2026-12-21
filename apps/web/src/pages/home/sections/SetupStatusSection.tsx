import styled from '@emotion/styled';
import { Button } from '@/shared/ui/eli/button';

export function SetupStatusSection({
  confirmed,
  onConfirm,
}: {
  confirmed: boolean;
  onConfirm: () => void;
}) {
  return (
    <Section>
      <h1>Unipie</h1>
      <p aria-live="polite">{confirmed ? '실행을 확인했어요.' : '웹 개발 환경이 준비됐어요.'}</p>
      <Button icon={null} onClick={onConfirm}>
        실행 확인
      </Button>
    </Section>
  );
}

const Section = styled.section`
  display: grid;
  gap: 12px;
  text-align: center;

  h1,
  p {
    margin: 0;
  }
`;
