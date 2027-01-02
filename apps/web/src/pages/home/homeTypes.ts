export type PersonalAssignmentStatus =
  'notStarted' | 'inProgress' | 'overdue' | 'completed' | 'completedLate';

export type PersonalAssignment = {
  id: string;
  roleName: string;
  dateLabel: string;
  status: PersonalAssignmentStatus;
};

export type LeaderAssignment = {
  id: string;
  title: string;
  projectName: string;
  deadlineLabel: string;
  isDueToday: boolean;
  // '완료'와 '제출'을 나누는 기준이 정해지지 않아 표시할 문구를 데이터로 받아요.
  progressLabel: '완료' | '제출';
  submittedCount: number;
  memberCount: number;
};

export type MyTeam = {
  id: string;
  name: string;
  description: string;
  role: 'leader' | 'member';
  deadlineLabel: string;
  // 제출 요청이 없는 팀은 null이에요.
  submission: { submittedCount: number; memberCount: number } | null;
};
