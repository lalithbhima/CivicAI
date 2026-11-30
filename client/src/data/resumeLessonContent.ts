import type { CurriculumLesson } from "@/data/curriculumData";

/** Core learning objectives Pro Youth requires on every resume activity */
export const RESUME_MODULE_OBJECTIVES = [
  "Rank resumes by professionalism for a role YOU choose — there is no single correct answer.",
  "Different companies, roles, and interviewers prefer different formats; success starts with research.",
  "Adapt your resume for each individual job, internship, or college application.",
  "AI software (ATS) scans resumes and college applications for keywords — missing preferred terms can mean automatic rejection before a human reads your materials.",
  "Resume presentation is dynamic and subjective; format, phrasing, and design all send signals about fit.",
];

export const RESUME_MODULE_DESCRIPTION =
  "Practice ranking identical-experience resumes in different formats, understand AI keyword screening for jobs and college admissions, and learn why you must research and adapt every application.";

/** Same fictional background used in the default ranking lesson */
export const DEFAULT_FICTIONAL_CANDIDATE = {
  name: "Jordan Rivera",
  school: "Lincoln High School — Class of 2027",
  gpa: "3.6 GPA",
  experience: [
    "Library aide (8 months): helped patrons, shelved materials, ran after-school homework help desk",
    "Student Council Secretary (2 semesters): recorded minutes, coordinated meeting agendas, communicated with 800+ students",
    "City Parks Department youth civic intern (1 summer): supported community clean-up events and survey outreach",
  ],
  activities: "Debate club member, youth voter registration volunteer, Honor Roll",
};

export function formatFictionalProfile(intro?: string): string {
  const c = DEFAULT_FICTIONAL_CANDIDATE;
  return `${intro ? intro + "\n\n" : ""}SHARED FICTIONAL CANDIDATE (same facts on every resume below):
• Name: ${c.name}
• Education: ${c.school}, ${c.gpa}
• Work & leadership: ${c.experience.join("; ")}
• Activities: ${c.activities}

Only the format, phrasing, and visual design change — NOT the underlying experience or education.`;
}

export const RESUME_RANKING_NO_WRONG_ANSWER = `THERE IS NO CORRECT RANKING. Your order depends on the company, role, industry, and interviewer you have in mind. The lesson is not picking the "right" resume — it is learning that professionalism is subjective and that you must research the opportunity before choosing a format.`;

export const RESUME_AI_SCREENING_DEEP_DIVE = `AI IS SCREENING YOUR APPLICATIONS — OFTEN BEFORE A HUMAN EVER SEES THEM

Employers and colleges increasingly use Applicant Tracking Systems (ATS) and AI review tools. These systems:

• Scan resumes and college applications for keywords that match the job posting or admission criteria
• Compare your materials to required skills, coursework, certifications, and experience phrases
• Score or filter candidates automatically — if preferred keywords are missing, you may be rejected without a person reading your application
• Favor clear structure and standard headings so the software can parse your content (some creative layouts confuse AI parsers)

What this means for you:
1. Read the job or admission description carefully and mirror its language (without lying)
2. Include exact terms from the posting when they honestly describe your experience
3. Customize your resume or activities list for EVERY application — one generic resume fails both AI and human reviewers
4. Research the organization's culture: a startup, government agency, retail store, and university may each want a different format
5. Remember humans still make final decisions — subjectivity, storytelling, and fit matter after you pass the keyword screen

Ultimate objective: There is no universal "best" resume. Presentation is dynamic. Adapt format, phrasing, and keywords for each role you pursue.`;

export const RESUME_BUILDER_REMINDER = `Before you write: Look up the specific role or program. Copy keywords from the posting into your bullets honestly. Choose a format that fits that employer or college — not the same template for every application.`;

export const RESUME_RANKING_REFLECTION_REQUIRED = [
  "Which role or organization did you have in mind while ranking? How did that choice change your order?",
  "Why might a different company, interviewer, or admissions officer rank these formats differently?",
  "What research would you do before choosing a format for a real application?",
  "Which keywords from a sample job or college posting would you add so AI screening does not reject you?",
  "How will you adapt this resume differently for your next application?",
];

export const RESUME_RANKING_AI_AND_RESEARCH = `Before you rank: Choose a specific job, internship, or college program. Research that organization's culture and expectations. Remember — AI and ATS tools scan for keywords from the posting (for jobs AND college applications). Missing preferred terms can mean automatic rejection. Different interviewers also prefer different visual formats. Your ranking is valid when you can defend it for the role you picked.`;

export function enrichResumeLesson(lesson: CurriculumLesson): CurriculumLesson {
  if (lesson.id === "resume-ranking") {
    return {
      ...lesson,
      objective:
        "There is no single correct answer — learn that different employers and roles prefer different formats, and that research plus adaptation are the keys to success.",
      content: [
        RESUME_RANKING_NO_WRONG_ANSWER,
        RESUME_RANKING_AI_AND_RESEARCH,
        lesson.content,
        "After ranking, explain WHY your order fits the role you picked — and how it might change for a different company, interviewer, or college.",
      ].join("\n\n"),
      reflectionPrompts: Array.from(
        new Set([...RESUME_RANKING_REFLECTION_REQUIRED, ...(lesson.reflectionPrompts || [])])
      ),
    };
  }

  if (lesson.id === "ai-resume-screening") {
    return {
      ...lesson,
      objective:
        "Understand AI keyword screening for jobs and college applications, and why you must adapt every resume to the specific requirements.",
      content: [RESUME_AI_SCREENING_DEEP_DIVE, lesson.content].join("\n\n"),
      reflectionPrompts: Array.from(
        new Set([
          "Name three keywords you would pull from a job or college posting you are interested in.",
          "What could happen if your resume uses a creative design that AI software cannot read?",
          "How is adapting your resume for each role different from having one 'perfect' resume forever?",
          ...(lesson.reflectionPrompts || []),
        ])
      ),
    };
  }

  if (lesson.id === "resume-mad-libs") {
    return {
      ...lesson,
      objective:
        "Draft resume sections tailored to one specific opportunity — with keywords and format chosen through research, not habit.",
      content: [RESUME_BUILDER_REMINDER, lesson.content].join("\n\n"),
      builderFields: (lesson.builderFields || []).map((field) => ({
        ...field,
        placeholder: field.placeholder.includes("posting")
          ? field.placeholder
          : `${field.placeholder} (Use words from the job/admission posting when they fit.)`,
      })),
    };
  }

  return lesson;
}
