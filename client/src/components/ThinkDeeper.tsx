import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Sparkles, Loader2 } from "lucide-react";
import { stripAiFormatting } from "@shared/aiText";
import { runThinkDeeperReview } from "@/lib/aiClient";
import { logStudentWork } from "@/lib/activityLog";
import { useAuth } from "@/contexts/AuthContext";
import { useLocationContext } from "@/contexts/LocationContext";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface ThinkDeeperProps {
  topic: string;
  /** @deprecated use slideContent */
  context?: string;
  slideContent?: string;
  activityType?: string;
  /** Pre-filled work (quiz answers, journal entry, etc.) — optional */
  studentWork?: string;
  className?: string;
  coachingFocus?: string;
  toolContext?: string;
  title?: string;
  description?: string;
}

export default function ThinkDeeper({
  topic,
  context,
  slideContent,
  activityType,
  studentWork,
  className,
  coachingFocus,
  toolContext,
  title,
  description,
}: ThinkDeeperProps) {
  const { firebaseUser } = useAuth();
  const { locationLabel } = useLocationContext();
  const [result, setResult] = useState("");
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);

  const resolvedWork = (studentWork || context || "").trim();

  const handleThinkDeeper = async () => {
    setLoading(true);
    setOpen(true);
    setResult("");

    const reply = await runThinkDeeperReview({
      topic,
      slideContent: slideContent || context,
      activityType,
      studentWork: resolvedWork || undefined,
      locationLabel: locationLabel || undefined,
      coachingFocus,
      toolContext,
    });
    setResult(reply);
    logStudentWork(
      {
        category: "think-deeper",
        title: `Think Deeper — ${topic}`,
        work: [
          resolvedWork ? `Student work:\n${resolvedWork}` : "",
          toolContext ? `Screen context:\n${toolContext}` : "",
          `AI review:\n${reply}`,
        ]
          .filter(Boolean)
          .join("\n\n"),
      },
      firebaseUser?.uid,
    );
    setLoading(false);
  };

  const dialogTitle = title || "In-Depth Review";
  const dialogDescription =
    description ||
    `AI feedback on ${topic.toLowerCase()}${locationLabel ? ` — tailored to ${locationLabel}` : ""}.`;

  return (
    <div className={className}>
      <Button
        variant="outline"
        size="sm"
        onClick={() => void handleThinkDeeper()}
        disabled={loading}
        className="border-purple-300 text-purple-700 hover:bg-purple-50"
      >
        <Sparkles size={16} className="mr-1" />
        {loading ? "Analyzing..." : "Think Deeper"}
      </Button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-sm mx-auto max-h-[85vh] flex flex-col rounded-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-purple-800">
              <Sparkles size={18} /> {dialogTitle}
            </DialogTitle>
            <DialogDescription>{dialogDescription}</DialogDescription>
          </DialogHeader>

          <div className="flex-1 overflow-y-auto min-h-[200px]">
            {loading && (
              <div className="flex flex-col items-center justify-center py-12 text-purple-700 gap-3">
                <Loader2 className="animate-spin" size={32} />
                <p className="text-sm">Reviewing this screen and your work…</p>
              </div>
            )}
            {!loading && result && (
              <div className="bg-purple-50 border border-purple-200 rounded-xl p-4 text-sm text-purple-900 whitespace-pre-line leading-relaxed">
                {stripAiFormatting(result)}
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
