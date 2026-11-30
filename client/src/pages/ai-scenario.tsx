import AIToolPage from "@/components/AIToolPage";

export default function AIScenario() {
  return (
    <AIToolPage
      title="Scenario Generator"
      description="Generate a real-world civic scenario for practice, discussion, or debate."
      placeholder="e.g. A new park is being planned in Folsom and neighbors disagree"
      tool="scenario"
      buildMessage={(input) => `Generate a civic scenario about: ${input}`}
    />
  );
}
