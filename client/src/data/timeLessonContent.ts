import type { CurriculumLesson } from "@/data/curriculumData";

export const TIME_MODULE_OBJECTIVES = [
  "Create a sample schedule before your day starts — planning ahead is the skill.",
  "Film a vlog following your day and compare planned time vs. actual time for each task.",
  "Notice when tasks take longer or shorter than you allocated (e.g. 30 minutes to get ready but it took an hour).",
  "Adjust future plans using real data from your vlog — not guesses.",
  "Ultimate goal: learn that tasks rarely take exactly the time you expect; build buffers and revise plans.",
];

export const TIME_MODULE_DESCRIPTION =
  "Plan a sample schedule, vlog your real day, compare planned vs. actual times, and use AI to improve how you allocate time.";

export const TIME_VLOG_CHALLENGE = `YOUR VLOG CHALLENGE (required for full participation)

1. BUILD your sample schedule below — block out what you think each part of your day will take.
2. FILM a short vlog (phone video) as you move through your day. Narrate what you planned vs. what is actually happening.
3. TRACK actual time for each block after you finish the vlog — write the real minutes or clock times.
4. COMPARE planned vs. actual. Where were you off by 15+ minutes? Why?

Example: You planned 30 minutes to get ready but it took an hour — that gap matters for everything else in your day.`;

export const TIME_PROGRAM_INCENTIVE = `PROGRAM INCENTIVE — STAY ENGAGED

The participant whose actual schedule matches their sample schedule the best (closest planned vs. actual times across the day) earns a reward: they may slightly adjust the program schedule on a light day — a day when we do not have much planned anyway.

This is not about being perfect — it is about paying attention, tracking honestly, and learning how you really use time.`;

export const TIME_PLANNING_CORE = `WHY PLAN THE DAY BEFOREHAND?

Most people underestimate routine tasks and overestimate how much they can cram into an hour. When you plan first and verify with a vlog:

• You see where time leaks (phone, transitions, getting stuck)
• You stop blaming yourself and start fixing the plan
• You build realistic buffers before deadlines and meetings
• You learn which tasks always need more time than you think`;

export const TIME_SCHEDULE_REFLECTION_REQUIRED = [
  "Which task had the biggest gap between planned and actual time?",
  "Why do you think that task took longer or shorter than expected?",
  "What buffer time will you add tomorrow based on today's vlog?",
  "If you could re-plan this day knowing actual times, what would you change first?",
  "How did filming the vlog change your awareness while doing tasks?",
];

export function buildScheduleAiMessage(
  blocks: string[],
  answers: Record<string, string>,
  reflection: string
): string {
  const lines = blocks.map((block) => {
    const planned = answers[`${block}__planned`] || answers[block] || "(not set)";
    const actual = answers[`${block}__actual`] || "(not logged yet)";
    return `${block}\n  Planned: ${planned}\n  Actual: ${actual}`;
  });

  return `A high school student completed a time-management vlog exercise. Analyze their planned vs. actual schedule.

Sample schedule vs. reality:
${lines.join("\n\n")}

Vlog reflection notes:
${reflection || "(none yet)"}

Give specific feedback:
1. Where they underestimated or overestimated time (use their numbers)
2. Why those gaps commonly happen for students
3. Three concrete changes for tomorrow's schedule (buffers, task order, realistic durations)
4. One encouragement about using vlogs to improve planning

Keep it practical and youth-friendly. Plain text only.`;
}

export function enrichTimeLesson(lesson: CurriculumLesson): CurriculumLesson {
  if (lesson.id === "schedule-builder") {
    return {
      ...lesson,
      objective:
        "Create a sample schedule, vlog your day, and compare planned vs. actual time — tasks often take more or less time than you expect.",
      content: [
        TIME_PLANNING_CORE,
        TIME_VLOG_CHALLENGE,
        TIME_PROGRAM_INCENTIVE,
        lesson.content,
      ].join("\n\n"),
      reflectionPrompts: Array.from(
        new Set([...TIME_SCHEDULE_REFLECTION_REQUIRED, ...(lesson.reflectionPrompts || [])])
      ),
    };
  }

  if (lesson.id === "time-strategies") {
    return {
      ...lesson,
      objective:
        "Learn strategies that support realistic planning — then apply them to your vlog and planned vs. actual tracking.",
      content: [
        TIME_PLANNING_CORE,
        TIME_VLOG_CHALLENGE,
        lesson.content,
        "\nConnect these strategies to your vlog: Which strategy would have prevented your biggest planned vs. actual gap?",
      ].join("\n\n"),
      reflectionPrompts: Array.from(
        new Set([
          "Which time strategy would have helped your biggest underestimate today?",
          "How could Pomodoro or task breakdown change your sample schedule?",
          "Where will you add buffer time after reviewing your vlog?",
          ...(lesson.reflectionPrompts || []),
        ])
      ),
    };
  }

  if (lesson.id === "burnout-pivot") {
    return {
      ...lesson,
      content: [
        lesson.content,
        "\nLink to time management: Burnout often follows repeated plan vs. reality gaps — when your schedule never matches life, you stop trusting plans. Pivoting includes honest time tracking (like your vlog) and adjusting expectations.",
      ].join("\n\n"),
      reflectionPrompts: Array.from(
        new Set([
          "Did unrealistic time estimates contribute to your stress this week?",
          "What would pivoting your schedule look like after your vlog data?",
          ...(lesson.reflectionPrompts || []),
        ])
      ),
    };
  }

  return lesson;
}
