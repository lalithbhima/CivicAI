import ThinkDeeper from "@/components/ThinkDeeper";

interface CivicAcademyThinkDeeperProps {
  topic: string;
  slideContent?: string;
  activityType?: string;
  studentWork?: string;
  toolContext?: string;
  coachingFocus?: string;
}

/** Think Deeper button for Civic Academy screens. */
export default function CivicAcademyThinkDeeper(props: CivicAcademyThinkDeeperProps) {
  return <ThinkDeeper {...props} />;
}
