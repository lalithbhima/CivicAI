/**
 * Civic action playbooks — step-by-step guides with checklists and in-depth templates.
 */

import { extraCivicPlaybooks } from "./playbooksExtraData";

export interface PlaybookChecklistItem {
  /** Short checkbox label */
  label: string;
  /** In-depth fill-in template (copy/paste ready) */
  template: string;
}

export interface PlaybookStep {
  title: string;
  detail: string;
  checklist: PlaybookChecklistItem[];
  /** Optional overall step summary template */
  template?: string;
}

export interface CivicPlaybook {
  id: string;
  title: string;
  summary: string;
  steps: PlaybookStep[];
  localContactTips: string[];
}

const coreCivicPlaybooks: CivicPlaybook[] = [
  {
    id: "change-school-policy",
    title: "Change a School Policy",
    summary:
      "Turn a classroom or campus problem into a clear proposal your student council, principal, or school board can act on.",
    steps: [
      {
        title: "Name the problem and who it hurts",
        detail:
          "Write one sentence that describes the issue, who is affected, and why it matters now. Avoid blame — focus on impact and fairness.",
        checklist: [
          {
            label: "One-sentence problem statement",
            template: [
              "PROBLEM STATEMENT (fill in every bracket)",
              "",
              "At [school / district name], [specific issue] is happening.",
              "It most affects [who: grade levels, clubs, neighborhoods, or groups].",
              "Because of this, [concrete impact on learning, safety, time, fairness, or wellbeing].",
              "We need a change by [date or meeting] so that [desired outcome in plain language].",
              "",
              "One-line version for agendas:",
              "Problem: [issue] affects [who] because [impact]. We need a change by [date] so that [outcome].",
            ].join("\n"),
          },
          {
            label: "Who is affected (grade levels, clubs, neighborhoods)",
            template: [
              "WHO IS AFFECTED",
              "",
              "Primary group: [e.g., 9th–12th grade students who ride late buses]",
              "Secondary group: [e.g., working families, English learners, athletes]",
              "About how many people: [estimate + how you know]",
              "Where this shows up: [classroom / hallway / after-school / online / bus / neighborhood]",
              "Voices we will include: [names of clubs, peer groups, or community partners to interview]",
              "",
              "Equity check: Does this hit some students harder? [yes/no + why]",
            ].join("\n"),
          },
          {
            label: "Why now (deadline, safety, equity, learning time)",
            template: [
              "WHY NOW",
              "",
              "Timing driver: [upcoming board meeting / semester start / safety incident / budget vote / LCAP window]",
              "Date that matters: [MM/DD/YYYY]",
              "What gets worse if we wait: [learning time lost / safety risk / students shut out / unfair practice continues]",
              "What becomes possible if we act now: [pilot this term / fix before finals / align with district goal]",
              "",
              "Sentence for decision-makers:",
              "We are asking for action by [date] because [urgency], and delay would [cost to students].",
            ].join("\n"),
          },
        ],
        template:
          "Problem: [issue] affects [who] because [impact]. We need a change by [date] so that [outcome].",
      },
      {
        title: "Find the current rule",
        detail:
          "Locate the handbook, board policy, or admin regulation that covers your issue. Screenshot or quote the exact section.",
        checklist: [
          {
            label: "Find handbook / board policy link",
            template: [
              "POLICY SOURCE LOG",
              "",
              "Document name: [Student Handbook / Board Policy / Admin Regulation]",
              "URL or location: [link or “asked office for PDF on DATE”]",
              "Section / page number: [e.g., BP 5131, p. 12]",
              "Last updated (if listed): [year]",
              "Who published it: [district / school site]",
              "",
              "Screenshot or quote saved: [yes — file name / note location]",
            ].join("\n"),
          },
          {
            label: "Copy the exact policy language",
            template: [
              "EXACT POLICY LANGUAGE (quote carefully — do not paraphrase here)",
              "",
              "\"[paste the exact sentence(s) from the handbook or board policy]\"",
              "",
              "What this language currently allows: [plain English]",
              "What this language currently blocks: [plain English]",
              "Gap or confusion we see: [what is missing, unfair, or outdated]",
              "",
              "Our proposed rewrite (draft):",
              "\"[new or amended sentence you want decision-makers to consider]\"",
            ].join("\n"),
          },
          {
            label: "Note who approves changes (principal, board, superintendent)",
            template: [
              "DECISION PATH",
              "",
              "Site-level approver: [principal / ASB advisor / dean] — contact: [email/phone]",
              "District-level approver: [superintendent / cabinet / board] — contact path: [how to request]",
              "Public meeting where this can be raised: [board / council / committee] on [date if known]",
              "Agenda request deadline: [date / “X days before meeting”]",
              "",
              "We will ask [decision-maker] to [approve / recommend / pilot] [change] by [date].",
            ].join("\n"),
          },
        ],
      },
      {
        title: "Gather evidence and allies",
        detail:
          "Collect 3–5 facts (survey, attendance data, peer quotes) and identify adults who can advise (counselor, teacher sponsor, PTA).",
        checklist: [
          {
            label: "Short anonymous survey or petition signatures",
            template: [
              "EVIDENCE — SURVEY / SIGNATURES",
              "",
              "Method: [anonymous Google Form / paper survey / petition]",
              "Question we asked: [exact question]",
              "Number of responses / signatures: [#]",
              "Key result: [e.g., 72% of 50 students said X]",
              "Collection dates: [start]–[end]",
              "Permission secured for campus collection: [yes/no — from whom]",
              "",
              "Privacy note for under-18 signers: [how we protect emails / names]",
            ].join("\n"),
          },
          {
            label: "At least one data point or schedule conflict example",
            template: [
              "EVIDENCE — FACT OR EXAMPLE",
              "",
              "Fact / example #1: [specific, observable]",
              "Source: [.gov / school site / handbook / survey / observation date]",
              "Why it matters: [impact on students]",
              "",
              "Optional fact #2: […]",
              "Source: […]",
              "",
              "Story example (1–3 sentences, with permission if naming someone):",
              "[student or family experience that shows the problem]",
            ].join("\n"),
          },
          {
            label: "One adult advisor identified",
            template: [
              "ADULT ALLY",
              "",
              "Name / role: [teacher, counselor, PTA, club advisor]",
              "Why this person: [expertise / credibility / access to decision-makers]",
              "Ask we made: [review draft / join meeting / send intro email]",
              "Their response / next step: [date]",
              "How they can help at the meeting: [introduce us / sit with us / answer policy questions]",
            ].join("\n"),
          },
        ],
      },
      {
        title: "Draft a proposal with a clear ask",
        detail:
          "Propose a specific change, a pilot option if helpful, and how you will measure success.",
        checklist: [
          {
            label: "Specific ask (what should change)",
            template: [
              "CLEAR ASK",
              "",
              "We ask [decision-maker / body] to [specific action] by [date]",
              "so that [benefit for students / community].",
              "",
              "What stays the same: [limits — we are not asking for unlimited change]",
              "What must change in writing: [handbook line / schedule / form / practice]",
              "Who implements day-to-day: [office / teachers / ASB / transportation]",
            ].join("\n"),
          },
          {
            label: "Pilot option (e.g., one semester trial)",
            template: [
              "PILOT PLAN",
              "",
              "Pilot length: [one marking period / one semester / 90 days]",
              "Pilot scope: [one grade / one campus / one route / one club]",
              "Start date: [MM/DD/YYYY]",
              "Review date: [MM/DD/YYYY]",
              "If it works, next step: [expand / make permanent / update board policy]",
              "If it needs fixes: [who meets to adjust and by when]",
            ].join("\n"),
          },
          {
            label: "Success metric (survey, participation, fewer referrals)",
            template: [
              "SUCCESS METRIC",
              "",
              "We will measure success by: [metric]",
              "Baseline today: [number / percent / description]",
              "Target after pilot: [number / percent / description]",
              "How we will collect data: [survey / attendance / referral counts / signup list]",
              "Who reviews results: [principal / board / student council] on [date]",
              "",
              "Proposal one-liner:",
              "We propose that [school/district] [change]. This would [benefit]. We suggest a [pilot length] pilot measured by [metric].",
            ].join("\n"),
          },
        ],
        template:
          "We propose that [school/district] [change]. This would [benefit]. We suggest a [pilot length] pilot measured by [metric].",
      },
      {
        title: "Present and follow up",
        detail:
          "Request agenda time, deliver a 2-minute public comment or presentation, then email a thank-you with your one-pager attached.",
        checklist: [
          {
            label: "Agenda request submitted",
            template: [
              "AGENDA REQUEST EMAIL",
              "",
              "To: [clerk / principal / board secretary email]",
              "Subject: Youth agenda request — [short topic] for [meeting date]",
              "",
              "Hello [Name],",
              "I am [name], a [grade] student at [school]. I respectfully request [X minutes] on the [board / council / site] agenda on [date] to present [topic].",
              "Our ask: [one sentence].",
              "Attached: [one-pager / petition summary].",
              "Thank you,",
              "[Name] · [email] · [phone optional]",
              "",
              "Submitted on: [date] · Confirmation received: [yes/no]",
            ].join("\n"),
          },
          {
            label: "2-minute script practiced",
            template: [
              "2-MINUTE PUBLIC COMMENT SCRIPT (~250–280 words spoken)",
              "",
              "1) Opening (15 sec): My name is [name]. I attend [school] and I am speaking about [issue].",
              "2) Problem (30 sec): [who is hurt + why it matters now]",
              "3) Evidence (30 sec): [one fact + one short story]",
              "4) Ask (30 sec): We ask [decision-maker] to [specific action] by [date] to [benefit].",
              "5) Close (15 sec): I am happy to answer questions and left a one-pager with [clerk / secretary]. Thank you.",
              "",
              "Practice log: practiced with [who] on [date] · timed at [mm:ss]",
            ].join("\n"),
          },
          {
            label: "Follow-up email sent within 48 hours",
            template: [
              "FOLLOW-UP EMAIL (send within 48 hours)",
              "",
              "Subject: Thank you — follow-up on [topic] ([meeting date])",
              "",
              "Hello [Name],",
              "Thank you for hearing our comment on [topic] on [date].",
              "Quick recap of our ask: We ask [decision-maker] to [action] by [date] to [benefit].",
              "Attached again: [one-pager].",
              "Requested next step: [written response / agenda item / meeting with staff] by [date].",
              "We appreciate your time and are ready to help with a pilot.",
              "Sincerely,",
              "[Name]",
            ].join("\n"),
          },
        ],
      },
    ],
    localContactTips: [
      "Start with your student council advisor or ASB — they often know the approval path.",
      "California: many districts publish board agendas on BoardDocs or similar — search your district name + “board agenda”.",
      "Ask the principal’s office for the staff liaison for student voice / LCAP input.",
    ],
  },
  {
    id: "start-a-petition",
    title: "Start a Petition",
    summary:
      "Build a focused petition that decision-makers can respond to — with a clear target, ask, and plan to deliver signatures.",
    steps: [
      {
        title: "Pick one decision-maker and one ask",
        detail:
          "Petitions work best when they target a person or body who can say yes (mayor, school board, park district).",
        checklist: [
          {
            label: "Named target (office or body)",
            template: [
              "TARGET DECISION-MAKER",
              "",
              "Office / body: [e.g., Sacramento City Council / [District] School Board]",
              "Person or chair (if known): [name + title]",
              "Why they can say yes: [they control budget / policy / agenda / permits]",
              "Official contact page: [url]",
              "Public meeting where they hear from residents: [when / where]",
              "",
              "We are directing this petition to [decision-maker], not to the general public alone.",
            ].join("\n"),
          },
          {
            label: "One sentence ask",
            template: [
              "PETITION ASK (one sentence — keep this exact line on the petition header)",
              "",
              "We ask [decision-maker] to [specific action] by [date] to [benefit for community].",
              "",
              "What we are NOT asking (scope limit): [optional — keeps ask focused]",
              "Success looks like: [vote / memo / pilot / written commitment]",
            ].join("\n"),
          },
          {
            label: "Geographic scope (school, ZIP, city)",
            template: [
              "GEOGRAPHIC SCOPE",
              "",
              "This petition represents: [school / ZIP / neighborhood / city / district]",
              "Included: [who may sign]",
              "Not included (for now): [who we will engage later]",
              "Why this boundary: [matches the decision-maker’s authority]",
              "Signature goal: [#] from this area by [date]",
            ].join("\n"),
          },
        ],
        template:
          "We ask [decision-maker] to [specific action] by [date] to [benefit for community].",
      },
      {
        title: "Write a short story + facts",
        detail:
          "Lead with a human story, then 2–3 verified facts. Link .gov/.edu sources when possible.",
        checklist: [
          {
            label: "150–250 word petition text",
            template: [
              "PETITION BODY (150–250 words)",
              "",
              "Title: [short petition title]",
              "",
              "Opening story (2–4 sentences):",
              "[Who is affected and what happened — keep names private unless you have permission]",
              "",
              "Why it matters:",
              "[Impact on learning / safety / fairness / community]",
              "",
              "The ask (must match your one-sentence ask):",
              "We ask [decision-maker] to [specific action] by [date] to [benefit for community].",
              "",
              "Closing:",
              "By signing, we urge [decision-maker] to respond publicly and take this action.",
            ].join("\n"),
          },
          {
            label: "2–3 facts with sources",
            template: [
              "FACTS + SOURCES (prefer .gov / .edu)",
              "",
              "Fact 1: [statement]",
              "Source URL: [https://…]",
              "",
              "Fact 2: [statement]",
              "Source URL: [https://…]",
              "",
              "Fact 3 (optional): [statement]",
              "Source URL: [https://…]",
              "",
              "How these facts support the ask: [1–2 sentences]",
            ].join("\n"),
          },
          {
            label: "Privacy plan for signers under 18",
            template: [
              "PRIVACY PLAN (UNDER 18)",
              "",
              "We will collect: [name + ZIP / optional email / school — list only what you need]",
              "We will NOT publish: [emails / phone / home address / student ID]",
              "Who can see raw signatures: [petition organizers + adult advisor]",
              "How we store paper/forms: [locked folder / deleted after delivery]",
              "Adult advisor overseeing privacy: [name]",
              "Message to signers: “Your contact info is only used to update you about this petition.”",
            ].join("\n"),
          },
        ],
      },
      {
        title: "Choose a collection method",
        detail:
          "Use paper at events, a school-approved form, or a reputable petition platform. Always get adult permission for campus collection.",
        checklist: [
          {
            label: "Collection method chosen",
            template: [
              "COLLECTION METHOD",
              "",
              "Primary method: [paper clipboard / school-approved form / reputable online platform]",
              "Backup method: […]",
              "Where we will collect: [lunch / game / library / community event]",
              "Days/times: [schedule]",
              "Materials needed: [clipboards, pens, QR code, one-pager]",
              "Volunteer shifts: [who / when]",
            ].join("\n"),
          },
          {
            label: "Permission secured if on campus",
            template: [
              "CAMPUS PERMISSION",
              "",
              "Asked: [principal / ASB / activities director] on [date]",
              "Approved locations/times: [list]",
              "Rules we must follow: [no blocking doors / no class time / adult present]",
              "Written approval saved: [email screenshot / note]",
              "If denied: off-campus plan is [community center / online only]",
            ].join("\n"),
          },
          {
            label: "Signature fields: name, ZIP, optional email",
            template: [
              "SIGNATURE SHEET FIELDS",
              "",
              "Required: Full name · ZIP code · Date · Signature (or digital confirm)",
              "Optional: Email (for updates only) · School / affiliation",
              "Optional statement checkbox: “I live/work/learn in [scope] and support this ask.”",
              "",
              "Header on every page:",
              "We ask [decision-maker] to [specific action] by [date] to [benefit for community].",
            ].join("\n"),
          },
        ],
      },
      {
        title: "Organize a delivery moment",
        detail:
          "Deliver signatures at a public meeting or scheduled office visit. Bring a one-page summary and invite media/club partners if appropriate.",
        checklist: [
          {
            label: "Delivery date on the civic calendar",
            template: [
              "DELIVERY PLAN",
              "",
              "Delivery date: [MM/DD/YYYY] · Time: [hh:mm]",
              "Place: [city hall / board room / office] · Address: […]",
              "Meeting type: [public comment / scheduled appointment]",
              "Added to CIVICAI Civic Calendar: [yes]",
              "Reminder email set for: [organizer email]",
              "Backup date if meeting moves: […]",
            ].join("\n"),
          },
          {
            label: "Printed summary + signature count",
            template: [
              "DELIVERY PACKET ONE-PAGER",
              "",
              "Petition title: […]",
              "Ask: We ask [decision-maker] to [action] by [date] to [benefit].",
              "Signatures collected: [#] as of [date]",
              "Scope: [school / ZIP / city]",
              "Top 3 facts: [bullets]",
              "Requested next step: [agenda item / written reply / pilot]",
              "Contact for follow-up: [name · email]",
            ].join("\n"),
          },
          {
            label: "Speaker assigned for public comment",
            template: [
              "DELIVERY SPEAKER ASSIGNMENT",
              "",
              "Lead speaker: [name] · Backup: [name]",
              "Adult accompaniment (if needed): [name]",
              "Speaking role: [read ask + signature count + one story]",
              "Time limit we practiced for: [1–2 minutes]",
              "Who hands the packet to the clerk: [name]",
              "Photo / documentation plan (with permission): [yes/no]",
            ].join("\n"),
          },
        ],
      },
      {
        title: "Report back to signers",
        detail:
          "Update supporters within a week: what happened, next steps, and how to stay involved.",
        checklist: [
          {
            label: "Thank-you / update message drafted",
            template: [
              "SIGNER UPDATE MESSAGE",
              "",
              "Subject: Update on our petition to [decision-maker]",
              "",
              "Thank you for signing. On [date] we delivered [#] signatures asking",
              "[decision-maker] to [action] by [date] to [benefit].",
              "",
              "What happened at the meeting: [summary]",
              "What they said / decided: [summary or “awaiting written reply”]",
              "What we need next: [attend hearing / volunteer / share story]",
              "",
              "Reply to this message if you want to help with the next step.",
            ].join("\n"),
          },
          {
            label: "Next action listed (hearing, volunteer day)",
            template: [
              "NEXT ACTION FOR SUPPORTERS",
              "",
              "Next event: [hearing / volunteer day / follow-up comment]",
              "When: [date · time] · Where: [place or link]",
              "What to do: [speak / watch / share / bring a friend]",
              "RSVP / contact: [email]",
              "We ask [decision-maker] again to [action] by [new date if needed] to [benefit].",
            ].join("\n"),
          },
          {
            label: "Portfolio reflection saved",
            template: [
              "PORTFOLIO REFLECTION",
              "",
              "What we asked: We asked [decision-maker] to [action] by [date] to [benefit].",
              "What I learned about power and process: [3–5 sentences]",
              "What I would do differently next time: […]",
              "Skills I practiced: [public speaking / research / organizing / writing]",
              "Evidence attached: [petition text / photo of delivery / reply email]",
              "Saved to CIVICAI portfolio on: [date]",
            ].join("\n"),
          },
        ],
      },
    ],
    localContactTips: [
      "City clerk offices can tell you how many signatures matter for local initiative processes (rules vary).",
      "For school issues, ask ASB about approved petition locations and times.",
      "Partner with a nonprofit (e.g., PRO Youth and Families) if you need mentoring on messaging.",
    ],
  },
  {
    id: "get-on-youth-commission",
    title: "Get on a Youth Commission",
    summary:
      "Find open seats, prepare an application package, and practice the interview so you can represent youth voice in local government.",
    steps: [
      {
        title: "Find commissions that match your city",
        detail:
          "Search “[your city] youth commission”, “youth advisory board”, or “student representative school board”. Note age and residency rules.",
        checklist: [
          {
            label: "2–3 commissions listed with URLs",
            template: [
              "COMMISSION SHORTLIST",
              "",
              "1) Name: [Youth Commission / Advisory Board]",
              "   URL: [https://…]",
              "   Why it fits me: [issue match]",
              "",
              "2) Name: […]",
              "   URL: [https://…]",
              "   Why it fits me: […]",
              "",
              "3) Name: […]",
              "   URL: [https://…]",
              "   Why it fits me: […]",
              "",
              "Top choice to apply first: [#1 / #2 / #3] because [reason]",
            ].join("\n"),
          },
          {
            label: "Age / residency / school requirements noted",
            template: [
              "ELIGIBILITY CHECK",
              "",
              "Commission: [name]",
              "Age range: [e.g., 14–18] · My age: [ ] · Eligible? [yes/no]",
              "Residency: [city / county / district] · I qualify because [address/school]",
              "School requirement: [must attend X] · Met? [yes/no]",
              "Term length: [years] · Meetings: [how often / when]",
              "Conflicts I need to manage: [sports / job / other]",
            ].join("\n"),
          },
          {
            label: "Application deadline on your calendar",
            template: [
              "DEADLINE TRACKER",
              "",
              "Application due: [MM/DD/YYYY · time · timezone]",
              "Interview window (if listed): [dates]",
              "Added to CIVICAI Civic Calendar: [yes]",
              "Reminder set for: [7 days before / 48 hours before]",
              "Submit via: [online form / email / city clerk drop-off]",
              "Confirmation plan: [screenshot / email receipt]",
            ].join("\n"),
          },
        ],
      },
      {
        title: "Build your civic story",
        detail:
          "Write a short bio: what you care about, what you have already done (clubs, volunteering, public comment), and what you want to learn.",
        checklist: [
          {
            label: "150-word bio draft",
            template: [
              "CIVIC BIO (~150 words)",
              "",
              "I am [name], a [grade] student in [city / school].",
              "I care about [issue] because [personal or community story].",
              "Through [club / volunteer role / class project / public comment], I [what you did] and learned [skill].",
              "On this commission I would [goal for youth voice] by [how you would listen and act].",
              "I am ready to prepare, show up, and follow through on assignments between meetings.",
              "",
              "Word count: [ ]",
            ].join("\n"),
          },
          {
            label: "2 examples of leadership or service",
            template: [
              "LEADERSHIP / SERVICE EXAMPLES",
              "",
              "Example 1 — Role: [title]",
              "When: [dates] · Where: [school / org]",
              "What I did: [actions]",
              "Result: [who benefited / what changed]",
              "",
              "Example 2 — Role: [title]",
              "When: [dates] · Where: […]",
              "What I did: […]",
              "Result: […]",
            ].join("\n"),
          },
          {
            label: "One issue you would prioritize",
            template: [
              "PRIORITY ISSUE MEMO",
              "",
              "Issue: [one clear topic]",
              "Who is affected: [youth group]",
              "Why the commission can help: [advisory power / budget input / agenda access]",
              "First 90-day action I would propose: [survey peers / invite speaker / draft memo]",
              "Ask I would eventually make:",
              "We ask [decision-maker] to [action] by [date] to [benefit for youth].",
            ].join("\n"),
          },
        ],
        template:
          "I am [name], a [grade] student in [city]. I care about [issue] because [story]. Through [experience], I learned [skill]. On the commission I would [goal].",
      },
      {
        title: "Gather recommendations and transcripts",
        detail:
          "Ask a teacher, counselor, or community mentor 2–3 weeks early. Provide them your bio and the commission description.",
        checklist: [
          {
            label: "Recommender asked in writing",
            template: [
              "RECOMMENDATION REQUEST EMAIL",
              "",
              "Subject: Recommendation request for [Youth Commission] — due [date]",
              "",
              "Hello [Name],",
              "I am applying to [commission] (deadline [date]). Would you write a recommendation?",
              "Attached: my bio + commission description.",
              "I hope you can speak to [skill / character / civic interest].",
              "Submit to: [url or email] by [date].",
              "Thank you for considering this — I can send a reminder one week before.",
              "[Name]",
            ].join("\n"),
          },
          {
            label: "Deadline shared with recommender",
            template: [
              "RECOMMENDER TRACKER",
              "",
              "Recommender: [name · role · email]",
              "Asked on: [date] · They said: [yes / pending]",
              "Their deadline: [date]",
              "Materials I sent them: [bio / resume / commission link]",
              "Reminder scheduled for: [date]",
              "Submitted confirmation received: [yes/no · date]",
            ].join("\n"),
          },
          {
            label: "Required docs checklist complete",
            template: [
              "APPLICATION DOCS CHECKLIST",
              "",
              "[ ] Online application form completed",
              "[ ] Bio / statement of interest",
              "[ ] Resume or activity list",
              "[ ] Recommendation(s)",
              "[ ] Transcript / grade report (if required)",
              "[ ] Parent/guardian consent (if required)",
              "[ ] Proof of residency / student ID (if required)",
              "",
              "Missing items + plan: […]",
              "Final review with adult on: [date]",
            ].join("\n"),
          },
        ],
      },
      {
        title: "Practice the interview",
        detail:
          "Prepare answers for: Why this commission? A local issue you researched. How you would include peers who disagree with you.",
        checklist: [
          {
            label: "Three practice answers written",
            template: [
              "INTERVIEW ANSWER BANK",
              "",
              "Q1: Why this commission?",
              "A: [4–6 sentences — connect your story to their mission]",
              "",
              "Q2: A local issue you researched",
              "A: Issue: […] Fact from [.gov/.edu]: […] My proposed youth input: […]",
              "",
              "Q3: How you include peers who disagree",
              "A: [listen first / find shared goal / report multiple viewpoints fairly]",
              "",
              "Bonus — closing ask:",
              "If appointed, in 90 days I would ask [decision-maker] to [action] to [benefit].",
            ].join("\n"),
          },
          {
            label: "Mock interview with a mentor",
            template: [
              "MOCK INTERVIEW LOG",
              "",
              "Mentor: [name] · Date: [ ] · Length: [minutes]",
              "Questions practiced: [list]",
              "Feedback — keep doing: […]",
              "Feedback — improve: […]",
              "Body language / eye contact notes: […]",
              "Second practice scheduled: [date]",
            ].join("\n"),
          },
          {
            label: "Outfit / tech check for virtual panels",
            template: [
              "INTERVIEW DAY PREP",
              "",
              "Format: [in person / Zoom / hybrid]",
              "Outfit plan: [neat, comfortable, camera-friendly]",
              "Tech check: [camera / mic / lighting / quiet space / charger]",
              "Backup device / hotspot: [yes/no]",
              "Join link / address: […]",
              "Arrive / log on: [minutes early]",
              "Materials nearby: [bio, notes, water, one question for them]",
            ].join("\n"),
          },
        ],
      },
      {
        title: "If appointed — plan your first 90 days",
        detail:
          "Introduce yourself to the clerk/liaison, read recent agendas, and set a goal to bring one youth input item to a meeting.",
        checklist: [
          {
            label: "Liaison contact saved",
            template: [
              "LIAISON INTRO",
              "",
              "Liaison / clerk name: [ ] · Email: [ ] · Phone: [ ]",
              "Intro email sent on: [date]",
              "",
              "Hello [Name], I am honored to join [commission]. Could you share",
              "meeting norms, how to get on the agenda, and any onboarding materials?",
              "Thank you, [Name]",
            ].join("\n"),
          },
          {
            label: "Last 3 agendas skimmed",
            template: [
              "AGENDA NOTES (last 3 meetings)",
              "",
              "Meeting 1 date: [ ] · Key items: [ ] · Youth angle: [ ]",
              "Meeting 2 date: [ ] · Key items: [ ] · Youth angle: [ ]",
              "Meeting 3 date: [ ] · Key items: [ ] · Youth angle: [ ]",
              "",
              "Patterns I notice: [budget / parks / schools / safety]",
              "Question I will ask at the next meeting: […]",
            ].join("\n"),
          },
          {
            label: "First youth-input idea drafted",
            template: [
              "FIRST 90-DAY YOUTH INPUT IDEA",
              "",
              "Idea title: [short]",
              "Youth impacted: [who]",
              "How I will gather input: [survey / listening session / club visits]",
              "What I will bring to the commission: [memo / presentation / invite peers]",
              "Decision-maker who could act later:",
              "We ask [decision-maker] to [action] by [date] to [benefit for youth].",
              "Target meeting to introduce this: [date]",
            ].join("\n"),
          },
        ],
      },
    ],
    localContactTips: [
      "Sacramento and many CA cities post youth commission applications on the city clerk or mayor’s youth page.",
      "School board student reps are often selected through district processes — ask your principal.",
      "County boards of education and park districts sometimes have youth advisory seats too.",
    ],
  },
];

export const civicPlaybooks: CivicPlaybook[] = [
  ...coreCivicPlaybooks,
  ...extraCivicPlaybooks,
];

export function getPlaybook(id: string): CivicPlaybook | undefined {
  return civicPlaybooks.find((p) => p.id === id);
}

export function getAllPlaybooks(): CivicPlaybook[] {
  return civicPlaybooks;
}
