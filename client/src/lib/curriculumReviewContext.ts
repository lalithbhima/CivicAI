import type { CurriculumLesson } from "@/data/curriculumData";

interface ActivityReviewState {
  lesson: CurriculumLesson;
  answers: Record<string, string>;
  quizAnswers: Record<string, number>;
  quizSubmitted: boolean;
  ranking: string[];
  matches: Record<string, string>;
  matchingSubmitted: boolean;
  reflection: string;
}

export function buildCurriculumReviewContext(state: ActivityReviewState): {
  studentWork: string;
  activityType: string;
} {
  const { lesson, answers, quizAnswers, quizSubmitted, ranking, matches, matchingSubmitted, reflection } = state;
  const parts: string[] = [];

  if (lesson.activityType === "quiz" && lesson.quizQuestions) {
    if (!quizSubmitted) {
      parts.push("(Quiz not submitted yet.)");
    }
    for (const q of lesson.quizQuestions) {
      const selectedIdx = quizAnswers[q.id];
      const selected = selectedIdx !== undefined ? q.options[selectedIdx] : "(not answered)";
      const correct = q.options[q.correctIndex];
      const isCorrect = selectedIdx === q.correctIndex;
      parts.push(
        `Question: ${q.question}\nStudent answer: ${selected}\nCorrect answer: ${correct}\nResult: ${isCorrect ? "CORRECT" : "INCORRECT"}\nExplanation: ${q.explanation}${q.discussNote ? `\nDiscuss: ${q.discussNote}` : ""}`
      );
    }
  }

  if (lesson.activityType === "matching" && lesson.matchingPairs) {
    if (!matchingSubmitted) parts.push("(Matching activity not submitted yet.)");
    for (const pair of lesson.matchingPairs) {
      const chosen = matches[pair.id] || "(not matched)";
      const ok = chosen === pair.formal;
      parts.push(`Match "${pair.simple}" → Student chose: ${chosen} | Correct: ${pair.formal} | ${ok ? "CORRECT" : "INCORRECT"}`);
    }
  }

  if (lesson.activityType === "ranking" && lesson.rankingItems) {
    if (answers["research-topic"]?.trim()) {
      parts.push(`Research topic: ${answers["research-topic"].trim()}`);
    }
    const criteriaUsed = Object.entries(answers)
      .filter(([k, v]) => k.startsWith("criterion-") && v === "on")
      .map(([k]) => k);
    if (criteriaUsed.length) parts.push(`Criteria checked: ${criteriaUsed.length} of 7`);
    if (answers["primary-criterion"]?.trim()) {
      parts.push(`Primary criterion: ${answers["primary-criterion"].trim()}`);
    }
    parts.push("Student ranking (top = highest priority):");
    ranking.forEach((id, i) => {
      const item = lesson.rankingItems?.find((r) => r.id === id);
      if (item) parts.push(`${i + 1}. ${item.label} — ${item.description}`);
    });
    if (reflection.trim()) parts.push(`Reasoning: ${reflection.trim()}`);
  }

  if (lesson.activityType === "builder" && lesson.builderFields) {
    for (const field of lesson.builderFields) {
      const val = answers[field.id]?.trim();
      parts.push(`${field.label}: ${val || "(empty)"}`);
    }
  }

  if (lesson.activityType === "reflection" && lesson.reflectionPrompts) {
    lesson.reflectionPrompts.forEach((prompt, i) => {
      parts.push(`${prompt}\nAnswer: ${answers[`reflection-${i}`]?.trim() || "(empty)"}`);
    });
    if (reflection.trim()) parts.push(`Additional thoughts: ${reflection.trim()}`);
  }

  if (lesson.activityType === "schedule" && lesson.scheduleBlocks) {
    for (const block of lesson.scheduleBlocks) {
      const planned = answers[`${block}__planned`]?.trim();
      const actual = answers[`${block}__actual`]?.trim();
      const legacy = answers[block]?.trim();
      if (planned || actual) {
        parts.push(`${block}\nPlanned: ${planned || "(empty)"}\nActual: ${actual || "(empty)"}`);
      } else if (legacy) {
        parts.push(`${block}: ${legacy}`);
      }
    }
    if (reflection.trim()) parts.push(`Vlog reflection: ${reflection.trim()}`);
  }

  if (lesson.activityType === "open-ended") {
    if (reflection.trim()) parts.push(reflection.trim());
    for (const [key, val] of Object.entries(answers)) {
      if (val.trim()) parts.push(`${key}: ${val.trim()}`);
    }
  }

  const studentWork = parts.filter(Boolean).join("\n\n") || "(No responses entered yet.)";
  return { studentWork, activityType: lesson.activityType || "lesson" };
}
