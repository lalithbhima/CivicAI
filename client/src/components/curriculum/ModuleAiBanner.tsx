import { useState } from "react";
import { ChevronDown, ChevronUp, Sparkles } from "lucide-react";
import { briefLessonContent } from "@/lib/curriculumAiGuide";

interface Props {
  title: string;
  description: string;
  objectives: string[];
  accentClass?: string;
}

/** Compact module intro — short blurb, objectives behind one tap. */
export default function ModuleAiBanner({
  title,
  description,
  objectives,
  accentClass = "border-primary/25 bg-primary/5",
}: Props) {
  const [open, setOpen] = useState(false);
  const brief = briefLessonContent(description, 120);

  return (
    <div className={`rounded-2xl border ${accentClass} p-3 space-y-2`}>
      <div className="flex items-start gap-2">
        <div className="h-8 w-8 rounded-full bg-primary/15 text-primary flex items-center justify-center shrink-0">
          <Sparkles size={14} />
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-xs font-semibold text-foreground">{title}</p>
          <p className="text-xs text-muted-foreground leading-snug mt-0.5">
            {open ? description : brief}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          className="text-[11px] text-muted-foreground hover:text-foreground inline-flex items-center gap-0.5 shrink-0"
        >
          {open ? (
            <>
              Less <ChevronUp size={12} />
            </>
          ) : (
            <>
              Goals <ChevronDown size={12} />
            </>
          )}
        </button>
      </div>
      {open && (
        <ul className="text-[11px] space-y-1 list-disc pl-5 text-muted-foreground border-t border-border/50 pt-2">
          {objectives.map((o) => (
            <li key={o}>{o}</li>
          ))}
        </ul>
      )}
    </div>
  );
}
