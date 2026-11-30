import quizFile from "@/data/civicMegaQuiz.json";

export interface MegaQuizQuestion {
  id: string;
  module: string;
  topic: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export const CIVIC_MEGA_QUIZ: MegaQuizQuestion[] = quizFile.questions as MegaQuizQuestion[];
export const MEGA_QUIZ_TOTAL = CIVIC_MEGA_QUIZ.length;

const STORAGE_KEY = "civicai-mega-quiz-progress";

export interface MegaQuizProgress {
  answers: Record<string, number>;
  submitted: boolean;
  score: number;
  completedAt?: string;
}

export function loadMegaQuizProgress(): MegaQuizProgress {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { answers: {}, submitted: false, score: 0 };
    return JSON.parse(raw) as MegaQuizProgress;
  } catch {
    return { answers: {}, submitted: false, score: 0 };
  }
}

export function saveMegaQuizProgress(progress: MegaQuizProgress): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
}

export function computeMegaQuizScore(
  answers: Record<string, number>,
  questions: MegaQuizQuestion[] = CIVIC_MEGA_QUIZ
): number {
  return questions.filter((q) => answers[q.id] === q.correctIndex).length;
}
