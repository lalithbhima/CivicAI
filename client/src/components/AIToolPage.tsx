import { useState, useRef, useEffect, useCallback } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { ArrowLeft, Send, Sparkles } from "lucide-react";
import { stripAiFormatting } from "@shared/aiText";
import { runAiTool } from "@/lib/aiClient";
import { logStudentWork } from "@/lib/activityLog";
import { useAuth } from "@/contexts/AuthContext";
import VerifiedSourceBadges from "@/components/VerifiedSourceBadges";
import { pickVerifiedSourcesForText } from "@/lib/verifiedSources";

interface AIToolPageProps {
  title: string;
  description: string;
  placeholder: string;
  tool: "summarize" | "quiz" | "scenario" | "voice" | "policy" | "simplify" | "think-deeper" | "journal" | "resume";
  extraFields?: (onExtraChange: (name: string, value: string) => void) => React.ReactNode;
  buildMessage: (input: string, extras?: Record<string, string>) => string;
  defaultExtras?: Record<string, string>;
}

export default function AIToolPage({
  title,
  description,
  placeholder,
  tool,
  extraFields,
  buildMessage,
  defaultExtras = {},
}: AIToolPageProps) {
  const loadingLabels: Record<string, string> = {
    summarize: "Summarizing…",
    quiz: "Generating quiz…",
    scenario: "Building scenario…",
    policy: "Drafting policy…",
    simplify: "Simplifying…",
    voice: "Thinking…",
    journal: "Reviewing…",
    resume: "Coaching…",
    "think-deeper": "Thinking deeper…",
  };
  const loadingLabel = loadingLabels[tool] || "Generating…";
  const { firebaseUser } = useAuth();
  const [, navigate] = useLocation();
  const [input, setInput] = useState("");
  const [extras, setExtras] = useState<Record<string, string>>(defaultExtras);
  const [result, setResult] = useState("");
  const [loading, setLoading] = useState(false);
  const resultRef = useRef<HTMLDivElement>(null);

  const handleExtraChange = useCallback((name: string, value: string) => {
    setExtras((prev) => ({ ...prev, [name]: value }));
  }, []);

  useEffect(() => {
    if (resultRef.current) {
      resultRef.current.scrollTop = resultRef.current.scrollHeight;
    }
  }, [result]);

  const handleSubmit = async () => {
    if (!input.trim() || loading) return;
    setLoading(true);
    setResult("");

    try {
      const message = buildMessage(input, extras);
      const reply = await runAiTool(tool, message);
      const formatted = stripAiFormatting(reply);
      setResult(formatted);
      logStudentWork(
        {
          category: "ai-tool",
          title: `${title} — generated`,
          activityType: tool,
          work: [`Input:\n${input}`, extras && Object.keys(extras).length ? `\nOptions:\n${JSON.stringify(extras, null, 2)}` : "", `\nResult:\n${formatted}`]
            .filter(Boolean)
            .join("\n"),
        },
        firebaseUser?.uid
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="civicai-overlay p-0">
      <div className="sticky top-0 z-20 flex items-center gap-3 px-4 py-3 bg-white/80 backdrop-blur rounded-b-xl shadow">
        <Button size="icon" variant="ghost" onClick={() => navigate("/")}>
          <ArrowLeft />
        </Button>
        <div className="flex items-center gap-2">
          <Sparkles className="text-purple-400 animate-pulse" size={24} />
          <h1 className="text-lg font-bold text-purple-700">{title}</h1>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
        <p className="text-sm text-muted-foreground text-center">{description}</p>

        {extraFields?.(handleExtraChange)}

        <Textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={placeholder}
          className="min-h-[120px] rounded-xl focus:ring-purple-300"
          disabled={loading}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              handleSubmit();
            }
          }}
        />

        <Button
          onClick={handleSubmit}
          disabled={loading || !input.trim()}
          className="w-full bg-purple-500 hover:bg-purple-600 text-white"
        >
          {loading ? (
            <span className="flex items-center gap-2">
              <Sparkles className="animate-spin" size={18} /> {loadingLabel}
            </span>
          ) : (
            <span className="flex items-center gap-2">
              <Send size={18} /> Generate
            </span>
          )}
        </Button>

        {result && (
          <div className="space-y-3">
            <div
              ref={resultRef}
              className="bg-purple-50 border border-purple-200 rounded-xl p-4 text-sm text-purple-900 whitespace-pre-line shadow-inner max-h-[50vh] overflow-y-auto"
            >
              {result}
            </div>
            <div className="rounded-xl border bg-white/80 p-3">
              <VerifiedSourceBadges
                text={result}
                sources={pickVerifiedSourcesForText(`${result}\n${input}`, 5).map((s) => ({
                  url: s.url,
                  title: s.title,
                }))}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
