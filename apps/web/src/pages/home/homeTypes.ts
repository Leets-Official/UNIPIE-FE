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
