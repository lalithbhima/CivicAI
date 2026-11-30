import { useRoute, useLocation } from "wouter";
import { ArrowLeft, CheckCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getModuleById, type CurriculumLesson } from "@/data/curriculumData";
import { resolveLessonWithVariation } from "@/lib/curriculumVariations";
import CurriculumActivity from "@/components/CurriculumActivity";
import ModuleAiBanner from "@/components/curriculum/ModuleAiBanner";
import { useState, useEffect } from "react";
import { RESUME_MODULE_DESCRIPTION, RESUME_MODULE_OBJECTIVES } from "@/data/resumeLessonContent";
import { TIME_MODULE_DESCRIPTION, TIME_MODULE_OBJECTIVES } from "@/data/timeLessonContent";
import { GOV_MODULE_DESCRIPTION, GOV_MODULE_OBJECTIVES } from "@/data/govLessonContent";
import { RESEARCH_MODULE_DESCRIPTION, RESEARCH_MODULE_OBJECTIVES } from "@/data/researchLessonContent";
import { useToast } from "@/hooks/use-toast";
import {
  getLessonPillTone,
  loadCurriculumProgress,
  markLessonComplete,
} from "@/lib/curriculumProgress";

const MODULE_BANNERS: Record<
  string,
  { title: string; description: string; objectives: string[]; accentClass: string }
> = {
  "resume-writing": {
    title: "Resume Writing & Professional Presentation",
    description: RESUME_MODULE_DESCRIPTION,
    objectives: RESUME_MODULE_OBJECTIVES,
    accentClass: "border-primary/30 bg-primary/5",
  },
  "time-management": {
    title: "Time Management & Planning",
    description: TIME_MODULE_DESCRIPTION,
    objectives: TIME_MODULE_OBJECTIVES,
    accentClass: "border-teal-400/40 bg-teal-50/80",
  },
  "government-levels": {
    title: "Types of Government",
    description: GOV_MODULE_DESCRIPTION,
    objectives: GOV_MODULE_OBJECTIVES,
    accentClass: "border-indigo-400/40 bg-indigo-50/80",
  },
  "community-research": {
    title: "Community Research",
    description: RESEARCH_MODULE_DESCRIPTION,
    objectives: RESEARCH_MODULE_OBJECTIVES,
    accentClass: "border-emerald-400/40 bg-emerald-50/80",
  },
};

export default function CurriculumModule() {
  const [, params] = useRoute("/curriculum/:moduleId");
  const [, navigate] = useLocation();
  const moduleId = params?.moduleId || "";
  const mod = getModuleById(moduleId);
  const [activeLesson, setActiveLesson] = useState(0);
  const [progress, setProgress] = useState(() => loadCurriculumProgress());
  const [resolvedLesson, setResolvedLesson] = useState<CurriculumLesson | null>(null);
  const [activityKey, setActivityKey] = useState(0);
  const { toast } = useToast();

  useEffect(() => {
    if (!mod) return;
    setResolvedLesson(resolveLessonWithVariation(mod.lessons[activeLesson]));
    setActivityKey((k) => k + 1);
  }, [activeLesson, moduleId, mod]);

  useEffect(() => {
    setProgress(loadCurriculumProgress());
  }, [moduleId]);

  if (!mod) {
    return (
      <div className="p-4 text-center">
        <p>Module not found.</p>
        <Button onClick={() => navigate("/curriculum")} className="mt-4">Back to Curriculum</Button>
      </div>
    );
  }

  if (!resolvedLesson) {
    return (
      <div className="p-4 text-center">
        <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto" />
      </div>
    );
  }

  const handleComplete = (score?: { correct: number; total: number }) => {
    const next = markLessonComplete(resolvedLesson.id, score);
    setProgress(next);
    const perfect = score && score.total > 0 && score.correct >= score.total;
    const partial = score && score.total > 0 && score.correct < score.total;
    toast({
      title: perfect ? "Perfect — lesson complete!" : partial ? "Submitted — lesson complete" : "Lesson saved!",
      description: score && score.total > 0
        ? `${score.correct}/${score.total} correct. Review your answers below.`
        : `Completed: ${resolvedLesson.title}`,
    });
    // Stay on this lesson so students can review correct/wrong answers
  };

  const banner = MODULE_BANNERS[moduleId];

  return (
    <div className="pb-20">
      <div className="sticky top-0 z-10 bg-background/95 backdrop-blur border-b px-4 py-3 flex items-center gap-2">
        <Button size="icon" variant="ghost" onClick={() => navigate("/curriculum")}>
          <ArrowLeft size={20} />
        </Button>
        <div className="flex-1 min-w-0">
          <h1 className="font-bold text-sm truncate">{mod.title}</h1>
          <p className="text-xs text-muted-foreground">Lesson {activeLesson + 1} of {mod.lessons.length}</p>
        </div>
      </div>

      <div className="px-4 py-2 flex gap-1 overflow-x-auto">
        {mod.lessons.map((l, i) => {
          const tone = getLessonPillTone(l.id, progress);
          const pillClass =
            i === activeLesson
              ? "bg-primary text-white"
              : tone === "green"
                ? "bg-green-100 text-green-700"
                : tone === "yellow"
                  ? "bg-amber-100 text-amber-800"
                  : "bg-muted text-muted-foreground";
          return (
            <button
              key={l.id}
              onClick={() => setActiveLesson(i)}
              className={`px-2 py-1 rounded-full text-xs whitespace-nowrap flex items-center gap-1 transition-colors ${pillClass}`}
            >
              {tone !== "none" && <CheckCircle size={10} />}
              {l.title}
            </button>
          );
        })}
      </div>

      <div className="p-4 space-y-3">
        {banner ? (
          <ModuleAiBanner
            title={banner.title}
            description={banner.description}
            objectives={banner.objectives}
            accentClass={banner.accentClass}
          />
        ) : (
          <ModuleAiBanner
            title={mod.title}
            description={mod.description}
            objectives={mod.lessons.map((l) => l.objective).filter(Boolean).slice(0, 4)}
            accentClass="border-primary/20 bg-gradient-to-br from-primary/5 to-secondary/10"
          />
        )}

        <div>
          <h2 className="font-bold text-lg leading-tight">{resolvedLesson.title}</h2>
          <p className="text-xs text-muted-foreground mt-1.5 flex flex-wrap items-center gap-1.5">
            <span
              className={`inline-block px-2 py-0.5 rounded-full ${
                resolvedLesson.activityType === "quiz" || resolvedLesson.activityType === "matching"
                  ? "bg-blue-100 text-blue-700"
                  : "bg-purple-100 text-purple-700"
              }`}
            >
              {resolvedLesson.activityType === "quiz" || resolvedLesson.activityType === "matching"
                ? "Has correct answers"
                : "Guided practice"}
            </span>
          </p>
        </div>

        <CurriculumActivity
          key={`${resolvedLesson.id}-${activityKey}`}
          lesson={resolvedLesson}
          moduleId={moduleId}
          onComplete={handleComplete}
          hasNextLesson={activeLesson < mod.lessons.length - 1}
          onNextLesson={() => setActiveLesson((i) => Math.min(i + 1, mod.lessons.length - 1))}
        />
      </div>
    </div>
  );
}
