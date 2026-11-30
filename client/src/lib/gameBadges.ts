/**
 * Civic Quest badges — one unlocked every 10 completed levels (levels 10, 20, … 100).
 */

import type { MegaLevelProgress } from "@/lib/megaLevelProgress";
import { loadMegaLevelProgress } from "@/lib/megaLevelProgress";

export interface GameBadge {
  id: string;
  milestone: number;
  title: string;
  description: string;
  unlocked: boolean;
}

const BADGE_DEFS: Array<{ milestone: number; title: string; description: string }> = [
  { milestone: 10, title: "Civic Spark", description: "Completed 10 Civic Quest levels" },
  { milestone: 20, title: "Community Explorer", description: "Completed 20 Civic Quest levels" },
  { milestone: 30, title: "Policy Apprentice", description: "Completed 30 Civic Quest levels" },
  { milestone: 40, title: "Ballot Ready", description: "Completed 40 Civic Quest levels" },
  { milestone: 50, title: "Halfway Hero", description: "Completed 50 Civic Quest levels" },
  { milestone: 60, title: "Advocacy Rookie", description: "Completed 60 Civic Quest levels" },
  { milestone: 70, title: "District Diplomat", description: "Completed 70 Civic Quest levels" },
  { milestone: 80, title: "Capitol Climber", description: "Completed 80 Civic Quest levels" },
  { milestone: 90, title: "Civic Virtuoso", description: "Completed 90 Civic Quest levels" },
  { milestone: 100, title: "Democracy Champion", description: "Completed all 100 Civic Quest levels" },
];

export function getGameBadges(progress?: MegaLevelProgress): GameBadge[] {
  const p = progress ?? loadMegaLevelProgress();
  const completed = p.completedLevels.length;
  return BADGE_DEFS.map((def) => ({
    id: `badge-level-${def.milestone}`,
    milestone: def.milestone,
    title: def.title,
    description: def.description,
    unlocked: completed >= def.milestone,
  }));
}

export function getUnlockedBadges(progress?: MegaLevelProgress): GameBadge[] {
  return getGameBadges(progress).filter((b) => b.unlocked);
}

export function getNextBadge(progress?: MegaLevelProgress): GameBadge | null {
  return getGameBadges(progress).find((b) => !b.unlocked) ?? null;
}
