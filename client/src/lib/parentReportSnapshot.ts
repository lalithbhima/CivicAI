/**
 * Full progress-report snapshot for Parent Bridge — mirrors Settings PDF content.
 */

import {
  getActivityLog,
  getGradedAssignmentSeries,
  groupActivityByCategory,
  categoryLabel,
  isAiCategory,
  resolveGrade,
  type ActivityLogEntry,
  type GradedAssignmentSeries,
  type CategoryGroup,
} from "@/lib/activityLog";
import {
  getCurriculumProgressPercent,
  getCompletedLessonCount,
  totalCurriculumLessons,
  loadCurriculumProgress,
} from "@/lib/curriculumProgress";
import { loadMegaLevelProgress, MEGA_MAX_STARS } from "@/lib/megaLevelProgress";
import { getUnlockedBadges } from "@/lib/gameBadges";
import { getJournalEntries, type JournalEntry } from "@/lib/journalStorage";
import { getCredentialsState, getBadgeDefs } from "@/lib/credentialsStorage";
import { buildAutoPortfolio, type PortfolioItem } from "@/lib/portfolioStorage";
import { gradeLabel } from "@/lib/userProfile";
import { MEGA_TOTAL_LEVELS } from "@/data/civicMegaLevelData";

const MAX_ACTIVITY = 80;
const MAX_DETAIL = 2500;

export interface ParentReportSnapshot {
  generatedAt: string;
  studentName: string;
  gradeLevel: string;
  gradeLabelText: string;
  email?: string;
  locationLabel?: string;
  overview: {
    curriculumPercent: number;
    lessonsDone: number;
    lessonsTotal: number;
    megaLevelsDone: number;
    megaLevelsTotal: number;
    megaStars: number;
    megaStarsMax: number;
    activityCount: number;
    journalCount: number;
    credentialCount: number;
    gameBadges: string[];
  };
  gradedSeries: GradedAssignmentSeries[];
  categoryCounts: { category: string; label: string; count: number }[];
  activities: ActivityLogEntry[];
  journalEntries: Array<Pick<JournalEntry, "id" | "prompt" | "content" | "mood" | "createdAt">>;
  credentials: Array<{
    id: string;
    name: string;
    teacherVerified: boolean;
    aiVerified?: boolean;
    image?: string;
    earnedAt?: string;
    evidence?: string;
    aiScore?: number;
  }>;
  portfolio: Array<Pick<PortfolioItem, "id" | "kind" | "title" | "summary" | "createdAt" | "pinned">>;
  recentLessonIds: string[];
}

function trimEntry(e: ActivityLogEntry): ActivityLogEntry {
  const detail = (e.detail || "").slice(0, MAX_DETAIL);
  return {
    id: e.id,
    timestamp: e.timestamp,
    category: e.category,
    title: e.title,
    detail,
    grade: e.grade,
  };
}

export function buildParentReportSnapshot(opts: {
  userId?: string | null;
  studentName: string;
  gradeLevel?: string;
  email?: string;
  locationLabel?: string;
}): ParentReportSnapshot {
  const uid = opts.userId;
  const entries = getActivityLog(uid).slice(0, MAX_ACTIVITY).map(trimEntry);
  const mega = loadMegaLevelProgress();
  const curriculumPct = getCurriculumProgressPercent();
  const lessonsDone = getCompletedLessonCount();
  const lessonsTotal = totalCurriculumLessons();
  const progress = loadCurriculumProgress();
  const recentLessonIds = Object.keys(progress.completedLessons || {})
    .sort(
      (a, b) =>
        Date.parse(progress.completedLessons[b] || "") -
        Date.parse(progress.completedLessons[a] || ""),
    )
    .slice(0, 20);

  const journals = getJournalEntries()
    .slice(0, 30)
    .map((j) => ({
      id: j.id,
      prompt: j.prompt,
      content: (j.content || "").slice(0, 2000),
      mood: j.mood,
      createdAt: j.createdAt,
    }));

  const credState = getCredentialsState(uid);
  const defs = getBadgeDefs();
  const credentials = Object.values(credState.earned)
    .filter((p) => p.earned || p.completed || p.aiVerified || p.teacherVerified)
    .map((p) => {
      const def = defs.find((d) => d.id === p.badgeId);
      return {
        id: p.badgeId,
        name: def?.name || p.badgeId,
        teacherVerified: Boolean(p.teacherVerified),
        aiVerified: Boolean(p.aiVerified || p.verifyStatus === "verified"),
        image: def?.image,
        earnedAt: p.earnedAt,
        evidence: (p.evidence || p.evidenceNote || "").slice(0, 400),
        aiScore: p.aiScore,
      };
    });

  const portfolio = buildAutoPortfolio(uid)
    .sort((a, b) => {
      if (Boolean(a.pinned) !== Boolean(b.pinned)) return a.pinned ? -1 : 1;
      return (b.updatedAt || "").localeCompare(a.updatedAt || "");
    })
    .slice(0, 40)
    .map((i) => ({
      id: i.id,
      kind: i.kind,
      title: i.title,
      summary: (i.summary || "").slice(0, 280),
      createdAt: i.createdAt,
      pinned: i.pinned,
    }));

  const groups = groupActivityByCategory(entries);
  const categoryCounts = groups.map((g: CategoryGroup) => ({
    category: g.category,
    label: categoryLabel(g.category),
    count: g.entries.length,
  }));

  const badges = getUnlockedBadges(mega).map((b) => b.name);

  return {
    generatedAt: new Date().toISOString(),
    studentName: opts.studentName.trim() || "Student",
    gradeLevel: opts.gradeLevel || "",
    gradeLabelText: opts.gradeLevel ? gradeLabel(opts.gradeLevel) : "Grade not set",
    email: opts.email,
    locationLabel: opts.locationLabel,
    overview: {
      curriculumPercent: curriculumPct,
      lessonsDone,
      lessonsTotal,
      megaLevelsDone: mega.completedLevels.length,
      megaLevelsTotal: MEGA_TOTAL_LEVELS,
      megaStars: mega.totalStars,
      megaStarsMax: MEGA_MAX_STARS,
      activityCount: entries.length,
      journalCount: journals.length,
      credentialCount: credentials.length,
      gameBadges: badges,
    },
    gradedSeries: getGradedAssignmentSeries(entries).slice(0, 10),
    categoryCounts,
    activities: entries,
    journalEntries: journals,
    credentials,
    portfolio,
    recentLessonIds,
  };
}

export { isAiCategory, resolveGrade, categoryLabel };
