import { useState } from "react";
import { ChevronDown, ChevronUp, BookOpen } from "lucide-react";
import { briefLessonContent } from "@/lib/curriculumAiGuide";

interface Props {
  content: string;
  objective?: string;
}

/** Short briefing up front; full directions behind one tap. */
export default function LessonBrief({ content, objective }: Props) {
  const [open, setOpen] = useState(false);
  const brief = briefLessonContent(content, 150);

  return (
    <div className="rounded-2xl border border-blue-200/80 bg-blue-50/70 dark:bg-blue-950/20 dark:border-blue-900/50 overflow-hidden" data-civic-orb="brief">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="w-full text-left p-3 flex items-start gap-2"
      >
        <BookOpen size={16} className="text-blue-600 mt-0.5 shrink-0" />
        <div className="flex-1 min-w-0">
          {objective && (
            <p className="text-xs font-semibold text-blue-900 dark:text-blue-100 mb-1">
              Goal: {objective}
            </p>
          )}
          {open ? (
            <p className="whitespace-pre-line text-sm text-blue-900/90 dark:text-blue-100/90 leading-snug">
              {content}
            </p>
          ) : (
            <p className="text-sm text-blue-900/90 dark:text-blue-100/90 leading-snug">{brief}</p>
          )}
        </div>
        <span className="text-[11px] text-blue-700 dark:text-blue-300 inline-flex items-center gap-0.5 shrink-0 mt-0.5">
          {open ? (
            <>
              Hide <ChevronUp size={12} />
            </>
          ) : (
            <>
              Details <ChevronDown size={12} />
            </>
          )}
        </span>
      </button>
    </div>
  );
}
