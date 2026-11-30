import type {
  QuizQuestion,
  RankingItem,
  MatchingPair,
  CurriculumLesson,
} from "@/data/curriculumData";

export interface LessonVariation {
  id: string;
  label?: string;
  content?: string;
  quizQuestions?: QuizQuestion[];
  rankingItems?: RankingItem[];
  matchingPairs?: MatchingPair[];
  reflectionPrompts?: string[];
  builderFields?: { id: string; label: string; placeholder: string }[];
  scheduleBlocks?: string[];
}

export interface CurriculumVariationsFile {
  version: number;
  lessons: Record<string, { variations: LessonVariation[] }>;
}

export type VariationMergeFields = Pick<
  CurriculumLesson,
  | "content"
  | "quizQuestions"
  | "rankingItems"
  | "matchingPairs"
  | "reflectionPrompts"
  | "builderFields"
  | "scheduleBlocks"
>;
