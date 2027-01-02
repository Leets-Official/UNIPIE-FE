import type { LeaderAssignment, MyTeam, PersonalAssignment } from './homeTypes';

// API 계약이 정해지기 전까지 시안의 내용을 표시하는 임시 데이터예요.
// 서버와 브라우저의 첫 렌더가 일치하도록 날짜는 계산하지 않고 고정 문구로 둬요.
export const personalAssignments: PersonalAssignment[] = [
  {
    id: 'personal-1',
    roleName: '브랜드 발표 초안',
    dateLabel: 'D-day · 오늘 23:59',
    status: 'inProgress',
  },
  {
    id: 'personal-2',
    roleName: '최종 발표 슬라이드',
    dateLabel: 'D-1 · 내일 23:59',
    status: 'notStarted',
  },
  { id: 'personal-3', roleName: '자료 조사', dateLabel: '12월 17일 마감', status: 'overdue' },
  {
    id: 'personal-4',
    roleName: '사용자 인터뷰 정리',
    dateLabel: '12월 17일 제출',
    status: 'completed',
  },
  {
    id: 'personal-5',
    roleName: '기획안 보완',
    dateLabel: '12월 18일 제출',
    status: 'completedLate',
  },
];

export const leaderAssignments: LeaderAssignment[] = [
  {
    id: 'leader-1',
    title: '브랜드 발표 초안',
    projectName: '브랜드 리서치 프로젝트',
    deadlineLabel: '오늘 23:59 마감',
    isDueToday: true,
    progressLabel: '완료',
    submittedCount: 1,
    memberCount: 4,
  },
  {
    id: 'leader-2',
    title: '브랜드 발표 초안',
    projectName: '브랜드 리서치 프로젝트',
    deadlineLabel: '12월 31일 23:59 마감',
    isDueToday: false,
    progressLabel: '제출',
    submittedCount: 4,
    memberCount: 4,
  },
];

export const myTeams: MyTeam[] = [
  {
    id: 'team-1',
    name: '브랜드 발표 초안',
    description: '브랜드 리서치 프로젝트',
    role: 'leader',
    deadlineLabel: '12월 29일 마감',
    submission: { submittedCount: 1, memberCount: 4 },
  },
  {
    id: 'team-2',
    name: '서비스 디자인 스튜디오',
    description: '서비스 디자인',
    role: 'member',
    deadlineLabel: '12월 29일 마감',
    submission: { submittedCount: 0, memberCount: 4 },
  },
  {
    id: 'team-3',
    name: '콘텐츠 전략 프로젝트',
    description: '콘텐츠 기획',
    role: 'leader',
    deadlineLabel: '12월 29일 마감',
    submission: null,
  },
];
