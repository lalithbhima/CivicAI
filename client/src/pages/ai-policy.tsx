import AIToolPage from "@/components/AIToolPage";
import { useLocationContext } from "@/contexts/LocationContext";

export default function AIPolicy() {
  const { locationLabel, location } = useLocationContext();

  return (
    <AIToolPage
      title="Create Your Own Policy"
      description={
        locationLabel
          ? `Describe a community problem in ${locationLabel} and get a region-specific policy proposal.`
          : "Describe a community problem and get help drafting a simple policy idea. Set your address in Settings for local proposals."
      }
      placeholder={
        location
          ? `e.g. More safe bike lanes near my school in ${location.city}`
          : "e.g. More safe bike lanes near my school"
      }
      tool="policy"
      buildMessage={(input) => {
        const loc = locationLabel ? ` The student is in ${locationLabel}.` : "";
        return `Help me draft a student-friendly civic policy proposal for:${loc}\n\nProblem / idea: ${input}\n\nUse Need, Goal, Plan, and Call to Action. Name specific local officials, agencies, or funding sources for their region when possible.`;
      }}
    />
  );
}
