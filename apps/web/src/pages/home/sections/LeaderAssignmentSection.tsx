import styled from '@emotion/styled';
import { HomeCard } from '../components/HomeCard';
import { ProgressBar } from '../components/ProgressBar';
import type { LeaderAssignment } from '../homeTypes';

export function LeaderAssignmentSection({ assignments }: { assignments: LeaderAssignment[] }) {
  return (
    <HomeCard title="팀장 과제" description="미제출 팀원에게 마감 알림이 자동으로 가요.">
      <List role="list">
        {assignments.map((assignment) => (
          <Item key={assignment.id}>
            <Content>
              <Deadline className="eli-typo-label-large" data-due-today={assignment.isDueToday}>
                {assignment.deadlineLabel}
              </Deadline>
              <div>
                <Title className="eli-typo-heading-h4">{assignment.title}</Title>
                <p className="eli-typo-body-medium">{assignment.projectName}</p>
              </div>
            </Content>
            <Progress className="eli-typo-label-large">
              제출 {assignment.submittedCount}/{assignment.memberCount}
              <ProgressBar value={assignment.submittedCount} max={assignment.memberCount} />
            </Progress>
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
  flex-wrap: wrap;
  align-items: center;
  gap: var(--eli-layout-scale-2) var(--eli-layout-scale-4);
  color: var(--eli-foreground-default);
`;

const Content = styled.div`
  display: flex;
  flex: 1 1 12rem;
  flex-direction: column;
  gap: var(--eli-layout-scale-1);
  min-width: 0;
`;

const Deadline = styled.p`
  &[data-due-today='true'] {
    color: var(--eli-foreground-error);
  }
`;

const Title = styled.p`
  color: var(--eli-foreground-strong);
  font-size: var(--eli-size-20);
`;

const Progress = styled.div`
  display: flex;
  align-items: center;
  gap: var(--eli-layout-scale-2);
`;
