export interface ThinkDeeperInput {
  topic: string;
  slideContent?: string;
  activityType?: string;
  studentWork?: string;
  locationLabel?: string;
  /** Screen-specific coaching goal — keeps reviews tied to the tool's civic purpose */
  coachingFocus?: string;
  /** Extra context from the screen (listings browsed, filters, etc.) */
  toolContext?: string;
}

export function buildThinkDeeperUserMessage(input: ThinkDeeperInput): string {
  const parts: string[] = [`Topic: ${input.topic}`];

  if (input.locationLabel) {
    parts.push(`Student location: ${input.locationLabel}`);
  }

  if (input.coachingFocus?.trim()) {
    parts.push(`Coaching focus for this screen:\n${input.coachingFocus.trim()}`);
  }

  if (input.slideContent?.trim()) {
    parts.push(`Screen / lesson content:\n${input.slideContent.trim()}`);
  }

  if (input.toolContext?.trim()) {
    parts.push(`What the student explored on this screen:\n${input.toolContext.trim()}`);
  }

  if (input.activityType) {
    parts.push(`Activity type: ${input.activityType}`);
  }

  if (input.studentWork?.trim()) {
    parts.push(`Student's reflection and responses:\n${input.studentWork.trim()}`);
  } else {
    parts.push(
      "Student's work: (not submitted yet — explain what a strong reflection would include for THIS screen, common gaps, and how to improve.)"
    );
  }

  parts.push(
    "Give the full in-depth review: what this screen teaches civically, what they got right in their reflection, what to rethink, deeper government/policy connections for their area, and 2-3 next steps."
  );

  return parts.join("\n\n");
}
