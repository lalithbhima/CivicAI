export interface GradeInfo {
  /** Number of correct answers */
  correct: number;
  /** Total graded questions */
  total: number;
  /** Stable id so retakes of the same quiz share one graph */
  assignmentKey: string;
  /** Human label for the graph title */
  assignmentLabel: string;
}

export interface ActivityLogEntry {
  id: string;
  timestamp: string;
  category: string;
  title: string;
  /** Full text record — like a .txt log line block */
  detail: string;
  /** Present only for graded work (quizzes, matching, game levels) */
  grade?: GradeInfo;
}

export interface ScoreProgressPoint {
  date: string;
  label: string;
  correct: number;
  total: number;
  percent: number;
  timestamp: string;
}

export interface GradedAssignmentSeries {
  key: string;
  label: string;
  category: string;
  points: ScoreProgressPoint[];
}

export interface CategoryGroup {
  category: string;
  label: string;
  entries: ActivityLogEntry[];
}

const STORAGE_PREFIX = "civicai-activity-log";
const MAX_ENTRIES = 500;
const SEP = "============================================================";
const THIN = "------------------------------------------------------------";

/** Categories that are AI interactions — list only, never progress graphs */
export const AI_CATEGORIES = new Set(["ai-chat", "ai-tool", "think-deeper", "ai-judging"]);

/** Friendly labels for known activity categories */
export const CATEGORY_LABELS: Record<string, string> = {
  "ai-chat": "AI Chat",
  "ai-tool": "AI Tools",
  "ai-judging": "Judging Simulation",
  "think-deeper": "Think Deeper",
  "ai-interactions": "AI Interactions",
  curriculum: "Curriculum",
  journal: "Journal",
  qr: "QR Codes",
  "mega-level": "Civic Quest / Games",
  games: "Games",
  funding: "Funding",
  connections: "Connections",
  housing: "Housing Opportunities",
  news: "News",
  other: "Other",
};

export function categoryLabel(category: string): string {
  const key = (category || "other").toLowerCase().trim();
  return CATEGORY_LABELS[key] || titleCase(category || "Other");
}

export function isAiCategory(category: string): boolean {
  return AI_CATEGORIES.has((category || "").toLowerCase().trim());
}

function titleCase(s: string): string {
  return s
    .replace(/[-_]/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

function storageKey(userId?: string | null): string {
  return `${STORAGE_PREFIX}-${userId || "guest"}`;
}

function makeId(): string {
  return `log-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

function dayKey(iso: string): string {
  try {
    return new Date(iso).toISOString().slice(0, 10);
  } catch {
    return iso.slice(0, 10);
  }
}

function dayLabel(isoDay: string): string {
  try {
    const d = new Date(`${isoDay}T12:00:00`);
    return d.toLocaleDateString(undefined, { month: "short", day: "numeric" });
  } catch {
    return isoDay;
  }
}

export function getActivityLog(userId?: string | null): ActivityLogEntry[] {
  try {
    const raw = localStorage.getItem(storageKey(userId));
    if (!raw) return [];
    const parsed = JSON.parse(raw) as ActivityLogEntry[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function logActivity(
  entry: Omit<ActivityLogEntry, "id" | "timestamp">,
  userId?: string | null,
): ActivityLogEntry {
  const full: ActivityLogEntry = {
    id: makeId(),
    timestamp: new Date().toISOString(),
    category: (entry.category || "other").toLowerCase().trim(),
    title: entry.title,
    detail: entry.detail,
    ...(entry.grade ? { grade: entry.grade } : {}),
  };

  const list = [full, ...getActivityLog(userId)].slice(0, MAX_ENTRIES);
  localStorage.setItem(storageKey(userId), JSON.stringify(list));
  return full;
}

/** Group newest-first entries into category buckets (sorted by most recent activity). */
export function groupActivityByCategory(entries: ActivityLogEntry[]): CategoryGroup[] {
  const map = new Map<string, ActivityLogEntry[]>();
  for (const e of entries) {
    const key = (e.category || "other").toLowerCase().trim();
    const list = map.get(key) || [];
    list.push(e);
    map.set(key, list);
  }

  return [...map.entries()]
    .map(([category, list]) => ({
      category,
      label: categoryLabel(category),
      entries: list,
    }))
    .sort((a, b) => {
      const aT = a.entries[0]?.timestamp || "";
      const bT = b.entries[0]?.timestamp || "";
      return bT.localeCompare(aT);
    });
}

/** Pull grade from structured field or legacy title/detail text like "(1/8)" or "Stars: 2/3". */
export function resolveGrade(entry: ActivityLogEntry): GradeInfo | null {
  if (entry.grade && entry.grade.total > 0) {
    return entry.grade;
  }
  if (isAiCategory(entry.category)) return null;

  const blob = `${entry.title}\n${entry.detail}`;
  const slash = blob.match(/(?:quiz checked|matching checked|score|correct)[^\d]*(\d+)\s*\/\s*(\d+)/i)
    || blob.match(/\((\d+)\s*\/\s*(\d+)\)/);
  if (slash) {
    const correct = Number(slash[1]);
    const total = Number(slash[2]);
    if (total > 0 && correct >= 0 && correct <= total) {
      return {
        correct,
        total,
        assignmentKey: inferAssignmentKey(entry),
        assignmentLabel: inferAssignmentLabel(entry),
      };
    }
  }

  const stars = blob.match(/stars?:\s*(\d+)\s*\/\s*(\d+)/i);
  if (stars && (entry.category === "mega-level" || entry.category === "games")) {
    const correct = Number(stars[1]);
    const total = Number(stars[2]);
    if (total > 0) {
      return {
        correct,
        total,
        assignmentKey: inferAssignmentKey(entry),
        assignmentLabel: inferAssignmentLabel(entry),
      };
    }
  }

  return null;
}

function inferAssignmentKey(entry: ActivityLogEntry): string {
  const lesson = entry.detail.match(/Lesson:\s*(.+)/i)?.[1]?.trim();
  const module = entry.detail.match(/Module:\s*(.+)/i)?.[1]?.trim();
  const activity = entry.detail.match(/Activity:\s*(.+)/i)?.[1]?.trim();
  if (lesson) return `${entry.category}:${lesson}:${activity || "graded"}`;
  const level = entry.title.match(/level\s+(\d+)/i);
  if (level) return `mega-level:${level[1]}`;
  return `${entry.category}:${normalizeAssignmentTitle(entry.title)}`;
}

function inferAssignmentLabel(entry: ActivityLogEntry): string {
  // "Government Action Quiz — Quiz checked (1/8)" → "Government Action Quiz"
  const beforeDash = entry.title.split("—")[0]?.trim() || entry.title;
  return beforeDash.replace(/\s*\(\d+\s*\/\s*\d+\)\s*$/, "").trim() || entry.title;
}

function normalizeAssignmentTitle(title: string): string {
  return title
    .toLowerCase()
    .replace(/\s*—\s*.*$/, "")
    .replace(/\(\d+\s*\/\s*\d+\)/g, "")
    .replace(/\s+/g, "-")
    .replace(/[^a-z0-9-]/g, "")
    .slice(0, 64);
}

export function isGradedEntry(entry: ActivityLogEntry): boolean {
  return resolveGrade(entry) != null;
}

/**
 * One series per graded assignment (same quiz/level retaken over time).
 * Y values = correct answers (and percent) — not attempt counts.
 */
export function getGradedAssignmentSeries(
  entries: ActivityLogEntry[],
  categoryFilter?: string | null,
): GradedAssignmentSeries[] {
  const map = new Map<string, GradedAssignmentSeries>();

  for (const entry of entries) {
    if (isAiCategory(entry.category)) continue;
    if (categoryFilter && categoryFilter !== "all" && categoryFilter !== "graded") {
      if ((entry.category || "other").toLowerCase() !== categoryFilter.toLowerCase()) continue;
    }
    const grade = resolveGrade(entry);
    if (!grade) continue;

    const key = grade.assignmentKey;
    let series = map.get(key);
    if (!series) {
      series = {
        key,
        label: grade.assignmentLabel,
        category: entry.category,
        points: [],
      };
      map.set(key, series);
    }
    const percent = Math.round((grade.correct / grade.total) * 100);
    series.points.push({
      date: dayKey(entry.timestamp),
      label: dayLabel(dayKey(entry.timestamp)),
      correct: grade.correct,
      total: grade.total,
      percent,
      timestamp: entry.timestamp,
    });
  }

  // Chronological points; keep series with at least 1 graded attempt
  const out = [...map.values()].map((s) => ({
    ...s,
    points: [...s.points].sort((a, b) => a.timestamp.localeCompare(b.timestamp)),
  }));

  // Prefer series with multiple attempts, then by most recent
  return out.sort((a, b) => {
    if (b.points.length !== a.points.length) return b.points.length - a.points.length;
    const aT = a.points[a.points.length - 1]?.timestamp || "";
    const bT = b.points[b.points.length - 1]?.timestamp || "";
    return bT.localeCompare(aT);
  });
}

export function formatLogEntryAsTxt(entry: ActivityLogEntry): string {
  const when = new Date(entry.timestamp).toLocaleString();
  const grade = resolveGrade(entry);
  const lines = [
    `[${when}]`,
    `Category: ${categoryLabel(entry.category)}`,
    `Title: ${entry.title}`,
  ];
  if (grade) {
    lines.push(`Score: ${grade.correct}/${grade.total} correct (${Math.round((grade.correct / grade.total) * 100)}%)`);
  }
  lines.push(THIN, entry.detail.trim() || "(no detail)", SEP);
  return lines.join("\n");
}

export interface ActivityLogExportMeta {
  studentName?: string;
  gradeLevel?: string;
  gradeLabel?: string;
  email?: string;
}

function studentHeaderLines(meta?: ActivityLogExportMeta): string[] {
  const name = meta?.studentName?.trim() || "Student";
  const grade =
    meta?.gradeLabel?.trim() ||
    (meta?.gradeLevel?.trim() ? `Grade ${meta.gradeLevel.trim()}` : "Grade not set");
  const lines = [`Student: ${name}`, `Grade: ${grade}`];
  if (meta?.email?.trim()) lines.push(`Email: ${meta.email.trim()}`);
  return lines;
}

/** Build a category-separated .txt archive with clear ========== dividers. */
export function exportActivityLogAsTxt(
  userId?: string | null,
  meta?: ActivityLogExportMeta,
): string {
  const entries = getActivityLog(userId);
  const studentBlock = studentHeaderLines(meta);
  if (!entries.length) {
    return [
      "CIVICAI Activity Log",
      `Exported: ${new Date().toLocaleString()}`,
      ...studentBlock,
      `User: ${userId || "guest"}`,
      SEP,
      "",
      "No activity recorded yet.",
      "",
      SEP,
    ].join("\n");
  }

  const groups = groupActivityByCategory(entries);
  const graded = getGradedAssignmentSeries(entries);
  const lines: string[] = [
    "CIVICAI Activity Log",
    `Exported: ${new Date().toLocaleString()}`,
    ...studentBlock,
    `User: ${userId || "guest"}`,
    `Total entries: ${entries.length}`,
    `Categories: ${groups.length}`,
    SEP,
    "",
    "TABLE OF CONTENTS",
    THIN,
    ...groups.map(
      (g, i) =>
        `${i + 1}. ${g.label}  (${g.entries.length} entr${g.entries.length === 1 ? "y" : "ies"})`,
    ),
    "",
  ];

  if (graded.length) {
    lines.push("GRADED SCORE PROGRESS (correct answers over time)");
    lines.push(THIN);
    for (const s of graded) {
      lines.push(`${s.label}:`);
      for (const p of s.points) {
        lines.push(`  ${p.date}  |  ${p.correct}/${p.total} correct  |  ${p.percent}%`);
      }
    }
    lines.push("");
  }

  lines.push(SEP, "");

  for (const group of groups) {
    lines.push(`========== CATEGORY: ${group.label.toUpperCase()} ==========`);
    lines.push(`Entries in this category: ${group.entries.length}`);
    if (isAiCategory(group.category)) {
      lines.push("(AI interactions — listed only; not scored on progress graphs)");
    }
    lines.push(SEP);
    lines.push("");

    const chronological = [...group.entries].sort((a, b) => a.timestamp.localeCompare(b.timestamp));
    for (const entry of chronological) {
      lines.push(formatLogEntryAsTxt(entry));
      lines.push("");
    }
    lines.push("");
  }

  lines.push(SEP);
  lines.push("END OF CIVICAI ACTIVITY LOG");
  lines.push(SEP);
  return lines.join("\n");
}

export function downloadActivityLogTxt(
  userId?: string | null,
  meta?: ActivityLogExportMeta,
): void {
  const text = exportActivityLogAsTxt(userId, meta);
  const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `civicai-activity-log-${new Date().toISOString().slice(0, 10)}.txt`;
  a.click();
  URL.revokeObjectURL(url);
}

export function clearActivityLog(userId?: string | null): void {
  localStorage.removeItem(storageKey(userId));
  localStorage.removeItem(`${STORAGE_PREFIX}-txt-${userId || "guest"}`);
}

/** Convenience for curriculum and other screens */
export function logStudentWork(
  opts: {
    category: string;
    title: string;
    module?: string;
    lesson?: string;
    activityType?: string;
    work: string;
    grade?: Omit<GradeInfo, "assignmentKey" | "assignmentLabel"> & {
      assignmentKey?: string;
      assignmentLabel?: string;
    };
  },
  userId?: string | null,
): ActivityLogEntry {
  const detail = [
    opts.module ? `Module: ${opts.module}` : "",
    opts.lesson ? `Lesson: ${opts.lesson}` : "",
    opts.activityType ? `Activity: ${opts.activityType}` : "",
    opts.grade ? `Score: ${opts.grade.correct}/${opts.grade.total}` : "",
    "",
    opts.work,
  ]
    .filter(Boolean)
    .join("\n");

  const grade: GradeInfo | undefined = opts.grade
    ? {
        correct: opts.grade.correct,
        total: opts.grade.total,
        assignmentKey:
          opts.grade.assignmentKey ||
          `${opts.category}:${opts.lesson || "item"}:${opts.activityType || "graded"}`,
        assignmentLabel:
          opts.grade.assignmentLabel ||
          opts.title.split("—")[0]?.trim() ||
          opts.title,
      }
    : undefined;

  return logActivity(
    {
      category: opts.category,
      title: opts.title,
      detail,
      grade,
    },
    userId,
  );
}
