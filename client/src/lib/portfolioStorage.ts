/**
 * Youth portfolio — custom items + auto-build from journal, curriculum, activity.
 */

import { getJournalEntries } from "@/lib/journalStorage";
import { loadCurriculumProgress } from "@/lib/curriculumProgress";
import { curriculumModules } from "@/data/curriculumData";
import { getActivityLog } from "@/lib/activityLog";
import { scopedKey, loadJson, saveJson } from "@/lib/userScopedStorage";

export type PortfolioKind =
  | "journal"
  | "curriculum"
  | "qr"
  | "public-comment"
  | "custom"
  | "credential"
  | "playbook";

export interface PortfolioItem {
  id: string;
  kind: PortfolioKind;
  title: string;
  summary: string;
  body?: string;
  sourceId?: string;
  tags: string[];
  createdAt: string;
  updatedAt: string;
  pinned?: boolean;
}

const STORAGE_PREFIX = "civicai-portfolio";

function key(uid?: string | null): string {
  return scopedKey(STORAGE_PREFIX, uid);
}

function makeId(): string {
  return `pf-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

export function getPortfolioItems(userId?: string | null): PortfolioItem[] {
  const items = loadJson<PortfolioItem[]>(key(userId), []);
  return Array.isArray(items) ? items : [];
}

function persist(userId: string | null | undefined, items: PortfolioItem[]): void {
  saveJson(key(userId), items);
}

export function addPortfolioItem(
  input: Omit<PortfolioItem, "id" | "createdAt" | "updatedAt"> & { id?: string },
  userId?: string | null,
): PortfolioItem {
  const items = getPortfolioItems(userId);
  const now = new Date().toISOString();
  const item: PortfolioItem = {
    id: input.id || makeId(),
    kind: input.kind,
    title: input.title,
    summary: input.summary,
    body: input.body,
    sourceId: input.sourceId,
    tags: input.tags || [],
    pinned: input.pinned ?? false,
    createdAt: now,
    updatedAt: now,
  };
  items.unshift(item);
  persist(userId, items);
  return item;
}

export function updatePortfolioItem(
  id: string,
  patch: Partial<Omit<PortfolioItem, "id" | "createdAt">>,
  userId?: string | null,
): PortfolioItem | null {
  const items = getPortfolioItems(userId);
  const idx = items.findIndex((i) => i.id === id);
  if (idx < 0) return null;
  items[idx] = {
    ...items[idx],
    ...patch,
    id: items[idx].id,
    createdAt: items[idx].createdAt,
    updatedAt: new Date().toISOString(),
  };
  persist(userId, items);
  return items[idx];
}

export function removePortfolioItem(id: string, userId?: string | null): void {
  persist(
    userId,
    getPortfolioItems(userId).filter((i) => i.id !== id),
  );
}

export function togglePin(id: string, userId?: string | null): PortfolioItem | null {
  const items = getPortfolioItems(userId);
  const idx = items.findIndex((i) => i.id === id);
  if (idx < 0) return null;
  items[idx] = {
    ...items[idx],
    pinned: !items[idx].pinned,
    updatedAt: new Date().toISOString(),
  };
  persist(userId, items);
  return items[idx];
}

function lessonMeta(lessonId: string): { title: string; moduleTitle: string } {
  for (const mod of curriculumModules) {
    const lesson = mod.lessons.find((l) => l.id === lessonId);
    if (lesson) return { title: lesson.title, moduleTitle: mod.title };
  }
  return { title: lessonId, moduleTitle: "Curriculum" };
}

function isPublicCommentOrPolicy(entry: {
  category: string;
  title: string;
  detail: string;
}): boolean {
  const blob = `${entry.category} ${entry.title} ${entry.detail}`.toLowerCase();
  return (
    blob.includes("public comment") ||
    blob.includes("public-comment") ||
    blob.includes("policy draft") ||
    blob.includes("policy-draft") ||
    entry.category === "public-comment" ||
    entry.category === "policy"
  );
}

/**
 * Merge auto-generated pieces into stored portfolio (dedupe by sourceId) and persist.
 * Custom / pinned rows with a matching sourceId win.
 */
export function buildAutoPortfolio(userId?: string | null): PortfolioItem[] {
  const existing = getPortfolioItems(userId);
  const bySource = new Map<string, PortfolioItem>();
  const noSource: PortfolioItem[] = [];

  for (const item of existing) {
    if (item.sourceId) bySource.set(item.sourceId, item);
    else noSource.push(item);
  }

  const auto: PortfolioItem[] = [];
  const now = new Date().toISOString();

  for (const entry of getJournalEntries()) {
    const sourceId = `journal:${entry.id}`;
    if (bySource.has(sourceId)) continue;
    auto.push({
      id: `auto-${sourceId}`,
      kind: "journal",
      title: entry.prompt?.slice(0, 80) || "Journal entry",
      summary: (entry.content || "").slice(0, 180),
      body: entry.content,
      sourceId,
      tags: ["journal", entry.moduleId, entry.lessonId].filter(Boolean) as string[],
      createdAt: entry.createdAt || now,
      updatedAt: entry.updatedAt || now,
    });
  }

  const progress = loadCurriculumProgress();
  for (const [lessonId, at] of Object.entries(progress.completedLessons || {})) {
    const sourceId = `curriculum:${lessonId}`;
    if (bySource.has(sourceId)) continue;
    const { title, moduleTitle } = lessonMeta(lessonId);
    const result = progress.lessonResults?.[lessonId];
    const scoreNote =
      result && result.total > 0
        ? `Score ${result.correct}/${result.total} (${result.outcome})`
        : "Lesson completed";
    auto.push({
      id: `auto-${sourceId}`,
      kind: "curriculum",
      title,
      summary: `${moduleTitle} — ${scoreNote}`,
      body: scoreNote,
      sourceId,
      tags: ["curriculum", moduleTitle],
      createdAt: at || now,
      updatedAt: result?.at || at || now,
    });
  }

  for (const entry of getActivityLog(userId)) {
    const isQr = entry.category === "qr" || /\bqr\b/i.test(entry.title);
    const isComment = isPublicCommentOrPolicy(entry);
    if (!isQr && !isComment) continue;
    const sourceId = `activity:${entry.id}`;
    if (bySource.has(sourceId)) continue;
    auto.push({
      id: `auto-${sourceId}`,
      kind: isQr ? "qr" : "public-comment",
      title: entry.title,
      summary: (entry.detail || "").slice(0, 180),
      body: entry.detail,
      sourceId,
      tags: [entry.category, isComment ? "public-comment" : "qr"].filter(Boolean),
      createdAt: entry.timestamp,
      updatedAt: entry.timestamp,
    });
  }

  const merged = [...noSource, ...Array.from(bySource.values()), ...auto].sort((a, b) => {
    if (Boolean(b.pinned) !== Boolean(a.pinned)) return a.pinned ? -1 : 1;
    return (b.updatedAt || "").localeCompare(a.updatedAt || "");
  });

  persist(userId, merged);
  return merged;
}

export function exportPortfolioAsText(userId?: string | null, studentName?: string): string {
  const items = buildAutoPortfolio(userId);
  const lines = [
    "CIVICAI Youth Portfolio",
    `Student: ${studentName || "Student"}`,
    `Exported: ${new Date().toLocaleString()}`,
    `Items: ${items.length}`,
    "============================================================",
    "",
  ];
  for (const item of items) {
    lines.push(`[${item.kind.toUpperCase()}] ${item.title}${item.pinned ? " ★" : ""}`);
    lines.push(item.summary);
    if (item.body) lines.push(item.body);
    if (item.tags.length) lines.push(`Tags: ${item.tags.join(", ")}`);
    lines.push(`Updated: ${item.updatedAt}`);
    lines.push("------------------------------------------------------------");
    lines.push("");
  }
  return lines.join("\n");
}

export function getPortfolioItemsByKind(
  kind: PortfolioKind,
  userId?: string | null,
): PortfolioItem[] {
  return getPortfolioItems(userId).filter((i) => i.kind === kind);
}

export function getPinnedPortfolioItems(userId?: string | null): PortfolioItem[] {
  return getPortfolioItems(userId).filter((i) => i.pinned);
}
