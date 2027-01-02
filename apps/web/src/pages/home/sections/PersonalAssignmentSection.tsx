import styled from '@emotion/styled';
import type { ComponentProps } from 'react';
import { Badge } from '../components/Badge';
import { ChevronRightIcon } from '../components/ChevronRightIcon';
import { HomeCard } from '../components/HomeCard';
import type { PersonalAssignment, PersonalAssignmentStatus } from '../homeTypes';

const statusBadges: Record<
  PersonalAssignmentStatus,
  { label: string; tone: ComponentProps<typeof Badge>['tone'] }
> = {
  notStarted: { label: '시작 전', tone: 'neutral' },
  inProgress: { label: '진행 중', tone: 'caution' },
  overdue: { label: '마감 지남', tone: 'error' },
  completed: { label: '완료', tone: 'success' },
  completedLate: { label: '지각 완료', tone: 'caution' },
};

export function PersonalAssignmentSection({ assignments }: { assignments: PersonalAssignment[] }) {
  const completedCount = assignments.filter(
    ({ status }) => status === 'completed' || status === 'completedLate',
  ).length;
  const remainingCount = assignments.length - completedCount;

  return (
    <HomeCard
      title="개인 과제"
      description={`진행할 역할 ${remainingCount}개 · 완료된 역할 ${completedCount}개`}
    >
      <List role="list">
        {assignments.map(({ id, roleName, dateLabel, status }) => (
          <Item key={id}>
            <Content>
              <p className="eli-typo-label-large">{roleName}</p>
              <DateText className="eli-typo-body-small" data-overdue={status === 'overdue'}>
                {dateLabel}
              </DateText>
            </Content>
            <Badge tone={statusBadges[status].tone}>{statusBadges[status].label}</Badge>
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
  gap: var(--eli-layout-scale-2);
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
  flex-direction: column;
  gap: var(--eli-layout-scale-1);
  min-width: 0;
  color: var(--eli-foreground-strong);
`;

const DateText = styled.p`
  color: var(--eli-foreground-default);

  &[data-overdue='true'] {
    color: var(--eli-foreground-error);
  }
`;
