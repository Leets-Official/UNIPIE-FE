import styled from '@emotion/styled';
import { leaderAssignments, myTeams, personalAssignments } from './homeMockData';
import { LeaderAssignmentSection } from './sections/LeaderAssignmentSection';
import { MyTeamSection } from './sections/MyTeamSection';
import { PersonalAssignmentSection } from './sections/PersonalAssignmentSection';

export function HomePage() {
  return (
    <Container>
      <h1>내 홈</h1>
      <AssignmentRow>
        <PersonalAssignmentSection assignments={personalAssignments} />
        <LeaderAssignmentSection assignments={leaderAssignments} />
      </AssignmentRow>
      <MyTeamSection teams={myTeams} />
    </Container>
  );
}

const Container = styled.div`
  position: relative;
  display: flex;
  flex-direction: column;
  align-self: start;
  gap: var(--eli-layout-scale-4);
  width: 100%;
  min-width: 0;

  /* 시안에 없는 페이지 제목은 보조 기술에만 제공해요. */
  > h1 {
    position: absolute;
    width: 1px;
    height: 1px;
    margin: 0;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
`;

const AssignmentRow = styled.div`
  display: flex;
  flex-direction: column;
  gap: var(--eli-layout-scale-4);

  @media (min-width: 1024px) {
    flex-direction: row;

    > * {
      flex: 1 1 0;
    }
  }
`;
