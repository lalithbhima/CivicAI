import { AlertCircle, Bot, RefreshCw, Search, Sparkles, Target } from "lucide-react";
import { RESUME_MODULE_OBJECTIVES } from "@/data/resumeLessonContent";

interface ResumeLessonGuideProps {
  lessonId: string;
}

export default function ResumeLessonGuide({ lessonId }: ResumeLessonGuideProps) {
  return (
    <div className="space-y-3">
      <div className="rounded-xl border-2 border-amber-300 bg-amber-50 p-3 text-sm text-amber-950">
        <p className="font-bold flex items-center gap-2 mb-2">
          <AlertCircle size={16} /> Pro Youth Resume Lesson — What You Must Take Away
        </p>
        <ul className="space-y-1.5 text-xs leading-relaxed list-disc pl-4">
          {RESUME_MODULE_OBJECTIVES.map((obj) => (
            <li key={obj}>{obj}</li>
          ))}
        </ul>
      </div>

      {lessonId === "resume-ranking" && (
        <div className="grid gap-2 sm:grid-cols-2">
          <div className="rounded-xl border border-purple-200 bg-purple-50 p-3 text-xs text-purple-900">
            <p className="font-semibold flex items-center gap-1 mb-1">
              <Target size={14} /> No correct answer
            </p>
            Rank by professionalism for a role you choose. Another student may rank differently — that is the point.
          </div>
          <div className="rounded-xl border border-blue-200 bg-blue-50 p-3 text-xs text-blue-900">
            <p className="font-semibold flex items-center gap-1 mb-1">
              <Search size={14} /> Research first
            </p>
            Investigate the company, role, and industry before picking a format. What works for a tech startup may fail for city government.
          </div>
          <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-900">
            <p className="font-semibold flex items-center gap-1 mb-1">
              <Bot size={14} /> AI screening
            </p>
            ATS and college AI tools scan for keywords from the posting. Missing terms can mean rejection before a human reads your application.
          </div>
          <div className="rounded-xl border border-green-200 bg-green-50 p-3 text-xs text-green-900">
            <p className="font-semibold flex items-center gap-1 mb-1">
              <RefreshCw size={14} /> Adapt every time
            </p>
            Same experiences, different phrasing and design — customize for each job, internship, or college application.
          </div>
        </div>
      )}

      {lessonId === "ai-resume-screening" && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-900">
          <p className="font-semibold flex items-center gap-1 mb-1">
            <Bot size={14} /> Read carefully
          </p>
          Employers and colleges use AI to filter applications. Keyword match, clear structure, and role-specific language determine whether you reach a human reviewer.
        </div>
      )}

      {lessonId === "resume-mad-libs" && (
        <div className="rounded-xl border border-green-200 bg-green-50 p-3 text-xs text-green-900">
          <p className="font-semibold flex items-center gap-1 mb-1">
            <Sparkles size={14} /> Build for one opportunity
          </p>
          Do not write a generic resume. Pick a real posting, mirror its keywords honestly, and choose a format that fits that organization.
        </div>
      )}
    </div>
  );
}
