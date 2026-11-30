import megaFile from "@/data/civicMegaLevels.json";
import type { LevelQuestion } from "@/data/levelMapData";

export interface MegaMapLevel {
  id: number;
  title: string;
  subtitle: string;
  zone: string;
  zoneEmoji: string;
  emoji: string;
  pathX: number;
  points: number;
  challenge?: boolean;
  module: string;
  questions: LevelQuestion[];
}

export interface MegaZone {
  name: string;
  emoji: string;
  from: string;
  to: string;
  start: number;
  end: number;
  module: string;
}

export const MEGA_TOTAL_LEVELS = megaFile.totalLevels as number;
export const MEGA_QUESTIONS_PER_LEVEL = megaFile.questionsPerLevel as number;
export const MEGA_TOTAL_QUESTIONS = megaFile.totalQuestions as number;
export const MEGA_ZONES = megaFile.zones as MegaZone[];
export const MEGA_MAP_LEVELS = megaFile.levels as MegaMapLevel[];

/** Vertical spacing between level nodes on the 100-level map */
export const MEGA_LEVEL_STEP = 68;
export const MEGA_MAP_TOP = 100;
export const MEGA_MAP_BOTTOM_PAD = 120;
export const MEGA_MAP_HEIGHT =
  MEGA_MAP_TOP + (MEGA_TOTAL_LEVELS - 1) * MEGA_LEVEL_STEP + MEGA_MAP_BOTTOM_PAD;

export function getMegaLevelPathPoints(): string {
  return MEGA_MAP_LEVELS.map((level, i) => {
    const y = MEGA_MAP_TOP + i * MEGA_LEVEL_STEP;
    return `${level.pathX},${y}`;
  }).join(" ");
}

export function getMegaLevelById(levelId: number): MegaMapLevel | undefined {
  return MEGA_MAP_LEVELS.find((l) => l.id === levelId);
}

export function getMegaZoneTops(): number[] {
  return MEGA_ZONES.map((zone) => MEGA_MAP_TOP + (zone.start - 1) * MEGA_LEVEL_STEP - 20);
}
