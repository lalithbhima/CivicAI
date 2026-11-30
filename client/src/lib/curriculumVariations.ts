import type { CurriculumLesson } from "@/data/curriculumData";
import variationsFile from "@/data/curriculumVariations.json";
import type { CurriculumVariationsFile, LessonVariation } from "@/lib/curriculumVariationTypes";
import { enrichResumeLesson } from "@/data/resumeLessonContent";
import { enrichTimeLesson } from "@/data/timeLessonContent";
import { enrichGovLesson } from "@/data/govLessonContent";
import { enrichResearchLesson } from "@/data/researchLessonContent";

const store = variationsFile as CurriculumVariationsFile;

function pickRandom<T>(items: T[]): T {
  return items[Math.floor(Math.random() * items.length)];
}

export function getVariationCount(lessonId: string): number {
  return store.lessons[lessonId]?.variations.length ?? 0;
}

export function pickRandomVariation(lessonId: string): LessonVariation | null {
  const list = store.lessons[lessonId]?.variations;
  if (!list?.length) return null;
  return pickRandom(list);
}

/** Merge a base lesson with a randomly selected variation set */
export function resolveLessonWithVariation(lesson: CurriculumLesson): CurriculumLesson {
  const variation = pickRandomVariation(lesson.id);
  const merged: CurriculumLesson = variation
    ? {
        ...lesson,
        content: variation.content ?? lesson.content,
        quizQuestions: variation.quizQuestions ?? lesson.quizQuestions,
        rankingItems: variation.rankingItems ?? lesson.rankingItems,
        matchingPairs: variation.matchingPairs ?? lesson.matchingPairs,
        reflectionPrompts: variation.reflectionPrompts ?? lesson.reflectionPrompts,
        builderFields: variation.builderFields ?? lesson.builderFields,
        scheduleBlocks: variation.scheduleBlocks ?? lesson.scheduleBlocks,
      }
    : lesson;

  if (merged.id.startsWith("resume-") || merged.id === "ai-resume-screening") {
    return enrichResumeLesson(merged);
  }

  if (
    merged.id === "schedule-builder" ||
    merged.id === "time-strategies" ||
    merged.id === "burnout-pivot"
  ) {
    return enrichTimeLesson(merged);
  }

  if (merged.id === "gov-quiz" || merged.id === "who-to-contact") {
    return enrichGovLesson(merged);
  }

  if (merged.id === "source-ranking" || merged.id === "research-reflection") {
    return enrichResearchLesson(merged);
  }

  return merged;
}

export function listAllVariationLessonIds(): string[] {
  return Object.keys(store.lessons);
}
