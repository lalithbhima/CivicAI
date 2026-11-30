import AIToolPage from "@/components/AIToolPage";

export default function AISummarizer() {
  return (
    <AIToolPage
      title="AI Summarizer"
      description="Paste any article, document, or civic text and get a summary at your chosen reading level."
      placeholder="Paste text to summarize…"
      tool="summarize"
      defaultExtras={{ grade: "12" }}
      extraFields={(onExtraChange) => (
        <select
          name="grade"
          defaultValue="12"
          onChange={(e) => onExtraChange("grade", e.target.value)}
          className="w-full px-3 py-2 border rounded-xl mb-2 text-sm"
        >
          <option value="2">Grade K-2</option>
          <option value="5">Grade 3-5</option>
          <option value="12">High School (9-12)</option>
          <option value="8">Grade 6-8</option>
        </select>
      )}
      buildMessage={(input, extras) =>
        `Summarize the following text for ${extras?.grade === "12" ? "high school" : `grade ${extras?.grade || "12"}`} students:\n\n${input}`
      }
    />
  );
}
