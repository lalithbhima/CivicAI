const STORAGE_KEY = "civic-level-progress";

export interface LevelProgress {
  completedLevels: number[];
  highestUnlocked: number;
  totalStars: number;
}

const DEFAULT: LevelProgress = {
  completedLevels: [],
  highestUnlocked: 1,
  totalStars: 0,
};

export function loadLevelProgress(): LevelProgress {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT };
    const parsed = JSON.parse(raw) as LevelProgress;
    return {
      completedLevels: parsed.completedLevels ?? [],
      highestUnlocked: parsed.highestUnlocked ?? 1,
      totalStars: parsed.totalStars ?? 0,
    };
  } catch {
    return { ...DEFAULT };
  }
}

export function saveLevelProgress(progress: LevelProgress): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
}

export function isLevelUnlocked(levelId: number, progress: LevelProgress): boolean {
  return levelId <= progress.highestUnlocked;
}

export function isLevelCompleted(levelId: number, progress: LevelProgress): boolean {
  return progress.completedLevels.includes(levelId);
}

export function completeLevel(levelId: number, stars: number): LevelProgress {
  const current = loadLevelProgress();
  const alreadyCompleted = current.completedLevels.includes(levelId);
  const completedLevels = alreadyCompleted
    ? current.completedLevels
    : [...current.completedLevels, levelId];

  return {
    completedLevels,
    highestUnlocked: Math.max(current.highestUnlocked, levelId + 1),
    totalStars: alreadyCompleted ? current.totalStars : current.totalStars + stars,
  };
}
