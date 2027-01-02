import styled from '@emotion/styled';
import { Badge } from '../components/Badge';
import { ChevronRightIcon } from '../components/ChevronRightIcon';
import { HomeCard } from '../components/HomeCard';
import { ProgressBar } from '../components/ProgressBar';
import type { MyTeam } from '../homeTypes';

export function MyTeamSection({ teams }: { teams: MyTeam[] }) {
  return (
    <HomeCard
      title="나의 팀"
      // 팀 목록 화면의 경로가 정해지면 Link로 바꿔요.
      titleAside={<SubtleText className="eli-typo-label-large">전체 보기</SubtleText>}
    >
      <List role="list">
        {teams.map(({ id, name, description, role, deadlineLabel, submission }) => (
          <Item key={id}>
            <Content>
              <Identity>
                <Badge tone={role === 'leader' ? 'neutral' : 'outline'}>
                  {role === 'leader' ? '팀장' : '팀원'}
                </Badge>
                <TeamText>
                  <Name className="eli-typo-heading-h4">{name}</Name>
                  <p className="eli-typo-body-medium">{description}</p>
                </TeamText>
              </Identity>
              <Status>
                <span className="eli-typo-body-medium">{deadlineLabel}</span>
                {submission === null ? (
                  <Submission>
                    <SubtleText className="eli-typo-body-medium">제출 요청 없음</SubtleText>
                  </Submission>
                ) : (
                  <Submission className="eli-typo-label-large">
                    제출 {submission.submittedCount}/{submission.memberCount}
                    <ProgressBar value={submission.submittedCount} max={submission.memberCount} />
                  </Submission>
                )}
              </Status>
            </Content>
            <ChevronRightIcon />
          </Item>
        ))}
      </List>
    </HomeCard>
  );
}

const List = styled.ul`
  display: flex;
  flex-direction: column;
  gap: var(--eli-layout-scale-6);
  margin: 0;
  padding: 0;
  list-style: none;
  overflow-wrap: anywhere;

  p {
    margin: 0;
  }
`;

const Item = styled.li`
  display: flex;
  align-items: center;
  gap: var(--eli-layout-scale-3);
  color: var(--eli-foreground-subtle);

  @media (min-width: 768px) {
    gap: var(--eli-layout-scale-6);
  }
`;

const Content = styled.div`
  display: flex;
  flex: 1;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--eli-layout-scale-2) var(--eli-layout-scale-6);
  min-width: 0;
  color: var(--eli-foreground-default);
`;

const Identity = styled.div`
  display: flex;
  flex: 1 1 14rem;
  align-items: center;
  gap: var(--eli-layout-scale-4);
  min-width: 0;
`;

const TeamText = styled.div`
  min-width: 0;
`;

const Name = styled.p`
  color: var(--eli-foreground-strong);
  font-size: var(--eli-size-20);
`;

const Status = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--eli-layout-scale-1) var(--eli-layout-scale-6);
`;

// 제출 현황의 글자 길이가 달라도 팀별 마감일의 시작 위치를 맞춰요.
const Submission = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  min-width: 10.75rem;
`;

const SubtleText = styled.span`
  color: var(--eli-foreground-subtle);
`;
