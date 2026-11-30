import { notifyProgressUpdated } from "@/lib/progressEvents";

const STORAGE_KEY = "civicai-mega-level-progress";

export const MEGA_MAX_STARS = 300; // 100 levels × 3 stars

export interface MegaLevelProgress {
  completedLevels: number[];
  highestUnlocked: number;
  /** Sum of best stars earned per completed level (max 3 each) */
  totalStars: number;
  /** Best stars earned for each level id */
  levelStars: Record<string, number>;
}

const DEFAULT: MegaLevelProgress = {
  completedLevels: [],
  highestUnlocked: 1,
  totalStars: 0,
  levelStars: {},
};

function sumStars(levelStars: Record<string, number>): number {
  return Object.values(levelStars).reduce((sum, n) => sum + (Number(n) || 0), 0);
}

function normalize(parsed: Partial<MegaLevelProgress>): MegaLevelProgress {
  const completedLevels = Array.isArray(parsed.completedLevels) ? parsed.completedLevels : [];
  const levelStars: Record<string, number> = { ...(parsed.levelStars || {}) };

  // Migrate older saves that only had totalStars
  if (!parsed.levelStars && (parsed.totalStars ?? 0) > 0 && completedLevels.length) {
    const avg = Math.max(1, Math.min(3, Math.round((parsed.totalStars || 0) / completedLevels.length)));
    for (const id of completedLevels) {
      levelStars[String(id)] = avg;
    }
  }

  return {
    completedLevels,
    highestUnlocked: parsed.highestUnlocked ?? 1,
    levelStars,
    totalStars: sumStars(levelStars),
  };
}

export function loadMegaLevelProgress(): MegaLevelProgress {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT, completedLevels: [], levelStars: {} };
    return normalize(JSON.parse(raw) as MegaLevelProgress);
  } catch {
    return { ...DEFAULT, completedLevels: [], levelStars: {} };
  }
}

export function saveMegaLevelProgress(progress: MegaLevelProgress): void {
  const normalized = normalize(progress);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(normalized));
  notifyProgressUpdated();
}

export function isMegaLevelUnlocked(levelId: number, progress: MegaLevelProgress): boolean {
  return levelId <= progress.highestUnlocked;
}

export function isMegaLevelCompleted(levelId: number, progress: MegaLevelProgress): boolean {
  return progress.completedLevels.includes(levelId);
}

export function getLevelStars(levelId: number, progress?: MegaLevelProgress): number {
  const p = progress ?? loadMegaLevelProgress();
  return p.levelStars[String(levelId)] || 0;
}

/**
 * Record stars for a level. Tracks the best star count per level (0–3)
 * and recomputes totalStars as the sum across all levels.
 */
export function completeMegaLevel(levelId: number, stars: number): MegaLevelProgress {
  const current = loadMegaLevelProgress();
  const clamped = Math.max(0, Math.min(3, Math.round(stars)));
  const key = String(levelId);
  const previous = current.levelStars[key] || 0;
  const best = Math.max(previous, clamped);

  const alreadyCompleted = current.completedLevels.includes(levelId);
  const completedLevels = alreadyCompleted
    ? current.completedLevels
    : [...current.completedLevels, levelId];

  const levelStars = { ...current.levelStars, [key]: best };
  const next: MegaLevelProgress = {
    completedLevels,
    highestUnlocked: Math.max(current.highestUnlocked, Math.min(levelId + 1, 101)),
    levelStars,
    totalStars: sumStars(levelStars),
  };
  saveMegaLevelProgress(next);
  return next;
}

export function getMegaCurrentLevel(progress: MegaLevelProgress): number {
  if (progress.completedLevels.length >= 100) return 100;
  return Math.min(progress.highestUnlocked, 100);
}

export function clearMegaLevelProgress(): void {
  localStorage.removeItem(STORAGE_KEY);
  notifyProgressUpdated();
}
