export type HackathonStatus = "RECRUITING" | "TEAM_BUILDING" | "IN_PROGRESS" | "JUDGING" | "ENDED";
export type ParticipantStatus = "REGISTERED" | "CANCELED";
export type JoinRequestStatus = "PENDING" | "APPROVED" | "REJECTED" | "CANCELED";
export type TeamStatus = "FORMING" | "CONFIRMED" | "DISBANDED";
export type TeamMemberRole = "LEADER" | "MEMBER";

export type ApiResponse<T> = {
  success: boolean;
  data: T;
  message?: string;
};

export type Hackathon = {
  hackathonId: number;
  heldYear: number;
  heldSemester: number;
  eventRound: number;
  title: string;
  description?: string;
  location?: string;
  status: HackathonStatus;
  recruitStartsAt?: string;
  recruitEndsAt?: string;
  teamBuildingStartsAt?: string;
  teamBuildingEndsAt?: string;
  startsAt: string;
  endsAt: string;
  serverTime?: string;
};

export type Participant = {
  participantId: number;
  hackathonId: number;
  userId: number;
  userName: string;
  status: ParticipantStatus;
  registeredAt: string;
  canceledAt?: string;
};

export type TeamMember = {
  userId: number;
  userName: string;
  role: TeamMemberRole;
  joinedAt: string;
};

export type Team = {
  hackathonTeamId: number;
  hackathonId: number;
  name: string;
  topic?: string;
  description?: string;
  leaderId: number;
  leaderName: string;
  maxMembers?: number;
  memberCount: number;
  status: TeamStatus;
  members: TeamMember[];
};

export type JoinRequest = {
  joinRequestId: number;
  hackathonId: number;
  hackathonTeamId: number;
  teamName: string;
  userId: number;
  userName: string;
  status: JoinRequestStatus;
  message?: string;
  reviewedBy?: number;
  reviewedAt?: string;
};

export type Submission = {
  submissionId: number;
  hackathonId: number;
  teamId: number;
  teamName: string;
  projectName: string;
  summary: string;
  description?: string;
  githubUrl: string;
  deployUrl?: string;
  presentationFile?: string;
  techStacks: string[];
  createdAt: string;
  updatedAt: string;
};

export type SubmissionStatus = {
  hackathonTeamId: number;
  teamName: string;
  leaderId: number;
  leaderName: string;
  memberCount: number;
  submitted: boolean;
  submission: Submission | null;
};

export type Criterion = {
  criterionId: number;
  hackathonId: number;
  name: string;
  description?: string;
  maxScore: number;
  weight: number;
  displayOrder: number;
};

export type EvaluationSummary = {
  hackathonTeamId: number;
  teamName: string;
  averageTotalScore: number;
  totalScore: number;
  evaluationCount: number;
  criterionAverages: Array<{
    criterionId: number;
    criterionName: string;
    averageScore: number;
  }>;
};

export type Award = {
  awardId: number;
  hackathonId: number;
  hackathonTeamId: number;
  teamName: string;
  awardName: string;
  awardRank?: number;
};

export type ArchiveHackathonDetail = Hackathon & {
  participantCount: number;
  teamCount: number;
  submissionCount: number;
  awards: Award[];
};

export type ArchiveSubmissionDetail = Submission & {
  teamMembers: TeamMember[];
  awarded: boolean;
  awards: Award[];
};

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8080";

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...init?.headers
    },
    credentials: "include"
  });

  if (!response.ok) {
    throw new Error(`API request failed: ${response.status} ${path}`);
  }

  const body = (await response.json()) as ApiResponse<T>;
  return body.data;
}

export const hackathonApi = {
  /**
   * 해커톤 목록
   * GET /api/v1/hackathons?year=2026&semester=1&status=RECRUITING
   * 공개 API. 현재/과거 해커톤 목록 화면에서 사용합니다.
   */
  getHackathons: (params?: { year?: number; semester?: number; status?: HackathonStatus }) => {
    const search = new URLSearchParams();
    if (params?.year) search.set("year", String(params.year));
    if (params?.semester) search.set("semester", String(params.semester));
    if (params?.status) search.set("status", params.status);
    return request<Hackathon[]>(`/api/v1/hackathons?${search.toString()}`);
  },

  /**
   * 해커톤 상세/타이머
   * GET /api/v1/hackathons/{hackathonId}
   * 서버 시간 기반 타이머 계산에 `serverTime`, `startsAt`, `endsAt`을 사용합니다.
   */
  getHackathon: (hackathonId: number) => request<Hackathon>(`/api/v1/hackathons/${hackathonId}`),

  /**
   * 참가 신청
   * POST /api/v1/hackathons/{hackathonId}/participants/me
   * 로그인 사용자가 현재 학기 활동 부원 또는 staff_account 사용자일 때만 성공합니다.
   */
  registerParticipant: (hackathonId: number) =>
    request<Participant>(`/api/v1/hackathons/${hackathonId}/participants/me`, { method: "POST" }),

  /**
   * 내 참가 상태 조회
   * GET /api/v1/hackathons/{hackathonId}/participants/me
   * 참가 신청 버튼 상태, 팀 생성/가입 가능 여부 판단에 사용합니다.
   */
  getMyParticipant: (hackathonId: number) =>
    request<Participant>(`/api/v1/hackathons/${hackathonId}/participants/me`),

  /**
   * 팀 목록
   * GET /api/v1/hackathons/{hackathonId}/teams
   * 참가 등록자만 조회할 수 있습니다. 팀 탐색/가입 신청 화면에서 사용합니다.
   */
  getTeams: (hackathonId: number) => request<Team[]>(`/api/v1/hackathons/${hackathonId}/teams`),

  /**
   * 팀 생성
   * POST /api/v1/hackathons/{hackathonId}/teams
   * TEAM_BUILDING 상태에서 참가 등록자만 가능하며, 생성자는 자동으로 LEADER가 됩니다.
   */
  createTeam: (hackathonId: number, body: { name: string; topic?: string; description?: string; maxMembers?: number }) =>
    request<Team>(`/api/v1/hackathons/${hackathonId}/teams`, {
      method: "POST",
      body: JSON.stringify(body)
    }),

  /**
   * 팀 가입 신청
   * POST /api/v1/hackathons/{hackathonId}/teams/{teamId}/join-requests
   * 이미 팀이 있거나 대기 중인 가입 신청이 있으면 실패합니다.
   */
  createJoinRequest: (hackathonId: number, teamId: number, body: { message?: string }) =>
    request<JoinRequest>(`/api/v1/hackathons/${hackathonId}/teams/${teamId}/join-requests`, {
      method: "POST",
      body: JSON.stringify(body)
    }),

  /**
   * 팀 가입 신청 목록
   * GET /api/v1/hackathons/{hackathonId}/teams/{teamId}/join-requests?status=PENDING
   * 팀장만 조회할 수 있습니다.
   */
  getJoinRequests: (hackathonId: number, teamId: number, status?: JoinRequestStatus) =>
    request<JoinRequest[]>(
      `/api/v1/hackathons/${hackathonId}/teams/${teamId}/join-requests${status ? `?status=${status}` : ""}`
    ),

  /**
   * 팀 가입 승인/거절
   * PATCH /api/v1/hackathons/{hackathonId}/join-requests/{requestId}/approve
   * PATCH /api/v1/hackathons/{hackathonId}/join-requests/{requestId}/reject
   * 팀장만 처리할 수 있습니다.
   */
  reviewJoinRequest: (hackathonId: number, requestId: number, decision: "approve" | "reject") =>
    request<JoinRequest>(`/api/v1/hackathons/${hackathonId}/join-requests/${requestId}/${decision}`, {
      method: "PATCH"
    }),

  /**
   * 결과물 제출/수정
   * POST /api/v1/hackathons/{hackathonId}/teams/{teamId}/submission
   * PUT /api/v1/hackathons/{hackathonId}/teams/{teamId}/submission
   * multipart/form-data로 `request` JSON 파트와 선택 `presentation` 파일 파트를 보냅니다.
   */
  submitProject: (hackathonId: number, teamId: number, formData: FormData, method: "POST" | "PUT" = "POST") =>
    fetch(`${API_BASE_URL}/api/v1/hackathons/${hackathonId}/teams/${teamId}/submission`, {
      method,
      body: formData,
      credentials: "include"
    }).then((res) => res.json() as Promise<ApiResponse<Submission>>),

  /**
   * 운영진 제출 현황
   * GET /api/v1/admin/hackathons/{hackathonId}/submissions
   * 미제출 팀까지 포함합니다. 운영진 대시보드에서 사용합니다.
   */
  getSubmissionStatuses: (hackathonId: number) =>
    request<SubmissionStatus[]>(`/api/v1/admin/hackathons/${hackathonId}/submissions`),

  /**
   * 평가 기준 조회
   * GET /api/v1/hackathons/{hackathonId}/criteria
   * 심사 화면의 1~5점 객관식 항목을 렌더링할 때 사용합니다.
   */
  getCriteria: (hackathonId: number) => request<Criterion[]>(`/api/v1/hackathons/${hackathonId}/criteria`),

  /**
   * 평가 제출/수정
   * POST /api/v1/hackathons/{hackathonId}/teams/{teamId}/evaluations
   * PUT /api/v1/hackathons/{hackathonId}/teams/{teamId}/evaluations/me
   * 참가자는 본인 팀을 제외한 다른 팀만 평가할 수 있습니다.
   */
  submitEvaluation: (hackathonId: number, teamId: number, scores: Array<{ criterionId: number; score: number }>) =>
    request(`/api/v1/hackathons/${hackathonId}/teams/${teamId}/evaluations`, {
      method: "POST",
      body: JSON.stringify({ scores })
    }),

  /**
   * 평가 집계
   * GET /api/v1/admin/hackathons/{hackathonId}/evaluations/summary
   * 운영진 결과 선정 화면에서 사용합니다.
   */
  getEvaluationSummary: (hackathonId: number) =>
    request<EvaluationSummary[]>(`/api/v1/admin/hackathons/${hackathonId}/evaluations/summary`),

  /**
   * 수상 결과 등록
   * POST /api/v1/admin/hackathons/{hackathonId}/awards
   * `tb_hackathon_award`에 저장되며, 아카이브 수상 뱃지의 근거가 됩니다.
   */
  createAward: (hackathonId: number, body: { hackathonTeamId: number; awardName: string; awardRank?: number }) =>
    request<Award>(`/api/v1/admin/hackathons/${hackathonId}/awards`, {
      method: "POST",
      body: JSON.stringify(body)
    }),

  /**
   * 아카이브 해커톤 목록/상세
   * GET /api/v1/archive/hackathons
   * GET /api/v1/archive/hackathons/{hackathonId}
   * ENDED 상태인 해커톤만 노출합니다.
   */
  getArchiveHackathons: () => request<Hackathon[]>("/api/v1/archive/hackathons"),
  getArchiveHackathon: (hackathonId: number) =>
    request<ArchiveHackathonDetail>(`/api/v1/archive/hackathons/${hackathonId}`),

  /**
   * 아카이브 결과물 갤러리
   * GET /api/v1/archive/hackathons/{hackathonId}/submissions?search=...&tech_stack=...
   * 본체는 submission이고, 수상 표시는 award 데이터를 붙여서 처리합니다.
   */
  getArchiveSubmissions: (hackathonId: number, params?: { search?: string; techStack?: string }) => {
    const search = new URLSearchParams();
    if (params?.search) search.set("search", params.search);
    if (params?.techStack) search.set("tech_stack", params.techStack);
    return request<Submission[]>(`/api/v1/archive/hackathons/${hackathonId}/submissions?${search.toString()}`);
  },

  /**
   * 아카이브 결과물 상세
   * GET /api/v1/archive/submissions/{submissionId}
   * 팀원 목록, awarded boolean, awards 배열을 포함합니다.
   */
  getArchiveSubmission: (submissionId: number) =>
    request<ArchiveSubmissionDetail>(`/api/v1/archive/submissions/${submissionId}`)
};
