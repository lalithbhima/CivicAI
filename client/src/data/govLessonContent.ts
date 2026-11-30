import type { CurriculumLesson } from "@/data/curriculumData";

export const GOV_MODULE_OBJECTIVES = [
  "Identify whether local, state, or federal government is primarily responsible for real-world actions.",
  "Discuss tricky cases at your table — the answer is not always obvious, and that is the point.",
  "Learn who actually runs parks, budgets, courts, roads, schools, elections, and more.",
  "Ultimate goal: know which government body is in charge so you know who to contact to solve community issues.",
];

export const GOV_MODULE_DESCRIPTION =
  "Quiz yourself on government actions, debate gray areas with your table group, then use AI to map who handles what in your community.";

export const GOV_TABLE_DISCUSSION = `TABLE GROUP DISCUSSION — DO THIS BEFORE LOCKING IN ANSWERS

For each question, your table should:
1. Each person picks Local, State, or Federal — do not peek at neighbors first.
2. Compare answers. When you disagree, that is a learning moment — many actions involve more than one level.
3. Ask: Who has the PRIMARY responsibility? Who would a resident actually call first?
4. Write a sentence about your table's debate in the group notes box.

It is not always clear whether local, state, or federal government performs certain actions — that ambiguity is why civic engagement matters.`;

export const GOV_CANONICAL_EXAMPLES = `EXAMPLES THIS QUIZ COVERS (and more)

• Approving statewide budgets and education funding
• Attending grand opening ceremonies for city parks and public projects
• Determining the constitutionality of proposed legislation
• Property taxes, zoning, and housing development
• Declaring war and regulating interstate commerce
• Driver's licenses, DMV, and state IDs
• Police, courts, prisons, and public safety
• Potholes, highways, transit, trash, and utilities
• Air and water quality, national parks, environmental rules
• Medicare, Medicaid, public health, and food safety
• Elections, voter registration, redistricting, and campaign finance
• School boards, teacher hiring, federal education programs
• Immigration policy, postal service, and social security — and other actions where levels overlap`;

export const GOV_ULTIMATE_OBJECTIVE = `WHY THIS MATTERS — WHO DO YOU CALL?

When potholes ruin your street, when school funding gets cut, when air quality drops near a factory — you need to know which government body is in charge. This quiz builds that map so you can advocate effectively instead of emailing the wrong office.`;

export function buildGovQuizAiMessage(
  questions: { question: string; options: string[]; correctIndex: number; studentIndex?: number; discussNote?: string }[],
  groupNotes: string
): string {
  const lines = questions.map((q, i) => {
    const student = q.studentIndex !== undefined ? q.options[q.studentIndex] : "(not answered)";
    const correct = q.options[q.correctIndex];
    const match = q.studentIndex === q.correctIndex ? "CORRECT" : "INCORRECT";
    return `Q${i + 1}: ${q.question}
  Student: ${student} | Correct: ${correct} | ${match}
  ${q.discussNote ? `Gray area: ${q.discussNote}` : ""}`;
  });

  return `High school students completed a "Types of Government" quiz on local vs. state vs. federal responsibilities. They discussed ambiguous cases in table groups.

Quiz results:
${lines.join("\n\n")}

Table group discussion notes:
${groupNotes || "(none recorded)"}

Give outstanding, practical feedback:
1. What they clearly understand about the three levels
2. For EACH wrong answer: who is actually in charge, who a resident would contact first (specific office/title), and why tables often get it wrong
3. For gray-area questions they missed: explain how multiple levels overlap and how to decide PRIMARY responsibility
4. A personalized "Who to contact" cheat sheet for 3 real youth-relevant issues (school, safety, environment) tied to their mistakes
5. One encouragement about using group discussion + this map for civic advocacy

Youth-friendly, specific, plain text only.`;
}

export function buildWhoToContactAiMessage(
  issue: string,
  local: string,
  state: string,
  federal: string,
  locationLabel?: string
): string {
  return `A high school student mapped who to contact for a community issue across government levels.

${locationLabel ? `Location context: ${locationLabel}\n` : ""}
Community issue: ${issue || "(not specified)"}

Local level — who & ask: ${local || "(empty)"}
State level — who & ask: ${state || "(empty)"}
Federal level — who & ask: ${federal || "(empty)"}

Review and improve their plan:
1. Are they contacting the right PRIMARY level first? Fix any misassignments.
2. Name specific officials or offices (mayor, city council, county supervisor, state legislator, governor's office, federal agency) — use ${locationLabel || "their area"} when possible.
3. Strengthen each "ask" with one concrete, realistic request.
4. Note which level has the most power for this issue vs. which is just support.
5. Suggest one ally (community org, school board, public comment meeting) beyond government.

Plain text, actionable, youth-friendly.`;
}

export function enrichGovLesson(lesson: CurriculumLesson): CurriculumLesson {
  if (lesson.id === "gov-quiz") {
    const quizQuestions = (lesson.quizQuestions ?? []).map((q) => ({
      ...q,
      discussNote:
        q.discussNote ??
        "Multiple levels may be involved — debate at your table who has PRIMARY responsibility and who a resident would contact first.",
    }));

    return {
      ...lesson,
      quizQuestions,
      objective:
        "Identify local, state, or federal responsibility for government actions — discuss gray areas with your table, then know who to contact for real issues.",
      content: [
        GOV_ULTIMATE_OBJECTIVE,
        GOV_TABLE_DISCUSSION,
        GOV_CANONICAL_EXAMPLES,
        lesson.content,
      ].join("\n\n"),
      aiTopic: "local state federal government responsibilities and who to contact",
      hasThinkDeeper: true,
    };
  }

  if (lesson.id === "who-to-contact") {
    return {
      ...lesson,
      objective:
        "Apply your quiz knowledge — map who to contact at local, state, and federal levels for a real community issue.",
      activityType: "builder",
      content: [
        GOV_ULTIMATE_OBJECTIVE,
        lesson.content,
        "\nUse what you learned in the quiz: start with the level that has PRIMARY responsibility, then identify supporting roles at other levels.",
      ].join("\n\n"),
      builderFields: [
        {
          id: "community-issue",
          label: "Community issue you chose",
          placeholder: "e.g. potholes on my street, school arts program cuts, factory air pollution",
        },
        {
          id: "local-contact",
          label: "Local — who would you contact & what would you ask?",
          placeholder: "e.g. City Public Works / city council member — repair Oak St. potholes by [date]",
        },
        {
          id: "state-contact",
          label: "State — who would you contact & what would you ask?",
          placeholder: "e.g. State assemblymember — support road maintenance funding in the budget",
        },
        {
          id: "federal-contact",
          label: "Federal — who would you contact & what would you ask?",
          placeholder: "e.g. Only if relevant — e.g. EPA for cross-state pollution; otherwise explain why federal is not primary",
        },
      ],
      reflectionPrompts: [
        "Which level has the most power to fix this issue — and who did you contact first?",
        "What would you say at a public meeting or in an email to make your ask stronger?",
        ...(lesson.reflectionPrompts || []),
      ],
      aiTopic: "which government level to contact for community issues",
      hasThinkDeeper: true,
    };
  }

  return lesson;
}
