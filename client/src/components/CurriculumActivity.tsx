import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { CheckCircle, XCircle, GripVertical, ArrowUp, ArrowDown, Sparkles, Loader2, Video, Users, MessageCircle } from "lucide-react";
import type { CurriculumLesson } from "@/data/curriculumData";
import ThinkDeeper from "./ThinkDeeper";
import ExplainSimply from "./ExplainSimply";
import ResumeLessonGuide from "./ResumeLessonGuide";
import TimeLessonGuide from "./TimeLessonGuide";
import GovLessonGuide from "./GovLessonGuide";
import ResearchLessonGuide from "./ResearchLessonGuide";
import CurriculumAiCompanion from "./curriculum/CurriculumAiCompanion";
import CurriculumAiStage from "./curriculum/CurriculumAiStage";
import LessonBrief from "./curriculum/LessonBrief";
import CollapsibleCoachNotes from "./curriculum/CollapsibleCoachNotes";
import { buildCurriculumReviewContext } from "@/lib/curriculumReviewContext";
import { buildScheduleAiMessage } from "@/data/timeLessonContent";
import { buildGovQuizAiMessage, buildWhoToContactAiMessage } from "@/data/govLessonContent";
import {
  buildResearchRankingAiMessage,
  buildResearchStrategyAiMessage,
  RESEARCH_RANKING_CRITERIA,
} from "@/data/researchLessonContent";
import { runAiTool } from "@/lib/aiClient";
import { stripAiFormatting } from "@shared/aiText";
import { useLocationContext } from "@/contexts/LocationContext";
import { useAuth } from "@/contexts/AuthContext";
import { logStudentWork } from "@/lib/activityLog";

interface CurriculumActivityProps {
  lesson: CurriculumLesson;
  moduleId: string;
  onComplete?: (score?: { correct: number; total: number }) => void;
  onNextLesson?: () => void;
  hasNextLesson?: boolean;
}

export default function CurriculumActivity({
  lesson,
  moduleId,
  onComplete,
  onNextLesson,
  hasNextLesson,
}: CurriculumActivityProps) {
  const { locationLabel } = useLocationContext();
  const { firebaseUser } = useAuth();
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [ranking, setRanking] = useState<string[]>(
    lesson.rankingItems?.map((r) => r.id) || []
  );
  const [matches, setMatches] = useState<Record<string, string>>({});
  const [matchingSubmitted, setMatchingSubmitted] = useState(false);
  const [reflection, setReflection] = useState("");
  const [openEndedSubmitted, setOpenEndedSubmitted] = useState(false);
  const [aiScheduleReview, setAiScheduleReview] = useState("");
  const [loadingAiSchedule, setLoadingAiSchedule] = useState(false);
  const [groupDiscussionNotes, setGroupDiscussionNotes] = useState("");
  const [aiGovReview, setAiGovReview] = useState("");
  const [aiGovDiscussion, setAiGovDiscussion] = useState("");
  const [loadingAiGov, setLoadingAiGov] = useState(false);
  const [loadingAiGovDiscussion, setLoadingAiGovDiscussion] = useState(false);
  const [aiContactGuide, setAiContactGuide] = useState("");
  const [loadingAiContact, setLoadingAiContact] = useState(false);
  const [aiResearchReview, setAiResearchReview] = useState("");
  const [loadingAiResearch, setLoadingAiResearch] = useState(false);
  const [aiResearchStrategy, setAiResearchStrategy] = useState("");
  const [loadingAiResearchStrategy, setLoadingAiResearchStrategy] = useState(false);

  const persistWork = (
    action: string,
    overrides?: {
      quizSubmitted?: boolean;
      matchingSubmitted?: boolean;
      grade?: { correct: number; total: number; activityKind: string };
    },
  ) => {
    const ctx = buildCurriculumReviewContext({
      lesson,
      answers,
      quizAnswers,
      quizSubmitted: overrides?.quizSubmitted ?? quizSubmitted,
      ranking,
      matches,
      matchingSubmitted: overrides?.matchingSubmitted ?? matchingSubmitted,
      reflection,
    });
    logStudentWork(
      {
        category: "curriculum",
        title: `${lesson.title} — ${action}`,
        module: moduleId,
        lesson: lesson.id,
        activityType: lesson.activityType,
        work: ctx.studentWork,
        grade: overrides?.grade
          ? {
              correct: overrides.grade.correct,
              total: overrides.grade.total,
              assignmentKey: `curriculum:${lesson.id}:${overrides.grade.activityKind}`,
              assignmentLabel: lesson.title,
            }
          : undefined,
      },
      firebaseUser?.uid,
    );
  };

  const completeWithLog = (action: string, score?: { correct: number; total: number }) => {
    persistWork(action, score ? { grade: { ...score, activityKind: lesson.activityType } } : undefined);
    onComplete?.(score);
  };

  const handleQuizSubmit = () => {
    setQuizSubmitted(true);
    const correct = lesson.quizQuestions?.filter((q) => quizAnswers[q.id] === q.correctIndex).length || 0;
    const total = lesson.quizQuestions?.length || 0;
    persistWork(`Quiz checked (${correct}/${total})`, {
      quizSubmitted: true,
      grade: { correct, total, activityKind: "quiz" },
    });
    onComplete?.({ correct, total });
  };

  const handleMatchingSubmit = () => {
    setMatchingSubmitted(true);
    const correct = lesson.matchingPairs?.filter((p) => matches[p.id] === p.formal).length || 0;
    const total = lesson.matchingPairs?.length || 0;
    persistWork(`Matching checked (${correct}/${total})`, {
      matchingSubmitted: true,
      grade: { correct, total, activityKind: "matching" },
    });
    onComplete?.({ correct, total });
  };

  const scoreBanner = (correct: number, total: number) => {
    const perfect = total > 0 && correct >= total;
    return (
      <div
        className={`rounded-xl border p-3 text-sm ${
          perfect
            ? "bg-green-50 border-green-200 text-green-900"
            : "bg-amber-50 border-amber-200 text-amber-950"
        }`}
      >
        <p className="font-semibold">
          {perfect ? "100% — great work!" : `Score: ${correct}/${total}`}
        </p>
        <p className="text-xs mt-0.5 opacity-90">
          Lesson marked complete. Review your answers below
          {hasNextLesson ? ", then continue when ready." : "."}
        </p>
        {hasNextLesson && onNextLesson && (
          <Button type="button" className="w-full mt-3" onClick={onNextLesson}>
            Next lesson
          </Button>
        )}
      </div>
    );
  };

  const moveRank = (index: number, direction: -1 | 1) => {
    const newRanking = [...ranking];
    const target = index + direction;
    if (target < 0 || target >= newRanking.length) return;
    [newRanking[index], newRanking[target]] = [newRanking[target], newRanking[index]];
    setRanking(newRanking);
  };

  const renderQuiz = () => {
    const isGovModule = moduleId === "government-levels";
    const questions = lesson.quizQuestions ?? [];

    const handleAiGovDiscussion = async () => {
      setLoadingAiGovDiscussion(true);
      setAiGovDiscussion("");
      const unanswered = questions.filter((q) => quizAnswers[q.id] === undefined);
      const prompt = `Facilitate a table group discussion for high school students taking a local/state/federal government quiz.

Questions on their screen:
${questions.map((q, i) => `${i + 1}. ${q.question}${q.discussNote ? ` (Gray area: ${q.discussNote})` : ""}`).join("\n")}

${unanswered.length ? `They have answered ${questions.length - unanswered.length}/${questions.length} so far.` : "They have answered all questions but not submitted yet."}

Generate:
1. Three discussion warm-up questions for the whole table
2. Which 3 questions are most likely to split the table and why
3. One sentence each table member can use to defend Local vs State vs Federal on those split questions
4. A reminder of the ultimate goal: knowing who to contact for community issues

Youth-friendly, plain text.`;
      const reply = await runAiTool("think-deeper", prompt);
      setAiGovDiscussion(reply);
      setLoadingAiGovDiscussion(false);
    };

    const handleAiGovReview = async () => {
      setLoadingAiGov(true);
      setAiGovReview("");
      const payload = questions.map((q) => ({
        question: q.question,
        options: q.options,
        correctIndex: q.correctIndex,
        studentIndex: quizAnswers[q.id],
        discussNote: q.discussNote,
      }));
      const message = buildGovQuizAiMessage(payload, groupDiscussionNotes);
      const reply = await runAiTool("think-deeper", message);
      setAiGovReview(reply);
      setLoadingAiGov(false);
    };

    return (
      <div className="space-y-4">
        {quizSubmitted &&
          scoreBanner(
            questions.filter((q) => quizAnswers[q.id] === q.correctIndex).length,
            questions.length,
          )}

        {isGovModule && !quizSubmitted && (
          <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
            <p className="font-semibold flex items-center gap-1 mb-1">
              <Users size={14} /> Table group: discuss before submitting
            </p>
            When your table disagrees, note why below — ambiguous cases are intentional learning moments.
          </div>
        )}

        {questions.map((q, qi) => {
          const selected = quizAnswers[q.id];
          const isCorrect = selected === q.correctIndex;
          return (
            <Card key={q.id}>
              <CardContent className="p-4 space-y-3">
                <div className="flex flex-wrap items-start gap-2">
                  <p className="font-medium text-sm flex-1">{qi + 1}. {q.question}</p>
                  {isGovModule && q.discussNote && !quizSubmitted && (
                    <span className="inline-flex items-center gap-1 text-[10px] font-medium px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 shrink-0">
                      <MessageCircle size={10} /> Table debate
                    </span>
                  )}
                </div>
                {!quizSubmitted && isGovModule && q.discussNote && (
                  <p className="text-xs text-amber-800/90 italic border-l-2 border-amber-300 pl-2">
                    Gray area hint: {q.discussNote}
                  </p>
                )}
                <div className="space-y-2">
                  {q.options.map((opt, oi) => (
                    <button
                      key={oi}
                      onClick={() => !quizSubmitted && setQuizAnswers((prev) => ({ ...prev, [q.id]: oi }))}
                      className={`w-full text-left px-3 py-2 rounded-lg text-sm border transition-colors ${
                        quizSubmitted
                          ? oi === q.correctIndex
                            ? "bg-green-100 border-green-400 text-green-800"
                            : selected === oi
                            ? "bg-red-100 border-red-400 text-red-800"
                            : "bg-gray-50 border-gray-200"
                          : selected === oi
                          ? "bg-primary/10 border-primary"
                          : "bg-gray-50 border-gray-200 hover:bg-gray-100"
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
                {quizSubmitted && (
                  <div className="text-xs space-y-1">
                    <p className={isCorrect ? "text-green-700" : "text-red-700"}>
                      {isCorrect ? "✓ Correct!" : `✗ The answer is: ${q.options[q.correctIndex]}`}
                    </p>
                    <p className="text-muted-foreground">{q.explanation}</p>
                    {q.discussNote && (
                      <p className="text-blue-700 font-medium flex items-start gap-1">
                        <Users size={12} className="mt-0.5 shrink-0" />
                        <span>Table discuss: {q.discussNote}</span>
                      </p>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          );
        })}

        {isGovModule && !quizSubmitted && (
          <>
            <Textarea
              placeholder="Table group notes: Where did your table disagree? What arguments did each side make?"
              value={groupDiscussionNotes}
              onChange={(e) => setGroupDiscussionNotes(e.target.value)}
              className="min-h-[70px] text-sm"
            />
            <Button
              type="button"
              variant="outline"
              className="w-full border-amber-300 text-amber-900 hover:bg-amber-50"
              disabled={loadingAiGovDiscussion}
              onClick={() => void handleAiGovDiscussion()}
            >
              {loadingAiGovDiscussion ? (
                <>
                  <Loader2 size={16} className="mr-2 animate-spin" /> Generating table discussion prompts…
                </>
              ) : (
                <>
                  <Users size={16} className="mr-2" /> AI Table Discussion Coach
                </>
              )}
            </Button>
            {aiGovDiscussion && (
              <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 text-sm text-amber-950 whitespace-pre-line">
                {stripAiFormatting(aiGovDiscussion)}
              </div>
            )}
          </>
        )}

        {!quizSubmitted && (
          <Button
            onClick={handleQuizSubmit}
            disabled={Object.keys(quizAnswers).length < questions.length}
            className="w-full"
          >
            Check Answers
          </Button>
        )}

        {isGovModule && quizSubmitted && (
          <>
            <Button
              type="button"
              variant="outline"
              className="w-full border-indigo-300 text-indigo-800 hover:bg-indigo-50"
              disabled={loadingAiGov}
              onClick={() => void handleAiGovReview()}
            >
              {loadingAiGov ? (
                <>
                  <Loader2 size={16} className="mr-2 animate-spin" /> Building your who-to-contact guide…
                </>
              ) : (
                <>
                  <Sparkles size={16} className="mr-2" /> AI Who Handles What — Personalized Guide
                </>
              )}
            </Button>
            {aiGovReview && (
              <div className="bg-indigo-50 border border-indigo-200 rounded-xl p-3 text-sm text-indigo-950 whitespace-pre-line">
                {stripAiFormatting(aiGovReview)}
              </div>
            )}
          </>
        )}
      </div>
    );
  };

  const renderRanking = () => {
    const isResearchModule = moduleId === "community-research";

    const handleAiResearchRanking = async () => {
      setLoadingAiResearch(true);
      setAiResearchReview("");
      const ranked = ranking
        .map((id, i) => {
          const item = lesson.rankingItems?.find((r) => r.id === id);
          return item ? { label: item.label, description: item.description, rank: i + 1 } : null;
        })
        .filter(Boolean) as { label: string; description: string; rank: number }[];

      const criteriaNotes = RESEARCH_RANKING_CRITERIA.filter((_, i) => answers[`criterion-${i}`] === "on")
        .concat(answers["primary-criterion"] ? [`Primary criterion: ${answers["primary-criterion"]}`] : [])
        .join("; ");

      const message = buildResearchRankingAiMessage(
        answers["research-topic"] || "",
        criteriaNotes,
        ranked,
        reflection
      );
      const reply = await runAiTool("think-deeper", message);
      setAiResearchReview(reply);
      setLoadingAiResearch(false);
    };

    return (
      <div className="space-y-3">
        {moduleId === "resume-writing" && (
          <div className="rounded-xl border border-amber-300/70 bg-amber-50/70 px-3 py-2 text-xs text-amber-950">
            <p className="font-medium">No single correct ranking — pick a real role, then justify your #1.</p>
          </div>
        )}

        {isResearchModule && (
          <>
            <Input
              placeholder="Your research topic (e.g. park safety in Rancho Cordova, youth programs, housing near Folsom Blvd)"
              value={answers["research-topic"] || ""}
              onChange={(e) => setAnswers((prev) => ({ ...prev, ["research-topic"]: e.target.value }))}
              className="text-sm"
            />
            <div className="rounded-xl border border-emerald-200 bg-emerald-50/80 p-3 text-xs space-y-2">
              <p className="font-semibold text-emerald-900">Ranking criteria — check all you used:</p>
              <div className="grid gap-1.5 sm:grid-cols-2">
                {RESEARCH_RANKING_CRITERIA.map((c, i) => (
                  <label key={c} className="flex items-start gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={answers[`criterion-${i}`] === "on"}
                      onChange={(e) =>
                        setAnswers((prev) => ({
                          ...prev,
                          [`criterion-${i}`]: e.target.checked ? "on" : "",
                        }))
                      }
                      className="mt-0.5"
                    />
                    <span className="text-emerald-900">{c}</span>
                  </label>
                ))}
              </div>
              <Input
                placeholder="Which criterion mattered MOST for your topic? (optional)"
                value={answers["primary-criterion"] || ""}
                onChange={(e) => setAnswers((prev) => ({ ...prev, ["primary-criterion"]: e.target.value }))}
                className="text-xs mt-1"
              />
            </div>
          </>
        )}

        <p className="text-xs text-muted-foreground">
          Use arrows to rank sources (top = highest priority for YOUR research goal).{" "}
          {moduleId === "resume-writing"
            ? "Your order is valid if you explain how it fits YOUR chosen role."
            : isResearchModule
            ? "No single correct answer — formal sources for unbiased facts, informal sources for stakeholder feelings."
            : "There is no single correct answer."}
        </p>
        {ranking.map((id, index) => {
          const item = lesson.rankingItems?.find((r) => r.id === id);
          if (!item) return null;
          return (
            <Card key={id}>
              <CardContent className="p-3 flex items-start gap-2">
                <GripVertical size={16} className="text-gray-400 mt-1 shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-sm">{index + 1}. {item.label}</p>
                  <p className="text-xs text-muted-foreground mt-1">{item.description}</p>
                </div>
                <div className="flex flex-col gap-1 shrink-0">
                  <button onClick={() => moveRank(index, -1)} disabled={index === 0} className="p-1 hover:bg-gray-100 rounded disabled:opacity-30">
                    <ArrowUp size={14} />
                  </button>
                  <button onClick={() => moveRank(index, 1)} disabled={index === ranking.length - 1} className="p-1 hover:bg-gray-100 rounded disabled:opacity-30">
                    <ArrowDown size={14} />
                  </button>
                </div>
              </CardContent>
            </Card>
          );
        })}
        <Textarea
          placeholder={
            isResearchModule
              ? "Explain your ranking: Why did formal vs informal Rancho Cordova sources move up or down for YOUR topic?"
              : "Explain your ranking choices..."
          }
          value={reflection}
          onChange={(e) => setReflection(e.target.value)}
          className="min-h-[80px]"
        />

        {isResearchModule && (
          <>
            <Button
              type="button"
              variant="outline"
              className="w-full border-emerald-300 text-emerald-800 hover:bg-emerald-50"
              disabled={loadingAiResearch}
              onClick={() => void handleAiResearchRanking()}
            >
              {loadingAiResearch ? (
                <>
                  <Loader2 size={16} className="mr-2 animate-spin" /> Building your research strategy…
                </>
              ) : (
                <>
                  <Sparkles size={16} className="mr-2" /> AI Research Coach — Formal + Informal Balance
                </>
              )}
            </Button>
            {aiResearchReview && (
              <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3 text-sm text-emerald-950 whitespace-pre-line">
                {stripAiFormatting(aiResearchReview)}
              </div>
            )}
          </>
        )}

        <Button
          onClick={() => completeWithLog("Ranking saved")}
          disabled={!reflection.trim() || (isResearchModule && !answers["research-topic"]?.trim())}
          className="w-full"
        >
          Save My Ranking & Reasoning
        </Button>
      </div>
    );
  };

  const renderMatching = () => {
    const formalOptions = lesson.matchingPairs?.map((p) => p.formal) || [];
    const correctCount =
      lesson.matchingPairs?.filter((p) => matches[p.id] === p.formal).length || 0;
    const total = lesson.matchingPairs?.length || 0;
    return (
      <div className="space-y-3">
        {matchingSubmitted && scoreBanner(correctCount, total)}
        {lesson.matchingPairs?.map((pair) => {
          const selected = matches[pair.id];
          const isCorrect = matchingSubmitted && selected === pair.formal;
          const isWrong = matchingSubmitted && selected && selected !== pair.formal;
          return (
            <div key={pair.id} className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium w-28 shrink-0">{pair.simple}</span>
                <span className="text-gray-400">→</span>
                <select
                  value={selected || ""}
                  onChange={(e) =>
                    !matchingSubmitted && setMatches((prev) => ({ ...prev, [pair.id]: e.target.value }))
                  }
                  disabled={matchingSubmitted}
                  className={`flex-1 text-sm border rounded-lg px-2 py-1.5 ${
                    isCorrect
                      ? "bg-green-100 border-green-400"
                      : isWrong
                        ? "bg-red-100 border-red-400"
                        : ""
                  }`}
                >
                  <option value="">Select match...</option>
                  {formalOptions.map((f) => (
                    <option key={f} value={f}>
                      {f}
                    </option>
                  ))}
                </select>
                {matchingSubmitted &&
                  (isCorrect ? (
                    <CheckCircle size={16} className="text-green-600" />
                  ) : (
                    <XCircle size={16} className="text-red-500" />
                  ))}
              </div>
              {matchingSubmitted && isWrong && (
                <p className="text-xs text-red-700 pl-[7.5rem]">Correct: {pair.formal}</p>
              )}
              {matchingSubmitted && isCorrect && (
                <p className="text-xs text-green-700 pl-[7.5rem]">✓ Correct</p>
              )}
            </div>
          );
        })}
        {!matchingSubmitted && (
          <Button
            onClick={handleMatchingSubmit}
            disabled={Object.keys(matches).length < (lesson.matchingPairs?.length || 0)}
            className="w-full"
          >
            Check Matches
          </Button>
        )}
      </div>
    );
  };

  const renderBuilder = () => {
    const isWhoToContact = moduleId === "government-levels" && lesson.id === "who-to-contact";
    const isResearchReflection = moduleId === "community-research" && lesson.id === "research-reflection";

    const handleAiContactGuide = async () => {
      setLoadingAiContact(true);
      setAiContactGuide("");
      const message = buildWhoToContactAiMessage(
        answers["community-issue"] || "",
        answers["local-contact"] || "",
        answers["state-contact"] || "",
        answers["federal-contact"] || "",
        locationLabel || undefined
      );
      const reply = await runAiTool("think-deeper", message);
      setAiContactGuide(reply);
      setLoadingAiContact(false);
    };

    const handleAiResearchStrategy = async () => {
      setLoadingAiResearchStrategy(true);
      setAiResearchStrategy("");
      const message = buildResearchStrategyAiMessage(
        answers["research-topic"] || "",
        answers["formal-sources"] || "",
        answers["informal-sources"] || "",
        answers["balance-plan"] || ""
      );
      const reply = await runAiTool("think-deeper", message);
      setAiResearchStrategy(reply);
      setLoadingAiResearchStrategy(false);
    };

    return (
      <div className="space-y-3">
        {lesson.builderFields?.map((field) => (
          <div key={field.id}>
            <label className="text-sm font-medium block mb-1">{field.label}</label>
            {field.placeholder.length > 80 ? (
              <Textarea
                placeholder={field.placeholder}
                value={answers[field.id] || ""}
                onChange={(e) => setAnswers((prev) => ({ ...prev, [field.id]: e.target.value }))}
                className="min-h-[60px]"
              />
            ) : (
              <Input
                placeholder={field.placeholder}
                value={answers[field.id] || ""}
                onChange={(e) => setAnswers((prev) => ({ ...prev, [field.id]: e.target.value }))}
              />
            )}
          </div>
        ))}

        {lesson.reflectionPrompts?.map((prompt, i) => (
          <div key={i}>
            <label className="text-sm font-medium block mb-1">{prompt}</label>
            <Textarea
              placeholder="Write your response..."
              value={answers[`reflection-${i}`] || ""}
              onChange={(e) => setAnswers((prev) => ({ ...prev, [`reflection-${i}`]: e.target.value }))}
              className="min-h-[60px]"
            />
          </div>
        ))}

        {isWhoToContact && (
          <>
            <Button
              type="button"
              variant="outline"
              className="w-full border-teal-300 text-teal-800 hover:bg-teal-50"
              disabled={loadingAiContact}
              onClick={() => void handleAiContactGuide()}
            >
              {loadingAiContact ? (
                <>
                  <Loader2 size={16} className="mr-2 animate-spin" /> Mapping your issue to officials…
                </>
              ) : (
                <>
                  <Sparkles size={16} className="mr-2" /> AI Map My Issue — Who Should I Contact?
                </>
              )}
            </Button>
            {aiContactGuide && (
              <div className="bg-teal-50 border border-teal-200 rounded-xl p-3 text-sm text-teal-950 whitespace-pre-line">
                {stripAiFormatting(aiContactGuide)}
              </div>
            )}
          </>
        )}

        {isResearchReflection && (
          <>
            <Button
              type="button"
              variant="outline"
              className="w-full border-emerald-300 text-emerald-800 hover:bg-emerald-50"
              disabled={loadingAiResearchStrategy}
              onClick={() => void handleAiResearchStrategy()}
            >
              {loadingAiResearchStrategy ? (
                <>
                  <Loader2 size={16} className="mr-2 animate-spin" /> Stress-testing your research plan…
                </>
              ) : (
                <>
                  <Sparkles size={16} className="mr-2" /> AI Balance Check — Formal + Informal Strategy
                </>
              )}
            </Button>
            {aiResearchStrategy && (
              <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3 text-sm text-emerald-950 whitespace-pre-line">
                {stripAiFormatting(aiResearchStrategy)}
              </div>
            )}
          </>
        )}

        <Button
          onClick={() => completeWithLog("Builder work saved")}
          disabled={!lesson.builderFields?.some((f) => answers[f.id]?.trim())}
          className="w-full"
        >
          Save My Work
        </Button>
      </div>
    );
  };

  const renderReflection = () => (
    <div className="space-y-3">
      {lesson.reflectionPrompts?.map((prompt, i) => (
        <div key={i}>
          <label className="text-sm font-medium block mb-1">{prompt}</label>
          <Textarea
            placeholder="Write your reflection..."
            value={answers[`reflection-${i}`] || ""}
            onChange={(e) => setAnswers((prev) => ({ ...prev, [`reflection-${i}`]: e.target.value }))}
            className="min-h-[60px]"
          />
        </div>
      ))}
      <Textarea
        placeholder="Additional thoughts..."
        value={reflection}
        onChange={(e) => setReflection(e.target.value)}
        className="min-h-[80px]"
      />
      <Button onClick={() => completeWithLog("Reflection saved")} disabled={!reflection.trim() && !Object.values(answers).some((v) => v.trim())} className="w-full">
        Save Reflection
      </Button>
    </div>
  );

  const renderOpenEnded = () => (
    <div className="space-y-3">
      {openEndedSubmitted ? (
        <div className="rounded-xl border border-green-200 bg-green-50 p-4 space-y-2">
          <p className="text-xs font-semibold text-green-800 flex items-center gap-1">
            <CheckCircle size={14} /> Response submitted — lesson complete
          </p>
          <p className="text-sm text-green-950 whitespace-pre-wrap">{reflection}</p>
          {hasNextLesson && onNextLesson && (
            <Button type="button" className="w-full mt-1" onClick={onNextLesson}>
              Next lesson
            </Button>
          )}
        </div>
      ) : (
        <>
          <Textarea
            placeholder="Write your response..."
            value={reflection}
            onChange={(e) => setReflection(e.target.value)}
            className="min-h-[120px]"
          />
          <Button
            onClick={() => {
              setOpenEndedSubmitted(true);
              completeWithLog("Response saved");
            }}
            disabled={!reflection.trim()}
            className="w-full"
          >
            Save Response
          </Button>
        </>
      )}
    </div>
  );

  const scheduleBlocks = lesson.scheduleBlocks ?? [
    "Morning routine",
    "School/Work",
    "Afternoon activities",
    "Homework/Projects",
    "Self-care break",
    "Evening",
  ];

  const renderSchedule = () => {
    const isTimeModule = moduleId === "time-management";

    const handleAiScheduleAnalysis = async () => {
      setLoadingAiSchedule(true);
      setAiScheduleReview("");
      const message = buildScheduleAiMessage(scheduleBlocks, answers, reflection);
      const reply = await runAiTool("think-deeper", message);
      setAiScheduleReview(reply);
      setLoadingAiSchedule(false);
    };

    return (
      <div className="space-y-3">
        {isTimeModule && (
          <div className="rounded-xl border border-purple-200 bg-purple-50 p-3 text-xs text-purple-900">
            <p className="font-semibold flex items-center gap-1 mb-1">
              <Video size={14} /> Vlog reminder
            </p>
            Film yourself during the day. Narrate: &quot;I planned ___ minutes for this, but it is taking longer/shorter.&quot;
            Then log actual times below.
          </div>
        )}

        <p className="text-xs text-muted-foreground">
          {isTimeModule
            ? "For each block: enter PLANNED time before your day, then ACTUAL time after your vlog."
            : "Plan your day with realistic time blocks. Compare planned vs. actual time later."}
        </p>

        {scheduleBlocks.map((block) => (
          <Card key={block}>
            <CardContent className="p-3 space-y-2">
              <p className="text-sm font-medium">{block}</p>
              {isTimeModule ? (
                <div className="grid gap-2 sm:grid-cols-2">
                  <div>
                    <label className="text-xs text-muted-foreground block mb-1">Planned</label>
                    <Input
                      placeholder="e.g. 30 min to get ready"
                      value={answers[`${block}__planned`] || ""}
                      onChange={(e) =>
                        setAnswers((prev) => ({ ...prev, [`${block}__planned`]: e.target.value }))
                      }
                    />
                  </div>
                  <div>
                    <label className="text-xs text-muted-foreground block mb-1">Actual (after vlog)</label>
                    <Input
                      placeholder="e.g. actually took 1 hour"
                      value={answers[`${block}__actual`] || ""}
                      onChange={(e) =>
                        setAnswers((prev) => ({ ...prev, [`${block}__actual`]: e.target.value }))
                      }
                    />
                  </div>
                </div>
              ) : (
                <Input
                  placeholder="e.g., 7:00 AM - 8:00 AM: Get ready (planned: 30 min)"
                  value={answers[block] || ""}
                  onChange={(e) => setAnswers((prev) => ({ ...prev, [block]: e.target.value }))}
                />
              )}
            </CardContent>
          </Card>
        ))}

        <Textarea
          placeholder={
            isTimeModule
              ? "Vlog reflection: Where did actual time differ most from your plan? Why? (e.g. thought 30 min to get ready, took 1 hour)"
              : "Reflection: Where did your actual time differ from your plan?"
          }
          value={reflection}
          onChange={(e) => setReflection(e.target.value)}
          className="min-h-[80px]"
        />

        {isTimeModule && (
          <>
            <Button
              type="button"
              variant="outline"
              className="w-full border-purple-300 text-purple-800 hover:bg-purple-50"
              disabled={loadingAiSchedule}
              onClick={() => void handleAiScheduleAnalysis()}
            >
              {loadingAiSchedule ? (
                <>
                  <Loader2 size={16} className="mr-2 animate-spin" /> AI analyzing your schedule…
                </>
              ) : (
                <>
                  <Sparkles size={16} className="mr-2" /> AI Analyze Planned vs. Actual
                </>
              )}
            </Button>
            {aiScheduleReview && (
              <div className="bg-purple-50 border border-purple-200 rounded-xl p-3 text-sm text-purple-900 whitespace-pre-line">
                {stripAiFormatting(aiScheduleReview)}
              </div>
            )}
          </>
        )}

        <Button onClick={() => completeWithLog("Schedule saved")} disabled={isTimeModule && !reflection.trim()} className="w-full">
          Save Schedule & Vlog Reflection
        </Button>
      </div>
    );
  };

  const reviewContext = buildCurriculumReviewContext({
    lesson,
    answers,
    quizAnswers,
    quizSubmitted,
    ranking,
    matches,
    matchingSubmitted,
    reflection,
  });

  const showCoachNotes =
    moduleId === "resume-writing" ||
    moduleId === "time-management" ||
    moduleId === "government-levels" ||
    moduleId === "community-research";

  return (
    <div className="space-y-4">
      <CurriculumAiCompanion
        moduleId={moduleId}
        activityType={lesson.activityType}
        lessonTitle={lesson.title}
      />
      <CurriculumAiStage moduleId={moduleId} lessonId={lesson.id} />
      <LessonBrief content={lesson.content} objective={lesson.objective} />

      {showCoachNotes && (
        <CollapsibleCoachNotes title="Extra coach notes (optional)">
          {moduleId === "resume-writing" && <ResumeLessonGuide lessonId={lesson.id} />}
          {moduleId === "time-management" && <TimeLessonGuide lessonId={lesson.id} />}
          {moduleId === "government-levels" && <GovLessonGuide lessonId={lesson.id} />}
          {moduleId === "community-research" && <ResearchLessonGuide lessonId={lesson.id} />}
        </CollapsibleCoachNotes>
      )}

      <div data-civic-orb="work" className="space-y-4">
      {lesson.activityType === "quiz" && renderQuiz()}
      {lesson.activityType === "ranking" && renderRanking()}
      {lesson.activityType === "matching" && renderMatching()}
      {lesson.activityType === "builder" && renderBuilder()}
      {lesson.activityType === "reflection" && renderReflection()}
      {lesson.activityType === "info" && lesson.reflectionPrompts && moduleId === "time-management" && (
        <div className="space-y-3 border-t pt-3">
          <p className="text-xs font-medium text-muted-foreground">Apply to your vlog & schedule:</p>
          {lesson.reflectionPrompts.map((prompt, i) => (
            <div key={i}>
              <label className="text-sm font-medium block mb-1">{prompt}</label>
              <Textarea
                placeholder="Write your response..."
                value={answers[`reflection-${i}`] || ""}
                onChange={(e) => setAnswers((prev) => ({ ...prev, [`reflection-${i}`]: e.target.value }))}
                className="min-h-[60px]"
              />
            </div>
          ))}
        </div>
      )}
      {lesson.activityType === "open-ended" && renderOpenEnded()}
      {lesson.activityType === "schedule" && renderSchedule()}
      {lesson.activityType === "info" && (
        <Button onClick={() => completeWithLog("Lesson saved")} className="w-full">
          Save & Continue
        </Button>
      )}
      </div>

      <div className="flex flex-wrap gap-2 pt-2 border-t border-border/60 mt-4">
        {lesson.hasExplainSimply && (
          <ExplainSimply topic={lesson.aiTopic || lesson.title} defaultText={lesson.content} />
        )}
        <ThinkDeeper
          topic={lesson.aiTopic || lesson.title}
          slideContent={lesson.content}
          activityType={reviewContext.activityType}
          studentWork={reviewContext.studentWork}
        />
      </div>
    </div>
  );
}
