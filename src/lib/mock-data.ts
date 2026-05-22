import type {
  ArchiveHackathonDetail,
  ArchiveSubmissionDetail,
  Award,
  Criterion,
  EvaluationSummary,
  Hackathon,
  JoinRequest,
  Participant,
  Submission,
  SubmissionStatus,
  Team
} from "./hackathon-api";

export const currentHackathon: Hackathon = {
  hackathonId: 12,
  heldYear: 2026,
  heldSemester: 1,
  eventRound: 7,
  title: "FORIF 2026-1 해커톤",
  description: "학기 프로젝트를 24시간 안에 기획, 구현, 발표하는 FORIF 정기 해커톤",
  location: "HIT 6층 오픈랩",
  status: "TEAM_BUILDING",
  recruitStartsAt: "2026-05-01T10:00:00",
  recruitEndsAt: "2026-05-18T23:59:00",
  teamBuildingStartsAt: "2026-05-19T10:00:00",
  teamBuildingEndsAt: "2026-05-24T18:00:00",
  startsAt: "2026-05-25T10:00:00",
  endsAt: "2026-05-26T10:00:00",
  serverTime: "2026-05-22T15:00:00"
};

export const myParticipant: Participant = {
  participantId: 41,
  hackathonId: 12,
  userId: 1001,
  userName: "김포리",
  status: "REGISTERED",
  registeredAt: "2026-05-02T12:30:00"
};

export const teams: Team[] = [
  {
    hackathonTeamId: 201,
    hackathonId: 12,
    name: "Null Pointer",
    topic: "스터디 출결 자동화",
    description: "스터디 운영진의 반복 업무를 줄이는 출결, 리마인드, 통계 자동화 도구",
    leaderId: 1002,
    leaderName: "이도윤",
    maxMembers: 4,
    memberCount: 3,
    status: "FORMING",
    members: [
      { userId: 1002, userName: "이도윤", role: "LEADER", joinedAt: "2026-05-19T11:10:00" },
      { userId: 1003, userName: "박서연", role: "MEMBER", joinedAt: "2026-05-19T13:20:00" },
      { userId: 1004, userName: "최민준", role: "MEMBER", joinedAt: "2026-05-20T09:05:00" }
    ]
  },
  {
    hackathonTeamId: 202,
    hackathonId: 12,
    name: "Merge Ready",
    topic: "동아리 프로젝트 아카이브",
    description: "해커톤, 스터디, 프로젝트 결과물을 보기 좋게 모아주는 FORIF 아카이브",
    leaderId: 1005,
    leaderName: "정하린",
    maxMembers: 5,
    memberCount: 4,
    status: "FORMING",
    members: [
      { userId: 1005, userName: "정하린", role: "LEADER", joinedAt: "2026-05-19T12:00:00" },
      { userId: 1006, userName: "문지호", role: "MEMBER", joinedAt: "2026-05-19T15:24:00" },
      { userId: 1007, userName: "오유진", role: "MEMBER", joinedAt: "2026-05-20T18:31:00" },
      { userId: 1008, userName: "한서준", role: "MEMBER", joinedAt: "2026-05-21T10:10:00" }
    ]
  },
  {
    hackathonTeamId: 203,
    hackathonId: 12,
    name: "Hotfix Heroes",
    topic: "멘토링 큐 관리",
    description: "해커톤 당일 멘토링 신청, 대기열, 배정 현황을 한 화면에서 관리",
    leaderId: 1009,
    leaderName: "강민서",
    maxMembers: 4,
    memberCount: 2,
    status: "FORMING",
    members: [
      { userId: 1009, userName: "강민서", role: "LEADER", joinedAt: "2026-05-19T16:11:00" },
      { userId: 1010, userName: "윤지안", role: "MEMBER", joinedAt: "2026-05-20T17:45:00" }
    ]
  }
];

export const joinRequests: JoinRequest[] = [
  {
    joinRequestId: 701,
    hackathonId: 12,
    hackathonTeamId: 201,
    teamName: "Null Pointer",
    userId: 1011,
    userName: "배수빈",
    status: "PENDING",
    message: "백엔드 API와 배포 경험이 있습니다."
  },
  {
    joinRequestId: 702,
    hackathonId: 12,
    hackathonTeamId: 201,
    teamName: "Null Pointer",
    userId: 1012,
    userName: "임준호",
    status: "PENDING",
    message: "프론트 UI 구현과 발표자료 정리를 맡을 수 있습니다."
  }
];

export const submissions: Submission[] = [
  {
    submissionId: 501,
    hackathonId: 12,
    teamId: 201,
    teamName: "Null Pointer",
    projectName: "Attendly",
    summary: "스터디 출석과 리마인드를 자동화하는 운영 도구",
    description: "운영진이 매주 처리하던 출석 확인, 지각 기록, 공지 리마인드를 하나로 묶었습니다.",
    githubUrl: "https://github.com/forif/attendly",
    deployUrl: "https://attendly.example.com",
    presentationFile: "presentation/attendly.pdf",
    techStacks: ["Next.js", "Spring Boot", "MySQL"],
    createdAt: "2026-05-26T09:20:00",
    updatedAt: "2026-05-26T09:41:00"
  },
  {
    submissionId: 502,
    hackathonId: 12,
    teamId: 202,
    teamName: "Merge Ready",
    projectName: "FORIF Vault",
    summary: "역대 프로젝트를 카드와 검색으로 탐색하는 아카이브",
    description: "해커톤 수상작과 스터디 결과물을 학기별로 탐색할 수 있게 만들었습니다.",
    githubUrl: "https://github.com/forif/vault",
    deployUrl: "https://vault.example.com",
    presentationFile: "presentation/vault.pdf",
    techStacks: ["Next.js", "PostgreSQL"],
    createdAt: "2026-05-26T09:10:00",
    updatedAt: "2026-05-26T09:55:00"
  }
];

export const submissionStatuses: SubmissionStatus[] = [
  {
    hackathonTeamId: 201,
    teamName: "Null Pointer",
    leaderId: 1002,
    leaderName: "이도윤",
    memberCount: 3,
    submitted: true,
    submission: submissions[0]
  },
  {
    hackathonTeamId: 202,
    teamName: "Merge Ready",
    leaderId: 1005,
    leaderName: "정하린",
    memberCount: 4,
    submitted: true,
    submission: submissions[1]
  },
  {
    hackathonTeamId: 203,
    teamName: "Hotfix Heroes",
    leaderId: 1009,
    leaderName: "강민서",
    memberCount: 2,
    submitted: false,
    submission: null
  }
];

export const criteria: Criterion[] = [
  { criterionId: 1, hackathonId: 12, name: "창의성", maxScore: 5, weight: 1, displayOrder: 1 },
  { criterionId: 2, hackathonId: 12, name: "완성도", maxScore: 5, weight: 1, displayOrder: 2 },
  { criterionId: 3, hackathonId: 12, name: "기술성", maxScore: 5, weight: 1, displayOrder: 3 },
  { criterionId: 4, hackathonId: 12, name: "발표 전달력", maxScore: 5, weight: 1, displayOrder: 4 }
];

export const evaluationSummary: EvaluationSummary[] = [
  {
    hackathonTeamId: 202,
    teamName: "Merge Ready",
    averageTotalScore: 18.25,
    totalScore: 73,
    evaluationCount: 4,
    criterionAverages: [
      { criterionId: 1, criterionName: "창의성", averageScore: 4.75 },
      { criterionId: 2, criterionName: "완성도", averageScore: 4.5 },
      { criterionId: 3, criterionName: "기술성", averageScore: 4.5 },
      { criterionId: 4, criterionName: "발표 전달력", averageScore: 4.5 }
    ]
  },
  {
    hackathonTeamId: 201,
    teamName: "Null Pointer",
    averageTotalScore: 17.5,
    totalScore: 70,
    evaluationCount: 4,
    criterionAverages: [
      { criterionId: 1, criterionName: "창의성", averageScore: 4.25 },
      { criterionId: 2, criterionName: "완성도", averageScore: 4.5 },
      { criterionId: 3, criterionName: "기술성", averageScore: 4.25 },
      { criterionId: 4, criterionName: "발표 전달력", averageScore: 4.5 }
    ]
  }
];

export const awards: Award[] = [
  { awardId: 901, hackathonId: 12, hackathonTeamId: 202, teamName: "Merge Ready", awardName: "대상", awardRank: 1 },
  { awardId: 902, hackathonId: 12, hackathonTeamId: 201, teamName: "Null Pointer", awardName: "최우수상", awardRank: 2 }
];

export const archiveHackathon: ArchiveHackathonDetail = {
  ...currentHackathon,
  status: "ENDED",
  participantCount: 38,
  teamCount: 10,
  submissionCount: 9,
  awards
};

export const archiveSubmissionDetail: ArchiveSubmissionDetail = {
  ...submissions[1],
  teamMembers: teams[1].members,
  awarded: true,
  awards: [awards[0]]
};
