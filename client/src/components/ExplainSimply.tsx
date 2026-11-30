import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Lightbulb } from "lucide-react";
import { stripAiFormatting } from "@shared/aiText";
import { runAiTool } from "@/lib/aiClient";

interface ExplainSimplyProps {
  topic: string;
  defaultText?: string;
  className?: string;
}

const readingLevels = [
  { value: "elementary", label: "Elementary school language" },
  { value: "middle", label: "Middle school language" },
  { value: "everyday", label: "Everyday plain language" },
  { value: "metaphor", label: "Use metaphors & analogies" },
  { value: "story", label: "Tell it as a story" },
];

export default function ExplainSimply({ topic, defaultText, className }: ExplainSimplyProps) {
  const [level, setLevel] = useState("everyday");
  const [result, setResult] = useState("");
  const [loading, setLoading] = useState(false);
  const [expanded, setExpanded] = useState(false);

  const handleExplain = async () => {
    setLoading(true);
    setExpanded(true);
    setResult("");

    const textToExplain = defaultText || topic;
    const message = `Explain this concept in ${readingLevels.find((l) => l.value === level)?.label || "simple language"}:\n\n${textToExplain}\n\nUse metaphors, personification, or analogies to make it digestible. Keep it accessible and engaging for a high school student who is new to civics.`;

    const reply = await runAiTool("simplify", message);
    setResult(stripAiFormatting(reply));
    setLoading(false);
  };

  return (
    <div className={className}>
      <div className="flex items-center gap-2 flex-wrap">
        <Select value={level} onValueChange={setLevel}>
          <SelectTrigger className="w-48 h-8 text-xs">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {readingLevels.map((l) => (
              <SelectItem key={l.value} value={l.value}>{l.label}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Button
          variant="outline"
          size="sm"
          onClick={() => void handleExplain()}
          disabled={loading}
          className="border-amber-300 text-amber-700 hover:bg-amber-50"
        >
          <Lightbulb size={16} className="mr-1" />
          {loading ? "Explaining..." : "Explain It Simply"}
        </Button>
      </div>
      {expanded && result && (
        <div className="mt-3 bg-amber-50 border border-amber-200 rounded-xl p-3 text-sm text-amber-900 whitespace-pre-line">
          {result}
        </div>
      )}
    </div>
  );
}
