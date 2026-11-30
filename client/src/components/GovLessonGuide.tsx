import { Users, Landmark, Sparkles, MapPin, MessageCircle } from "lucide-react";
import {
  GOV_MODULE_OBJECTIVES,
  GOV_TABLE_DISCUSSION,
  GOV_CANONICAL_EXAMPLES,
} from "@/data/govLessonContent";

interface GovLessonGuideProps {
  lessonId: string;
}

export default function GovLessonGuide({ lessonId }: GovLessonGuideProps) {
  return (
    <div className="space-y-3">
      <div className="rounded-xl border-2 border-indigo-300 bg-indigo-50 p-3 text-sm text-indigo-950">
        <p className="font-bold flex items-center gap-2 mb-2">
          <Landmark size={16} /> Types of Government — What You Must Learn
        </p>
        <ul className="space-y-1.5 text-xs leading-relaxed list-disc pl-4">
          {GOV_MODULE_OBJECTIVES.map((obj) => (
            <li key={obj}>{obj}</li>
          ))}
        </ul>
      </div>

      {lessonId === "gov-quiz" && (
        <>
          <div className="rounded-xl border-2 border-amber-400 bg-amber-50 p-3 text-xs text-amber-950">
            <p className="font-semibold flex items-center gap-1 mb-2">
              <Users size={14} /> Table group protocol — discuss before you submit
            </p>
            <p className="whitespace-pre-line leading-relaxed">{GOV_TABLE_DISCUSSION}</p>
          </div>

          <div className="grid gap-2 sm:grid-cols-2">
            <div className="rounded-xl border border-blue-200 bg-blue-50 p-3 text-xs text-blue-900">
              <p className="font-semibold flex items-center gap-1 mb-1">
                <MessageCircle size={14} /> Step 1: Answer individually
              </p>
              Pick Local, State, or Federal for each action — cover budgets, parks, courts, roads, schools, elections, and more.
            </div>
            <div className="rounded-xl border border-purple-200 bg-purple-50 p-3 text-xs text-purple-900">
              <p className="font-semibold flex items-center gap-1 mb-1">
                <Users size={14} /> Step 2: Table debate
              </p>
              Compare answers on gray-area questions (marked below). It is OK if your table disagrees before checking.
            </div>
            <div className="rounded-xl border border-green-200 bg-green-50 p-3 text-xs text-green-900">
              <p className="font-semibold flex items-center gap-1 mb-1">
                <Landmark size={14} /> Step 3: Check & learn
              </p>
              Submit to see explanations and discuss notes — learn who is PRIMARY even when multiple levels overlap.
            </div>
            <div className="rounded-xl border border-indigo-200 bg-indigo-50 p-3 text-xs text-indigo-900">
              <p className="font-semibold flex items-center gap-1 mb-1">
                <Sparkles size={14} /> Step 4: AI power-up
              </p>
              Use AI to get discussion prompts, a personalized &quot;who to contact&quot; guide, and fixes for mistakes.
            </div>
          </div>

          <details className="rounded-xl border border-gray-200 bg-gray-50 p-3 text-xs text-gray-800">
            <summary className="font-semibold cursor-pointer">All example topics covered in this module</summary>
            <p className="mt-2 whitespace-pre-line leading-relaxed">{GOV_CANONICAL_EXAMPLES}</p>
          </details>
        </>
      )}

      {lessonId === "who-to-contact" && (
        <div className="rounded-xl border border-teal-200 bg-teal-50 p-3 text-xs text-teal-900 space-y-2">
          <p className="font-semibold flex items-center gap-1">
            <MapPin size={14} /> Apply the quiz — map your issue to real contacts
          </p>
          <p>
            Pick a real community issue. Name specific officials at local, state, and federal levels and what you would ask
            each to do. Use AI to verify you are starting with the right level and strengthen your asks.
          </p>
        </div>
      )}
    </div>
  );
}
