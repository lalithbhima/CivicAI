import { useState, type ReactNode } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";

/** Collapses verbose lesson guides so the AI stage stays front-and-center. */
export default function CollapsibleCoachNotes({
  title = "Coach notes",
  children,
}: {
  title?: string;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(false);

  return (
    <div className="rounded-xl border border-border/70 bg-muted/20 overflow-hidden">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="w-full flex items-center justify-between px-3 py-2 text-left text-xs font-medium text-muted-foreground hover:text-foreground"
      >
        <span>{title}</span>
        {open ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
      </button>
      {open && <div className="px-3 pb-3 space-y-2">{children}</div>}
    </div>
  );
}
