import AIToolPage from "@/components/AIToolPage";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export default function AISimplify() {
  return (
    <AIToolPage
      title="Explain It Simply"
      description="Paste any civic concept, policy document, or jargon-filled text. AI will break it down using metaphors, analogies, and language you choose."
      placeholder="Paste text or type a concept (e.g., local accountability planning, referendum, lobbying, school board governance)..."
      tool="simplify"
      buildMessage={(input, extras) =>
        `Explain this in ${extras?.level || "everyday plain language"}:\n\n${input}\n\nUse metaphors, personification, or analogies. Make it digestible and engaging for a high school student.`
      }
      defaultExtras={{ level: "everyday plain language" }}
      extraFields={(onChange) => (
        <div>
          <label className="text-sm font-medium mb-1 block">Reading Level</label>
          <Select defaultValue="everyday plain language" onValueChange={(v) => onChange("level", v)}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="elementary school language">Elementary school language</SelectItem>
              <SelectItem value="middle school language">Middle school language</SelectItem>
              <SelectItem value="everyday plain language">Everyday plain language</SelectItem>
              <SelectItem value="metaphors and analogies">Metaphors & analogies</SelectItem>
              <SelectItem value="a story or narrative">Tell it as a story</SelectItem>
            </SelectContent>
          </Select>
        </div>
      )}
    />
  );
}
