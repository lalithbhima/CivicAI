import { ExternalLink, Scale, Search, Sparkles, Users, BookOpen } from "lucide-react";
import {
  RESEARCH_MODULE_OBJECTIVES,
  RESEARCH_RANKING_CRITERIA,
  RESEARCH_NO_WRONG_ANSWER,
  RANCHO_RESEARCH_TOOLS,
} from "@/data/researchLessonContent";

interface ResearchLessonGuideProps {
  lessonId: string;
}

export default function ResearchLessonGuide({ lessonId }: ResearchLessonGuideProps) {
  return (
    <div className="space-y-3">
      <div className="rounded-xl border-2 border-emerald-300 bg-emerald-50 p-3 text-sm text-emerald-950">
        <p className="font-bold flex items-center gap-2 mb-2">
          <BookOpen size={16} /> Community Research — What You Must Learn
        </p>
        <ul className="space-y-1.5 text-xs leading-relaxed list-disc pl-4">
          {RESEARCH_MODULE_OBJECTIVES.map((obj) => (
            <li key={obj}>{obj}</li>
          ))}
        </ul>
      </div>

      <div className="rounded-xl border-2 border-amber-400 bg-amber-50 p-3 text-xs text-amber-950">
        <p className="font-semibold flex items-center gap-1 mb-1">
          <Scale size={14} /> No correct ranking — like resume writing
        </p>
        <p className="leading-relaxed whitespace-pre-line">{RESEARCH_NO_WRONG_ANSWER}</p>
      </div>

      {lessonId === "source-ranking" && (
        <>
          <div className="grid gap-2 sm:grid-cols-2">
            <div className="rounded-xl border border-blue-200 bg-blue-50 p-3 text-xs text-blue-900">
              <p className="font-semibold flex items-center gap-1 mb-1">
                <Search size={14} /> Step 1: Pick your topic
              </p>
              Name a Rancho Cordova (or local) issue — safety, parks, housing, youth programs, etc.
            </div>
            <div className="rounded-xl border border-purple-200 bg-purple-50 p-3 text-xs text-purple-900">
              <p className="font-semibold flex items-center gap-1 mb-1">
                <Scale size={14} /> Step 2: Choose criteria
              </p>
              Rank sources by reliability, trustworthiness, accuracy, relevance, and more.
            </div>
            <div className="rounded-xl border border-green-200 bg-green-50 p-3 text-xs text-green-900">
              <p className="font-semibold flex items-center gap-1 mb-1">
                <Users size={14} /> Step 3: Rank & debate
              </p>
              Order sources — discuss with your table why formal vs informal sources move up or down.
            </div>
            <div className="rounded-xl border border-indigo-200 bg-indigo-50 p-3 text-xs text-indigo-900">
              <p className="font-semibold flex items-center gap-1 mb-1">
                <Sparkles size={14} /> Step 4: AI research coach
              </p>
              Get a personalized formal + informal research plan for your topic.
            </div>
          </div>

          <details className="rounded-xl border border-gray-200 bg-gray-50 p-3 text-xs text-gray-800" open>
            <summary className="font-semibold cursor-pointer">Ranking criteria (use all that apply)</summary>
            <ul className="mt-2 space-y-1 list-disc pl-4 leading-relaxed">
              {RESEARCH_RANKING_CRITERIA.map((c) => (
                <li key={c}>{c}</li>
              ))}
            </ul>
          </details>
        </>
      )}

      <div className="rounded-xl border-2 border-teal-300 bg-teal-50/80 p-3 space-y-2">
        <p className="font-bold text-xs text-teal-900 flex items-center gap-1">
          <ExternalLink size={14} /> Rancho Cordova Research Tools
        </p>
        <p className="text-[11px] text-teal-800">
          Dedicated local resources — formal (official) and informal (resident voices). Use these while ranking and planning research.
        </p>
        <div className="space-y-2 max-h-48 overflow-y-auto">
          {RANCHO_RESEARCH_TOOLS.map((tool) => (
            <a
              key={tool.url + tool.label}
              href={tool.url}
              target="_blank"
              rel="noopener noreferrer"
              className="block rounded-lg border border-teal-200 bg-white p-2 hover:bg-teal-50 transition-colors"
            >
              <p className="text-xs font-medium text-teal-900 flex items-center gap-1">
                {tool.label}
                <ExternalLink size={10} className="shrink-0 opacity-60" />
              </p>
              <p className="text-[10px] text-muted-foreground mt-0.5">{tool.description}</p>
              <span
                className={`inline-block mt-1 text-[10px] px-1.5 py-0.5 rounded-full ${
                  tool.type === "formal"
                    ? "bg-blue-100 text-blue-800"
                    : tool.type === "informal"
                    ? "bg-purple-100 text-purple-800"
                    : "bg-gray-100 text-gray-700"
                }`}
              >
                {tool.type === "formal" ? "Formal" : tool.type === "informal" ? "Informal" : "Both"}
              </span>
            </a>
          ))}
        </div>
      </div>

      {lessonId === "research-reflection" && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50/80 p-3 text-xs text-emerald-900">
          Build a research strategy that uses official Rancho Cordova sources for unbiased facts AND resident voices for
          stakeholder feelings. Use AI to stress-test your plan.
        </div>
      )}
    </div>
  );
}
