/** Persist curriculum lesson completion for live Home/Settings progress. */

import { curriculumModules } from "@/data/curriculumData";
import { notifyProgressUpdated } from "@/lib/progressEvents";

const STORAGE_KEY = "civicai-curriculum-progress";

export type LessonOutcome = "perfect" | "partial" | "complete";

export interface LessonResult {
  correct: number;
  total: number;
  outcome: LessonOutcome;
  at: string;
}

export interface CurriculumProgress {
  /** Map of lessonId → completed ISO timestamp */
  completedLessons: Record<string, string>;
  /** Optional score/status per lesson (green = perfect/complete, yellow = partial) */
  lessonResults: Record<string, LessonResult>;
}

const DEFAULT: CurriculumProgress = { completedLessons: {}, lessonResults: {} };

export function totalCurriculumLessons(): number {
  return curriculumModules.reduce((sum, mod) => sum + mod.lessons.length, 0);
}

export function loadCurriculumProgress(): CurriculumProgress {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { completedLessons: {}, lessonResults: {} };
    const parsed = JSON.parse(raw) as CurriculumProgress;
    return {
      completedLessons:
        parsed.completedLessons && typeof parsed.completedLessons === "object"
          ? parsed.completedLessons
          : {},
      lessonResults:
        parsed.lessonResults && typeof parsed.lessonResults === "object"
          ? parsed.lessonResults
          : {},
    };
  } catch {
    return { ...DEFAULT, completedLessons: {}, lessonResults: {} };
  }
}

export function saveCurriculumProgress(progress: CurriculumProgress): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  notifyProgressUpdated();
}

export function isLessonCompleted(lessonId: string, progress?: CurriculumProgress): boolean {
  const p = progress ?? loadCurriculumProgress();
  return Boolean(p.completedLessons[lessonId]);
}

export function getLessonResult(
  lessonId: string,
  progress?: CurriculumProgress,
): LessonResult | undefined {
  const p = progress ?? loadCurriculumProgress();
  return p.lessonResults[lessonId];
}

/** Green pill = perfect score or ungraded complete; yellow = submitted with any wrongs. */
export function getLessonPillTone(
  lessonId: string,
  progress?: CurriculumProgress,
): "none" | "green" | "yellow" {
  const p = progress ?? loadCurriculumProgress();
  if (!p.completedLessons[lessonId]) return "none";
  const result = p.lessonResults[lessonId];
  if (result?.outcome === "partial") return "yellow";
  return "green";
}

export function markLessonComplete(
  lessonId: string,
  score?: { correct: number; total: number },
): CurriculumProgress {
  const current = loadCurriculumProgress();
  const at = new Date().toISOString();

  let outcome: LessonOutcome = "complete";
  let correct = 0;
  let total = 0;
  if (score && score.total > 0) {
    correct = score.correct;
    total = score.total;
    outcome = correct >= total ? "perfect" : "partial";
  }

  const next: CurriculumProgress = {
    completedLessons: {
      ...current.completedLessons,
      [lessonId]: current.completedLessons[lessonId] || at,
    },
    lessonResults: {
      ...current.lessonResults,
      [lessonId]: { correct, total, outcome, at },
    },
  };
  saveCurriculumProgress(next);
  return next;
}

export function getCompletedLessonCount(progress?: CurriculumProgress): number {
  const p = progress ?? loadCurriculumProgress();
  return Object.keys(p.completedLessons).length;
}

/** 0–100 based on lessons completed across all Civic Academy modules */
export function getCurriculumProgressPercent(progress?: CurriculumProgress): number {
  const total = totalCurriculumLessons();
  if (total <= 0) return 0;
  const done = getCompletedLessonCount(progress);
  return Math.min(100, Math.round((done / total) * 100));
}

export function getModuleCompletion(
  moduleId: string,
  progress?: CurriculumProgress,
): { completed: number; total: number } {
  const mod = curriculumModules.find((m) => m.id === moduleId);
  if (!mod) return { completed: 0, total: 0 };
  const p = progress ?? loadCurriculumProgress();
  const completed = mod.lessons.filter((l) => p.completedLessons[l.id]).length;
  return { completed, total: mod.lessons.length };
}

export function clearCurriculumProgress(): void {
  localStorage.removeItem(STORAGE_KEY);
  notifyProgressUpdated();
}
