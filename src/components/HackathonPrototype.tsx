"use client";

import { useMemo, useState } from "react";
import type { Hackathon, HackathonStatus, Submission, Team } from "@/lib/hackathon-api";
import { archiveHackathon, awards, currentHackathon, myParticipant, submissions, teams } from "@/lib/mock-data";

type TopNav = "hackathon" | "archive";
type MainStage = "BEFORE_CREATED" | "RECRUITING" | "WAITING_START" | "ACTIVE" | "ENDED";
type TimelineScenario = {
  id: string;
  label: string;
  helper: string;
  currentTime: Date;
  hackathon: Hackathon | null;
  viewerTeam: Team | null;
};

const timelineScenarios: TimelineScenario[] = [
  {
    id: "before-created",
    label: "생성 전",
    helper: "소개 페이지",
    currentTime: new Date("2026-04-20T12:00:00"),
    hackathon: null,
    viewerTeam: null
  },
  {
    id: "recruiting",
    label: "모집 중",
    helper: "모집 마감 타이머",
    currentTime: new Date("2026-05-10T13:00:00"),
    hackathon: {
      ...currentHackathon,
      status: "RECRUITING",
      serverTime: "2026-05-10T13:00:00"
    },
    viewerTeam: null
  },
  {
    id: "recruit-closed",
    label: "모집 마감",
    helper: "시작까지 대기",
    currentTime: new Date("2026-05-22T15:00:00"),
    hackathon: {
      ...currentHackathon,
      status: "TEAM_BUILDING",
      serverTime: "2026-05-22T15:00:00"
    },
    viewerTeam: null
  },
  {
    id: "active-no-team",
    label: "시작 후",
    helper: "팀 없음",
    currentTime: new Date("2026-05-25T14:30:00"),
    hackathon: {
      ...currentHackathon,
      status: "IN_PROGRESS",
      serverTime: "2026-05-25T14:30:00"
    },
    viewerTeam: null
  },
  {
    id: "active-with-team",
    label: "시작 후",
    helper: "팀 있음",
    currentTime: new Date("2026-05-25T14:30:00"),
    hackathon: {
      ...currentHackathon,
      status: "IN_PROGRESS",
      serverTime: "2026-05-25T14:30:00"
    },
    viewerTeam: teams[0]
  },
  {
    id: "ended",
    label: "종료",
    helper: "아카이브 유도",
    currentTime: new Date("2026-05-27T10:00:00"),
    hackathon: {
      ...currentHackathon,
      status: "ENDED",
      serverTime: "2026-05-27T10:00:00"
    },
    viewerTeam: teams[0]
  }
];

const statusLabel: Record<HackathonStatus, string> = {
  RECRUITING: "모집중",
  TEAM_BUILDING: "팀 구성",
  IN_PROGRESS: "진행중",
  JUDGING: "심사중",
  ENDED: "종료"
};

export function HackathonPrototype() {
  const [activeNav, setActiveNav] = useState<TopNav>("hackathon");
  const [scenarioId, setScenarioId] = useState(timelineScenarios[4].id);
  const [archiveSearch, setArchiveSearch] = useState("");
  const [selectedTech, setSelectedTech] = useState("전체");

  const scenario = timelineScenarios.find((item) => item.id === scenarioId) ?? timelineScenarios[0];
  const activeHackathon = scenario.hackathon;
  const viewerTeam = scenario.viewerTeam;
  const stage = getMainStage(activeHackathon, scenario.currentTime);
  const archiveTechStacks = useMemo(
    () => ["전체", ...Array.from(new Set(submissions.flatMap((submission) => submission.techStacks)))],
    []
  );
  const archiveSubmissions = submissions.filter((submission) => {
    const search = archiveSearch.trim().toLowerCase();
    const matchesSearch =
      search.length === 0 ||
      submission.projectName.toLowerCase().includes(search) ||
      submission.summary.toLowerCase().includes(search);
    const matchesTech = selectedTech === "전체" || submission.techStacks.includes(selectedTech);
    return matchesSearch && matchesTech;
  });

  return (
    <div className="app-shell">
      <header className="global-header">
        <div className="brand-block">
          <span className="brand-mark">FORIF</span>
          <strong>Hackathon</strong>
        </div>
        <nav className="main-nav" aria-label="해커톤 메뉴">
          <button className={activeNav === "hackathon" ? "active" : ""} type="button" onClick={() => setActiveNav("hackathon")}>
            해커톤
          </button>
          <button className={activeNav === "archive" ? "active" : ""} type="button" onClick={() => setActiveNav("archive")}>
            아카이브
          </button>
        </nav>
        <div className="user-chip">
          <span>{myParticipant.userName}</span>
        </div>
      </header>

      {activeNav === "hackathon" ? (
        <>
          <TimelineSwitcher selectedId={scenario.id} scenarios={timelineScenarios} onSelect={setScenarioId} />
          <HackathonMain
            hackathon={activeHackathon}
            stage={stage}
            viewerTeam={viewerTeam}
            currentTime={scenario.currentTime}
          />
        </>
      ) : (
        <ArchiveMain
          search={archiveSearch}
          onSearchChange={setArchiveSearch}
          selectedTech={selectedTech}
          onTechChange={setSelectedTech}
          techStacks={archiveTechStacks}
          submissions={archiveSubmissions}
        />
      )}
    </div>
  );
}

function TimelineSwitcher({
  selectedId,
  scenarios,
  onSelect
}: {
  selectedId: string;
  scenarios: TimelineScenario[];
  onSelect: (id: string) => void;
}) {
  return (
    <section className="timeline-switcher" aria-label="해커톤 타임라인 상황 선택">
      <div className="timeline-switcher-title">
        <span>타임라인 보기</span>
        <strong>상황별 화면 전환</strong>
      </div>
      <div className="timeline-buttons">
        {scenarios.map((scenario) => (
          <button
            key={scenario.id}
            className={selectedId === scenario.id ? "active" : ""}
            type="button"
            onClick={() => onSelect(scenario.id)}
          >
            <span>{scenario.label}</span>
            <small>{scenario.helper}</small>
          </button>
        ))}
      </div>
    </section>
  );
}

function HackathonMain({
  hackathon,
  stage,
  viewerTeam,
  currentTime
}: {
  hackathon: Hackathon | null;
  stage: MainStage;
  viewerTeam: Team | null;
  currentTime: Date;
}) {
  if (!hackathon || stage === "BEFORE_CREATED") {
    return <HackathonIntro />;
  }

  return (
    <>
      <TimerHero hackathon={hackathon} stage={stage} currentTime={currentTime} />
      <main className="page">
        <EventFacts hackathon={hackathon} />
        {stage === "RECRUITING" && <RecruitingMain hackathon={hackathon} />}
        {stage === "WAITING_START" && <WaitingStartMain hackathon={hackathon} />}
        {stage === "ACTIVE" && (
          <ActiveHackathonMain hackathon={hackathon} viewerTeam={viewerTeam} currentTime={currentTime} />
        )}
        {stage === "ENDED" && <EndedMain hackathon={hackathon} />}
      </main>
    </>
  );
}

function HackathonIntro() {
  return (
    <main className="page">
      <section className="intro-hero">
        <div>
          <p className="eyebrow">FORIF Hackathon</p>
          <h1>아이디어를 팀 프로젝트로 완성하는 하루</h1>
          <p>
            FORIF 해커톤은 학기 중 쌓은 기술과 관심사를 바탕으로 팀을 만들고, 짧은 시간 안에 문제 정의부터 결과물 발표까지
            경험하는 행사입니다.
          </p>
        </div>
        <div className="intro-panel">
          <span>모집 예정</span>
          <strong>다음 해커톤을 준비 중입니다</strong>
          <p>해커톤이 생성되면 이 영역은 모집 마감 타이머와 참가 신청 화면으로 바뀝니다.</p>
        </div>
      </section>
      <section className="plain-section">
        <h2>진행 방식</h2>
        <div className="process-grid">
          {["참가 신청", "팀 구성", "개발 및 제출", "상호 평가", "수상 및 아카이브"].map((item, index) => (
            <div className="process-step" key={item}>
              <span>{index + 1}</span>
              <strong>{item}</strong>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}

function TimerHero({
  hackathon,
  stage,
  currentTime
}: {
  hackathon: Hackathon;
  stage: MainStage;
  currentTime: Date;
}) {
  const countdownTarget = getCountdownTarget(hackathon, stage);
  const isEnded = stage === "ENDED";

  return (
    <section className="timer-hero">
      <div className="timer-hero-inner">
        <span className={`status-badge ${toneForStatus(hackathon.status)}`}>{statusLabel[hackathon.status]}</span>
        <h1 className="timer-hero-title">{hackathon.title}</h1>
        {isEnded ? (
          <p className="timer-hero-label">해커톤이 종료되었습니다</p>
        ) : (
          <>
            <p className="timer-hero-label">{countdownTarget.label}</p>
            <CountdownBlocks from={currentTime} to={new Date(countdownTarget.date)} />
            <p className="timer-hero-date">{formatDateTime(countdownTarget.date)}</p>
          </>
        )}
        <div className="scroll-hint" aria-hidden="true">
          <span>자세히 보기</span>
          <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
            <path d="M3.5 7l5.5 5.5L14.5 7" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
      </div>
    </section>
  );
}

function CountdownBlocks({ from, to }: { from: Date; to: Date }) {
  const diff = Math.max(to.getTime() - from.getTime(), 0);
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);

  const units: Array<{ value: number; label: string }> =
    days > 0
      ? [{ value: days, label: "일" }, { value: hours, label: "시간" }, { value: minutes, label: "분" }]
      : [{ value: hours, label: "시간" }, { value: minutes, label: "분" }];

  return (
    <div className="countdown-blocks">
      {units.map((unit, idx) => (
        <div key={unit.label} className="countdown-block-wrap">
          {idx > 0 && <span className="countdown-sep" aria-hidden="true">:</span>}
          <div className="countdown-block">
            <span className="countdown-value">{String(unit.value).padStart(2, "0")}</span>
            <span className="countdown-unit">{unit.label}</span>
          </div>
        </div>
      ))}
    </div>
  );
}

function EventFacts({ hackathon }: { hackathon: Hackathon }) {
  return (
    <div className="event-facts-bar">
      <Fact label="장소" value={hackathon.location ?? "-"} />
      <Fact label="회차" value={`${hackathon.heldYear}-${hackathon.heldSemester} / ${hackathon.eventRound}회`} />
      <Fact label="시작" value={formatDateTime(hackathon.startsAt)} />
      <Fact label="종료" value={formatDateTime(hackathon.endsAt)} />
    </div>
  );
}

function RecruitingMain({ hackathon }: { hackathon: Hackathon }) {
  return (
    <section className="split-layout">
      <div className="primary-panel">
        <p className="eyebrow">참가 신청</p>
        <h2>현재 학기 활동 부원이라면 누구나 신청할 수 있습니다</h2>
        <p>참가 신청이 끝나면 해커톤 시작 전까지 행사 안내와 준비 공지가 이 페이지에 표시됩니다.</p>
        <div className="action-row">
          {/* API: POST /api/v1/hackathons/{hackathonId}/participants/me */}
          <button className="primary-button" type="button">
            참가 신청
          </button>
          {/* API: GET /api/v1/hackathons/{hackathonId} */}
          <button className="secondary-button" type="button">
            일정 확인
          </button>
        </div>
      </div>
      <div className="side-panel">
        <h3>모집 기간</h3>
        <InfoRow label="시작" value={formatDateTime(hackathon.recruitStartsAt ?? hackathon.startsAt)} />
        <InfoRow label="마감" value={formatDateTime(hackathon.recruitEndsAt ?? hackathon.startsAt)} />
        <InfoRow label="참가 상태" value="신청 가능" />
      </div>
    </section>
  );
}

function WaitingStartMain({ hackathon }: { hackathon: Hackathon }) {
  return (
    <section className="split-layout">
      <div className="primary-panel">
        <p className="eyebrow">모집 마감</p>
        <h2>참가 신청이 마감되었습니다</h2>
        <p>해커톤이 시작되면 이 페이지에서 팀을 만들거나 다른 팀에 가입 신청할 수 있습니다.</p>
        <div className="notice-list">
          <Notice title="참가자 명단 확인" body="운영진이 참가자와 staff 계정을 기준으로 권한을 확인합니다." />
          <Notice title="팀 구성은 시작 후 진행" body="시작 이후 팀 모집 영역이 열리고 팀장 승인으로 팀이 구성됩니다." />
          <Notice title="제출은 팀 단위" body="팀장이 GitHub, 배포 URL, 발표자료를 구조화해서 제출합니다." />
        </div>
      </div>
      <div className="side-panel">
        <h3>시작 전 준비</h3>
        <InfoRow label="참가 등록" value="완료" />
        <InfoRow label="팀 구성" value="시작 전" />
        <InfoRow label="제출" value="시작 후 가능" />
        <InfoRow label="평가" value="심사중 상태에서 가능" />
      </div>
    </section>
  );
}

function ActiveHackathonMain({
  hackathon,
  viewerTeam,
  currentTime
}: {
  hackathon: Hackathon;
  viewerTeam: Team | null;
  currentTime: Date;
}) {
  return (
    <section className="active-layout">
      <div className="main-column">
        {viewerTeam ? (
          <TeamSubmissionPanel hackathon={hackathon} team={viewerTeam} currentTime={currentTime} />
        ) : (
          <TeamRecruitingPanel />
        )}
        <TeamStatusBoard viewerTeam={viewerTeam} />
      </div>
      <aside className="right-column">
        <LiveNotice />
        <SchedulePanel />
      </aside>
    </section>
  );
}

function TeamRecruitingPanel() {
  return (
    <section className="primary-panel">
      <div className="panel-heading">
        <div>
          <p className="eyebrow">팀 모집</p>
          <h2>팀을 만들거나 합류할 팀을 선택하세요</h2>
        </div>
        <span className="soft-count">{teams.length}팀 모집중</span>
      </div>
      <div className="team-list">
        {teams.map((team) => (
          <TeamRow key={team.hackathonTeamId} team={team} action="가입 신청" />
        ))}
      </div>
      <div className="action-row">
        {/* API: POST /api/v1/hackathons/{hackathonId}/teams */}
        <button className="primary-button" type="button">
          새 팀 만들기
        </button>
      </div>
    </section>
  );
}

function TeamSubmissionPanel({
  hackathon,
  team,
  currentTime
}: {
  hackathon: Hackathon;
  team: Team;
  currentTime: Date;
}) {
  const mySubmission = submissions.find((submission) => submission.teamId === team.hackathonTeamId);

  return (
    <section className="primary-panel">
      <div className="panel-heading">
        <div>
          <p className="eyebrow">내 팀</p>
          <h2>{team.name}</h2>
        </div>
        <span className="soft-count">
          {team.memberCount}/{team.maxMembers}명
        </span>
      </div>
      <p className="panel-copy">{team.description}</p>
      <div className="member-line">
        {team.members.map((member) => (
          <span key={member.userId}>{member.userName}</span>
        ))}
      </div>
      <div className="submission-box">
        <div>
          <p className="eyebrow">결과물 제출</p>
          <h3>{mySubmission?.projectName ?? "아직 제출 전입니다"}</h3>
          <p>{mySubmission?.summary ?? "프로젝트명, 한 줄 소개, GitHub, 배포 URL, 발표자료를 마감 전까지 제출합니다."}</p>
        </div>
        <div className="action-row">
          {/* API: POST /api/v1/hackathons/{hackathonId}/teams/{teamId}/submission */}
          {/* API: PUT /api/v1/hackathons/{hackathonId}/teams/{teamId}/submission */}
          <button className="primary-button" type="button">
            {mySubmission ? "제출 수정" : "제출하기"}
          </button>
        </div>
      </div>
      <div className="deadline-row">
        <InfoRow label="제출 마감" value={formatDateTime(hackathon.endsAt)} />
        <InfoRow label="남은 시간" value={getRemainingLabel(currentTime, new Date(hackathon.endsAt))} />
      </div>
    </section>
  );
}

function TeamStatusBoard({ viewerTeam }: { viewerTeam: Team | null }) {
  return (
    <section className="plain-section">
      <div className="panel-heading">
        <div>
          <p className="eyebrow">팀 현황</p>
          <h2>다른 팀 진행 상태</h2>
        </div>
        <span className="soft-count">{teams.length}팀</span>
      </div>
      <div className="status-table">
        <div className="status-table-head">
          <span>팀</span>
          <span>인원</span>
          <span>제출</span>
          <span>주제</span>
        </div>
        {teams.map((team) => {
          const submitted = submissions.some((submission) => submission.teamId === team.hackathonTeamId);
          return (
            <div className={viewerTeam?.hackathonTeamId === team.hackathonTeamId ? "status-row mine" : "status-row"} key={team.hackathonTeamId}>
              <strong>{team.name}</strong>
              <span>
                {team.memberCount}/{team.maxMembers}
              </span>
              <span className={submitted ? "text-green" : "text-muted"}>{submitted ? "제출 완료" : "진행 중"}</span>
              <span>{team.topic}</span>
            </div>
          );
        })}
      </div>
    </section>
  );
}

function EndedMain({ hackathon }: { hackathon: Hackathon }) {
  return (
    <section className="split-layout">
      <div className="primary-panel">
        <p className="eyebrow">종료</p>
        <h2>해커톤이 종료되었습니다</h2>
        <p>제출된 결과물은 아카이브에서 확인할 수 있고, 수상팀은 결과 발표 후 함께 표시됩니다.</p>
        <div className="action-row">
          <button className="primary-button" type="button">
            아카이브 보기
          </button>
        </div>
      </div>
      <div className="side-panel">
        <h3>결과 요약</h3>
        <InfoRow label="해커톤" value={hackathon.title} />
        <InfoRow label="제출작" value={`${submissions.length}개`} />
        <InfoRow label="수상팀" value={`${awards.length}팀`} />
      </div>
    </section>
  );
}

function ArchiveMain({
  search,
  onSearchChange,
  selectedTech,
  onTechChange,
  techStacks,
  submissions
}: {
  search: string;
  onSearchChange: (value: string) => void;
  selectedTech: string;
  onTechChange: (value: string) => void;
  techStacks: string[];
  submissions: Submission[];
}) {
  return (
    <main className="page">
      <section className="archive-header">
        <div>
          <p className="eyebrow">Archive</p>
          <h1>역대 해커톤 결과물</h1>
          <p>종료된 해커톤의 제출작을 모아보고, 수상팀은 뱃지로 구분합니다.</p>
        </div>
        <div className="archive-summary">
          <Fact label="해커톤" value={`${archiveHackathon.eventRound}회`} />
          <Fact label="제출작" value={`${archiveHackathon.submissionCount}개`} />
          <Fact label="수상팀" value={`${archiveHackathon.awards.length}팀`} />
        </div>
      </section>

      <section className="filter-bar">
        <label>
          검색
          <input value={search} onChange={(event) => onSearchChange(event.target.value)} placeholder="프로젝트명, 한 줄 소개" />
        </label>
        <label>
          기술 스택
          <select value={selectedTech} onChange={(event) => onTechChange(event.target.value)}>
            {techStacks.map((techStack) => (
              <option key={techStack}>{techStack}</option>
            ))}
          </select>
        </label>
      </section>

      <section className="project-grid">
        {submissions.map((submission) => {
          const award = awards.find((item) => item.hackathonTeamId === submission.teamId);
          return (
            <article className="project-card" key={submission.submissionId}>
              <div className="project-meta">
                <span>{submission.teamName}</span>
                {award && <b>{award.awardName}</b>}
              </div>
              <h2>{submission.projectName}</h2>
              <p>{submission.summary}</p>
              <div className="tag-line">
                {submission.techStacks.map((techStack) => (
                  <span key={techStack}>{techStack}</span>
                ))}
              </div>
              <div className="project-links">
                <a href={submission.githubUrl}>GitHub</a>
                {submission.deployUrl && <a href={submission.deployUrl}>배포</a>}
              </div>
            </article>
          );
        })}
      </section>
    </main>
  );
}

function TeamRow({ team, action }: { team: Team; action: string }) {
  return (
    <article className="team-row">
      <div>
        <strong>{team.name}</strong>
        <p>{team.topic}</p>
      </div>
      <span>
        {team.memberCount}/{team.maxMembers}
      </span>
      {/* API: POST /api/v1/hackathons/{hackathonId}/teams/{teamId}/join-requests */}
      <button className="secondary-button compact-button" type="button">
        {action}
      </button>
    </article>
  );
}

function LiveNotice() {
  return (
    <section className="side-panel">
      <h3>공지</h3>
      <div className="notice-list">
        <Notice title="팀 구성" body="팀장은 가입 신청을 확인하고 승인할 수 있습니다." />
        <Notice title="제출" body="결과물 제출은 팀장만 가능하며 마감 전까지 수정할 수 있습니다." />
        <Notice title="평가" body="심사 상태가 되면 본인 팀을 제외한 다른 팀을 평가합니다." />
      </div>
    </section>
  );
}

function SchedulePanel() {
  return (
    <section className="side-panel">
      <h3>타임라인</h3>
      <InfoRow label="팀 구성" value="진행 중" />
      <InfoRow label="개발" value="24시간" />
      <InfoRow label="제출" value="종료 전" />
      <InfoRow label="평가" value="제출 후" />
    </section>
  );
}

function Notice({ title, body }: { title: string; body: string }) {
  return (
    <article className="notice-item">
      <strong>{title}</strong>
      <p>{body}</p>
    </article>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="info-row">
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <div className="fact">
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}

function getMainStage(hackathon: Hackathon | null, currentTime: Date): MainStage {
  if (!hackathon) {
    return "BEFORE_CREATED";
  }

  if (hackathon.status === "ENDED") {
    return "ENDED";
  }

  const recruitEndsAt = hackathon.recruitEndsAt ? new Date(hackathon.recruitEndsAt) : null;
  const startsAt = new Date(hackathon.startsAt);

  if (recruitEndsAt && currentTime < recruitEndsAt) {
    return "RECRUITING";
  }

  if (currentTime < startsAt) {
    return "WAITING_START";
  }

  return "ACTIVE";
}

function getCountdownTarget(hackathon: Hackathon, stage: MainStage) {
  if (stage === "RECRUITING" && hackathon.recruitEndsAt) {
    return { label: "모집 마감까지", date: hackathon.recruitEndsAt };
  }
  if (stage === "WAITING_START") {
    return { label: "시작까지", date: hackathon.startsAt };
  }
  if (stage === "ACTIVE") {
    return { label: "제출 마감까지", date: hackathon.endsAt };
  }
  return { label: "종료", date: hackathon.endsAt };
}

function toneForStatus(status: HackathonStatus) {
  if (status === "RECRUITING") return "green";
  if (status === "IN_PROGRESS") return "red";
  if (status === "JUDGING") return "amber";
  if (status === "ENDED") return "muted";
  return "blue";
}

function getRemainingLabel(from: Date, to: Date) {
  const diff = Math.max(to.getTime() - from.getTime(), 0);
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);

  if (days > 0) {
    return `${days}일 ${hours}시간`;
  }
  return `${hours}시간 ${minutes}분`;
}

function formatDateTime(value: string) {
  return new Intl.DateTimeFormat("ko-KR", {
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit"
  }).format(new Date(value));
}
