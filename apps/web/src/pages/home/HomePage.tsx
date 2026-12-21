import styled from '@emotion/styled';
import { SetupStatusSection } from './sections/SetupStatusSection';

export function HomePage({ confirmed, onConfirm }: { confirmed: boolean; onConfirm: () => void }) {
  return (
    <Main>
      <SetupStatusSection confirmed={confirmed} onConfirm={onConfirm} />
    </Main>
  );
}

const Main = styled.main`
  min-height: 100dvh;
  display: grid;
  place-items: center;
  padding: 24px;
  box-sizing: border-box;
`;
