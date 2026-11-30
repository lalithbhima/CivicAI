/**
 * Additional civic action playbooks (topics 4–20) — merged into civicPlaybooks.
 */

import type { CivicPlaybook, PlaybookChecklistItem, PlaybookStep } from "./playbooksData";

function tpl(title: string, lines: string[]): string {
  return [title, "", ...lines].join("\n");
}

function item(label: string, title: string, lines: string[]): PlaybookChecklistItem {
  return { label, template: tpl(title, lines) };
}

function step(
  title: string,
  detail: string,
  checklist: PlaybookChecklistItem[],
  summary?: string,
): PlaybookStep {
  return { title, detail, checklist, template: summary };
}

/** Shared ask line used across playbooks */
const ASK =
  "We ask [decision-maker] to [specific action] by [date] to [benefit for community].";

export const extraCivicPlaybooks: CivicPlaybook[] = [
  {
    id: "give-public-comment",
    title: "Give a Public Comment",
    summary:
      "Prepare and deliver a clear 1–2 minute comment at a school board, city council, or commission meeting.",
    steps: [
      step(
        "Pick the meeting and the ask",
        "Choose a real agenda body that can act, and write one sentence they can say yes to.",
        [
          item("Meeting + agenda found", "MEETING TARGET", [
            "Body: [school board / city council / commission]",
            "Date · time · place or livestream: […]",
            "Agenda URL: [https://…]",
            "Item related to our issue: [agenda # / title]",
            "Public comment rules: [time limit · signup]",
          ]),
          item("One-sentence ask written", "PUBLIC COMMENT ASK", [
            ASK,
            "Backup ask if they cannot do the full request: [smaller step]",
          ]),
          item("Speaker time limit noted", "TIME LIMIT PLAN", [
            "Allowed time: [60 / 90 / 120 seconds]",
            "Word target (~130 wpm): [words]",
            "Signup method: [card / online / raise hand]",
            "Deadline to sign up: [date/time]",
          ]),
        ],
        ASK,
      ),
      step(
        "Draft your 4-part script",
        "Opening → evidence → ask → close. Practice out loud until it fits the clock.",
        [
          item("Opening + who you are", "SCRIPT — OPENING", [
            "My name is [name]. I am a [grade] student at [school] in [city].",
            "I am speaking about [issue] on agenda item [optional].",
          ]),
          item("Evidence + short story", "SCRIPT — EVIDENCE", [
            "Fact (with source): [statement] — [url or handbook]",
            "Story (2–3 sentences, privacy-safe): […]",
            "Who is affected: [group + rough number]",
          ]),
          item("Ask + close practiced", "SCRIPT — ASK & CLOSE", [
            ASK,
            "I left a one-pager with the clerk. Thank you for your time.",
            "Timed practice: [mm:ss] with [mentor] on [date]",
          ]),
        ],
      ),
      step(
        "Show up and document",
        "Arrive early, speak clearly, and save proof for your portfolio.",
        [
          item("One-pager printed", "ONE-PAGER", [
            "Title: [issue]",
            "Ask: " + ASK,
            "2 facts: […]",
            "Contact: [name · email]",
          ]),
          item("Comment delivered", "DELIVERY LOG", [
            "Spoke on: [date] · Meeting: [body]",
            "What they said / next step: […]",
            "Recording or notes saved: [yes/no]",
          ]),
          item("Follow-up email sent", "FOLLOW-UP", [
            "Subject: Follow-up on [issue] — [meeting date]",
            "Recap ask: " + ASK,
            "Requested reply by: [date]",
          ]),
        ],
      ),
      step(
        "Reflect and share",
        "Turn the experience into learning and invite peers to the next meeting.",
        [
          item("Portfolio reflection written", "REFLECTION", [
            "What I asked: " + ASK,
            "What I learned about power/process: [3–5 sentences]",
            "Next civic step: […]",
          ]),
          item("Peer invite drafted", "PEER INVITE", [
            "Next meeting: [date · place]",
            "Why come: [issue]",
            "How to sign up for comment: [instructions]",
          ]),
          item("Calendar reminder set", "REMINDER", [
            "Follow-up hearing / vote date: […]",
            "Added to Civic Calendar: [yes]",
            "Email reminder to: [address]",
          ]),
        ],
      ),
    ],
    localContactTips: [
      "Search your city or district + “agenda” or “BoardDocs”.",
      "City clerks and board secretaries can explain signup rules.",
      "Many CA meetings offer remote comment — check the agenda header.",
    ],
  },
  {
    id: "write-to-representative",
    title: "Write to Your Representative",
    summary:
      "Send a respectful, evidence-based letter or email to a local, state, or federal official about one clear ask.",
    steps: [
      step(
        "Identify the right official",
        "Match your issue to the level of government that actually decides.",
        [
          item("Issue → government level", "LEVEL CHECK", [
            "Issue: […]",
            "Mostly decided by: [school / city / county / state / federal]",
            "Why: [budget / law / regulation / ordinance]",
          ]),
          item("Official named with contact", "OFFICIAL CONTACT", [
            "Name · title: […]",
            "District / area: […]",
            "Email or contact form: [url]",
            "Found via: [Congress.gov / USA.gov / city site]",
          ]),
          item("Staff or scheduler noted", "STAFF PATH", [
            "District office phone: […]",
            "Best channel: [email / form / office visit]",
            "Constituent tip from their site: […]",
          ]),
        ],
      ),
      step(
        "Write a strong letter",
        "One page max: who you are, why it matters, evidence, clear ask, thank-you.",
        [
          item("Who you are + connection", "LETTER — INTRO", [
            "I am [name], a [grade] student / constituent in [ZIP / city].",
            "I am writing about [issue] because [personal stake].",
          ]),
          item("Evidence + sources listed", "LETTER — EVIDENCE", [
            "Fact 1: […] Source: [https://…]",
            "Fact 2: […] Source: [https://…]",
            "Local example: […]",
          ]),
          item("Clear ask + thank-you", "LETTER — ASK", [
            ASK,
            "I respectfully request a written response by [date].",
            "Thank you for your service to [community].",
            "Sincerely, [name · email · phone optional]",
          ]),
        ],
        ASK,
      ),
      step(
        "Send and track",
        "Submit through the official channel and log the reply.",
        [
          item("Letter sent", "SEND LOG", [
            "Sent via: [form / email / mail] on [date]",
            "Confirmation #: [or screenshot saved]",
            "Attachment included: [one-pager yes/no]",
          ]),
          item("Reply tracker started", "REPLY TRACKER", [
            "Expected window: [2–6 weeks typical]",
            "Follow-up date if no reply: [date]",
            "Reply received: [summary · date]",
          ]),
          item("Share outcome with peers", "SHARE PLAN", [
            "Who to update: [club / class / family]",
            "What we learned: […]",
            "Next ask if needed: […]",
          ]),
        ],
      ),
      step(
        "Escalate thoughtfully",
        "If needed, request a meeting, attend a town hall, or bring allies.",
        [
          item("Meeting request drafted", "MEETING ASK", [
            "Request 15 minutes with [official/staff] about [issue].",
            "Ask we will bring: " + ASK,
          ]),
          item("Town hall / office hours found", "PUBLIC EVENT", [
            "Event: [date · place · link]",
            "Question I will ask aloud: […]",
          ]),
          item("Ally cosigners listed", "ALLIES", [
            "Peers / orgs who support: [names]",
            "How they will help: [cosign / attend / share story]",
          ]),
        ],
      ),
    ],
    localContactTips: [
      "Find members of Congress at congress.gov/members.",
      "USA.gov/elected-officials helps with state and local contacts.",
      "Always include your ZIP so staff know you are a constituent.",
    ],
  },
  {
    id: "host-listening-session",
    title: "Host a Listening Session",
    summary:
      "Plan a small youth listening session so peers can share experiences and you can turn themes into an ask.",
    steps: [
      step("Define purpose and audience", "Set a focused question and who should be in the room.", [
        item("Purpose sentence", "PURPOSE", [
          "We are listening so that we can [goal].",
          "Central question: [open question for peers]",
        ]),
        item("Audience + size", "AUDIENCE", [
          "Invite list: [grades / clubs / neighborhoods]",
          "Target size: [#] · Format: [circle / hybrid]",
        ]),
        item("Adult advisor confirmed", "ADVISOR", [
          "Advisor: [name · role]",
          "Their role that day: [safety / notes / timekeeper]",
        ]),
      ]),
      step("Logistics and safety", "Book space, set norms, and plan privacy.", [
        item("Space + time booked", "LOGISTICS", [
          "Date · time · place: […]",
          "Permission from: [school / library / community center]",
        ]),
        item("Community norms drafted", "NORMS", [
          "Listen without interrupting · No recording without consent · Share airtime",
          "Optional: [other norms]",
        ]),
        item("Privacy plan", "PRIVACY", [
          "Notes will: [anonymize names]",
          "What we will / won't publish: […]",
        ]),
      ]),
      step("Facilitate and capture themes", "Run the session and cluster what you heard.", [
        item("Agenda timed", "AGENDA", [
          "Welcome (5) · Question rounds (25) · Themes (10) · Close (5)",
          "Materials: [sticky notes / slides / signup]",
        ]),
        item("Themes summarized", "THEMES", [
          "Theme 1: […] · # of mentions: [ ]",
          "Theme 2: […]",
          "Theme 3: […]",
          "Surprise insight: […]",
        ]),
        item("Ask distilled from themes", "ASK FROM LISTENING", [ASK, "Evidence: listening session on [date] with [#] youth"]),
      ], ASK),
      step("Report back", "Share findings with participants and decision-makers.", [
        item("Participant thank-you sent", "THANK YOU", [
          "Thanks for sharing on [date]. Top themes: [1–3]. Next step: […]",
        ]),
        item("Decision-maker brief ready", "BRIEF", [
          "1-page brief with themes + ask: " + ASK,
          "Meeting to deliver: [date]",
        ]),
        item("Portfolio evidence saved", "PORTFOLIO", [
          "Agenda · anonymized notes · brief · photos (with consent)",
        ]),
      ]),
    ],
    localContactTips: [
      "Libraries and youth centers often provide free meeting rooms.",
      "Ask ASB or a counselor to co-host for school-site permission.",
      "Keep sessions optional and never grade participation.",
    ],
  },
  {
    id: "voter-registration-drive",
    title: "Run a Voter Registration Drive",
    summary:
      "Help eligible peers register or pre-register using official Vote.gov / state election resources.",
    steps: [
      step("Know the rules", "Use only official registration paths and adult oversight where required.", [
        item("Official registration link saved", "OFFICIAL SOURCE", [
          "Primary: https://vote.gov/",
          "State page: [your state elections URL]",
          "Pre-register age rules: [note for 16–17 if applicable]",
        ]),
        item("Adult / org partner confirmed", "PARTNER", [
          "Partner: [league / county elections / teacher]",
          "What they provide: [forms / training / table]",
        ]),
        item("Campus permission secured", "PERMISSION", [
          "Approved by: [ASB / admin] on [date]",
          "Allowed locations/times: […]",
        ]),
      ]),
      step("Plan the drive", "Pick dates, materials, and a nonpartisan script.", [
        item("Drive date on calendar", "DRIVE PLAN", [
          "Date(s): […] · Location: […]",
          "Shifts: [who · when]",
          "Supplies: [devices / QR to Vote.gov / pens / FAQ]",
        ]),
        item("Nonpartisan script written", "SCRIPT", [
          "Hi — we're helping students find official voter registration at Vote.gov.",
          "We don't endorse candidates. Want help checking your eligibility?",
        ]),
        item("FAQ for common questions", "FAQ", [
          "Who can register: [state rule summary]",
          "ID needed: [state rule]",
          "Deadlines: [next election deadline]",
        ]),
      ]),
      step("Run and support", "Help peers complete official forms — never fill out forms for them illegally.", [
        item("Helpers trained", "TRAINING LOG", [
          "Trained on: official links only · privacy · nonpartisan rules",
          "Attendees: [names] on [date]",
        ]),
        item("Drive completed + count", "RESULTS", [
          "Students helped (approx): [#]",
          "Issues escalated to elections office: […]",
        ]),
        item("Thank partners", "THANKS", [
          "Thank-you to [partner / admin] sent on [date]",
        ]),
      ]),
      step("After the drive", "Share deadlines and next civic steps.", [
        item("Deadline reminder posted", "REMINDER", [
          "Next registration / ballot deadline: [date]",
          "Posted where: [Instagram / announcements / flyer]",
        ]),
        item("Reflection saved", "REFLECTION", [
          "What worked / what to improve: […]",
          "Official sources we used: Vote.gov + [state]",
        ]),
        item("Next action offered", "NEXT", [
          "Optional: ballot info session / ride-to-polls plan with adults",
        ]),
      ]),
    ],
    localContactTips: [
      "Always start at vote.gov and your state elections site.",
      "County registrar offices can provide training and materials.",
      "Keep the drive nonpartisan — focus on access, not candidates.",
    ],
  },
  {
    id: "start-civic-club",
    title: "Start a Civic Club on Campus",
    summary:
      "Launch or revitalize a student civic club with a constitution, advisor, and first-semester action plan.",
    steps: [
      step("Secure advisor and approval", "Follow ASB / activities office rules for new clubs.", [
        item("Advisor committed", "ADVISOR", [
          "Advisor: [name] · Why them: […]",
          "Meeting availability: [days]",
        ]),
        item("Club application filed", "APPLICATION", [
          "Submitted to: [ASB / activities] on [date]",
          "Required docs: [constitution / roster / form]",
        ]),
        item("Meeting time/place set", "MEETINGS", [
          "Regular meeting: [day · time · room]",
          "First meeting date: […]",
        ]),
      ]),
      step("Write a simple constitution", "Purpose, membership, officers, and decision rules.", [
        item("Purpose statement", "PURPOSE", [
          "This club exists to help students [civic goal] through [activities].",
        ]),
        item("Officer roles defined", "ROLES", [
          "President / VP / Secretary / Outreach: [duties in one line each]",
        ]),
        item("Decision rule chosen", "DECISIONS", [
          "We decide by: [majority vote / consensus]",
          "Quorum: [# members]",
        ]),
      ]),
      step("Recruit and plan actions", "Build a roster and pick one campaign for the semester.", [
        item("Recruitment plan", "RECRUIT", [
          "Lunch table · announcements · club fair · peer texts",
          "Goal roster size: [#]",
        ]),
        item("Semester campaign chosen", "CAMPAIGN", [
          "Campaign: [petition / public comment / listening session]",
          "Ask: " + ASK,
        ]),
        item("First 3 meeting agendas", "AGENDAS", [
          "Meeting 1: norms + issue map",
          "Meeting 2: evidence + roles",
          "Meeting 3: action rehearsal",
        ]),
      ], ASK),
      step("Sustain the club", "Document wins and hand off leadership.", [
        item("Shared drive created", "FILES", [
          "Folder links: [agendas / photos / letters]",
          "Access for: [officers + advisor]",
        ]),
        item("Mid-semester check-in", "CHECK-IN", [
          "What we shipped: […]",
          "What to adjust: […]",
        ]),
        item("Leadership succession note", "HANDOFF", [
          "Who might lead next year: […]",
          "Docs they need: [constitution · contacts]",
        ]),
      ]),
    ],
    localContactTips: [
      "Ask ASB for the new-club packet early in the semester.",
      "Partner with History/Government teachers for advisor support.",
      "Keep one campaign focused — depth beats ten unfinished ideas.",
    ],
  },
  {
    id: "lcap-student-input",
    title: "Shape LCAP Student Input",
    summary:
      "Use California LCAP / Local Control processes to bring student priorities into district spending conversations.",
    steps: [
      step("Learn what LCAP is", "LCAP explains goals and spending for student outcomes in California districts.", [
        item("District LCAP page found", "LCAP SOURCE", [
          "District LCAP URL: [https://…]",
          "CDE overview: https://www.cde.ca.gov/re/lc/",
          "Current LCAP years: […]",
        ]),
        item("2–3 goals that affect youth noted", "GOALS", [
          "Goal A: […] · Why it matters to students: […]",
          "Goal B: […]",
          "Goal C (optional): […]",
        ]),
        item("Engagement window found", "TIMELINE", [
          "Survey / forum / hearing dates: […]",
          "How students can comment: […]",
        ]),
      ]),
      step("Gather student priorities", "Survey peers and cluster top needs.", [
        item("Short survey launched", "SURVEY", [
          "Question: What should our district invest in for students?",
          "# responses: [ ] · Due: [date]",
        ]),
        item("Top 3 priorities ranked", "PRIORITIES", [
          "1) […] 2) […] 3) […]",
          "Who is most affected: […]",
        ]),
        item("Equity note written", "EQUITY", [
          "Groups who may be underserved: […]",
          "How our ask helps them: […]",
        ]),
      ]),
      step("Make a funding-aware ask", "Connect priorities to a realistic district action.", [
        item("Ask tied to an LCAP goal", "LCAP ASK", [
          ASK,
          "Related LCAP goal #: [ ]",
          "Suggested use of funds: [program / staffing / materials]",
        ]),
        item("One-pager for board / cabinet", "ONE-PAGER", [
          "Priorities + evidence + ask + contact",
        ]),
        item("Public comment or survey submitted", "SUBMITTED", [
          "Channel: [survey / hearing / email] on [date]",
          "Confirmation saved: [yes]",
        ]),
      ], ASK),
      step("Follow the adoption cycle", "Track revisions and report back to peers.", [
        item("Hearing date on calendar", "HEARING", [
          "Board hearing: [date] · Comment plan: […]",
        ]),
        item("Response / outcome logged", "OUTCOME", [
          "What changed in the draft: […]",
          "What did not: […]",
        ]),
        item("Peer update sent", "UPDATE", [
          "What we asked / what happened / how to stay involved",
        ]),
      ]),
    ],
    localContactTips: [
      "Start at cde.ca.gov/re/lc/ and your district website’s LCAP page.",
      "Ask the district for the student engagement calendar.",
      "Counselors and student board members often know the process.",
    ],
  },
  {
    id: "candidate-forum",
    title: "Host a Candidate or Issues Forum",
    summary:
      "Organize a nonpartisan forum so students can hear from candidates or issue experts and ask prepared questions.",
    steps: [
      step("Set nonpartisan ground rules", "Equal time, neutral hosts, and clear audience norms.", [
        item("Forum purpose written", "PURPOSE", [
          "Nonpartisan forum on [race / issue] for [audience].",
          "We will not endorse candidates.",
        ]),
        item("Equal-time rules drafted", "RULES", [
          "Opening: [min] · Answers: [min] · Rebuttal: [min]",
          "Question selection method: [moderator / lottery]",
        ]),
        item("Adult co-host confirmed", "CO-HOST", [
          "Co-host: [teacher / League / admin]",
          "Role: [moderator / timer / compliance]",
        ]),
      ]),
      step("Invite speakers and book space", "Send professional invites early.", [
        item("Invite email sent", "INVITE", [
          "To campaigns/speakers: date · place · format · equal-time rules",
          "RSVP deadline: [date]",
        ]),
        item("Venue + AV booked", "VENUE", [
          "Place: […] · Capacity: [ ] · Livestream: [yes/no]",
        ]),
        item("Promotion plan", "PROMO", [
          "Posters · announcements · club lists · parent newsletter",
        ]),
      ]),
      step("Prep questions and run-of-show", "Collect student questions and rehearse.", [
        item("Student questions collected", "QUESTIONS", [
          "Top 8 questions (neutral wording): [list]",
          "Removed partisan gotchas: [yes]",
        ]),
        item("Run-of-show timed", "RUN OF SHOW", [
          "Doors · welcome · introductions · Q&A · close",
        ]),
        item("Day-of roles assigned", "ROLES", [
          "Moderator · timer · mic · check-in · photo (with consent)",
        ]),
      ]),
      step("Host and follow up", "Stay neutral; publish a factual recap.", [
        item("Forum completed", "LOG", [
          "Attendance approx: [#] · Speakers present: [list]",
        ]),
        item("Neutral recap published", "RECAP", [
          "Facts only — no rankings. Link/post: […]",
        ]),
        item("Thank-you notes sent", "THANKS", [
          "To speakers, advisor, venue on [date]",
        ]),
      ]),
    ],
    localContactTips: [
      "Partner with a social studies teacher or League of Women Voters chapter for neutrality coaching.",
      "Get admin approval before inviting candidates onto campus.",
      "Record only with clear consent from all speakers.",
    ],
  },
  {
    id: "power-map-community",
    title: "Map Local Power & Allies",
    summary:
      "Diagram who decides, who influences, and who can ally with you on a local civic issue.",
    steps: [
      step("Name the decision", "Be specific about what “yes” looks like.", [
        item("Decision defined", "DECISION", [
          "The decision we want: […]",
          "Formal yes looks like: [vote / memo / policy change]",
        ]),
        item("Decision-maker named", "DECISION-MAKER", [
          "Primary: [person/body]",
          "Secondary approvers: [list]",
        ]),
        item("Deadline mapped", "DEADLINE", [
          "Key date: […] · Why that date: […]",
        ]),
      ]),
      step("Chart influence", "List influencers, skeptics, and messengers.", [
        item("Influencers listed", "INFLUENCERS", [
          "Who the decision-maker listens to: [staff / media / orgs / voters]",
        ]),
        item("Allies + skeptics", "STAKEHOLDERS", [
          "Likely allies: […]",
          "Likely skeptics + their concerns: […]",
        ]),
        item("Youth messengers identified", "MESSENGERS", [
          "Peers best positioned to speak: [names/roles]",
        ]),
      ]),
      step("Choose tactics", "Match tactics to the map — not random noise.", [
        item("Primary tactic chosen", "TACTIC", [
          "We will: [public comment / petition / meeting / media]",
          "Because the map shows: [reason]",
        ]),
        item("Ask written", "ASK", [ASK]),
        item("Relationship ask listed", "RELATIONSHIPS", [
          "Introductions we need: [from A to B]",
        ]),
      ], ASK),
      step("Update the map", "After each action, revise who moved.", [
        item("After-action notes", "UPDATE", [
          "Who became more supportive: […]",
          "New blocker discovered: […]",
        ]),
        item("Map redrawn", "MAP v2", [
          "Changes since last version: […]",
        ]),
        item("Next move scheduled", "NEXT MOVE", [
          "Next tactic + date: […]",
        ]),
      ]),
    ],
    localContactTips: [
      "City org charts and board directories are usually on .gov sites.",
      "Ask a librarian or teacher to help verify titles and contacts.",
      "Keep the map private if it includes sensitive peer info.",
    ],
  },
  {
    id: "mutual-aid-service",
    title: "Launch a Mutual Aid or Service Project",
    summary:
      "Design a small, ethical service or mutual-aid project that meets a real community need with dignity.",
    steps: [
      step("Listen before you help", "Confirm the need with people closest to it.", [
        item("Need confirmed with community", "NEED", [
          "Who we listened to: […]",
          "Need in their words: […]",
          "What they do NOT want: […]",
        ]),
        item("Partner org identified", "PARTNER", [
          "Org: [name · contact]",
          "How we support their plan (not replace it): […]",
        ]),
        item("Ethics check done", "ETHICS", [
          "Consent · dignity · no savior storytelling · privacy",
        ]),
      ]),
      step("Design a doable project", "Scope to what your team can finish well.", [
        item("Project one-liner", "PROJECT", [
          "We will [action] for/with [people] by [date] to [benefit].",
        ]),
        item("Roles + budget", "PLAN", [
          "Roles: […]",
          "Budget / donations needed: [items · $ estimate]",
          "Safety plan: […]",
        ]),
        item("Success metric", "METRIC", [
          "Done looks like: [# meals / kits / hours / riders]",
        ]),
      ]),
      step("Execute with partners", "Show up reliably and communicate.", [
        item("Shift schedule posted", "SHIFTS", [
          "Who · when · where · backup",
        ]),
        item("Supplies secured", "SUPPLIES", [
          "Checklist: […] · Stored at: […]",
        ]),
        item("Day-of log completed", "LOG", [
          "What went well / issues / people served (no private data)",
        ]),
      ]),
      step("Close the loop", "Thank, reflect, and decide whether to continue.", [
        item("Partner debrief held", "DEBRIEF", [
          "Partner feedback: […]",
          "Continue / pause / hand off: [choice]",
        ]),
        item("Public thank-you (consent-based)", "THANKS", [
          "Who we thank publicly: […]",
          "What we will not post: [faces / addresses without consent]",
        ]),
        item("Portfolio reflection", "REFLECTION", [
          "Civic skill learned: […]",
          "How this connects to policy (optional ask): " + ASK,
        ]),
      ]),
    ],
    localContactTips: [
      "Ask established nonprofits what help they actually need.",
      "School service clubs may already have insurance/advisor structures.",
      "Volunteer.gov and local 2-1-1 can surface vetted opportunities.",
    ],
  },
  {
    id: "public-records-request",
    title: "File a Public Records Request",
    summary:
      "Request public documents (agendas, budgets, emails policies) using your state’s public records process.",
    steps: [
      step("Know what you can ask for", "Public records laws cover many government documents — not all private student records.", [
        item("Agency identified", "AGENCY", [
          "Agency that holds the records: [school district / city / county]",
          "Records officer / clerk contact: […]",
        ]),
        item("Records described narrowly", "REQUEST SCOPE", [
          "I request: [specific documents / date range / keywords]",
          "Format preferred: [PDF / electronic]",
        ]),
        item("Privacy limits noted", "LIMITS", [
          "We will not request private student records without authority.",
          "If redactionsactions, we will ask for the exemption cited.",
        ]),
      ]),
      step("Write and send the request", "Be polite, specific, and cite the public interest.", [
        item("Request letter drafted", "PRA / FOIA-STYLE LETTER", [
          "Pursuant to [state public records law], I request: [description].",
          "Date range: […]. Please provide electronically if possible.",
          "I am a student researching [topic] for civic education.",
          "Contact: [name · email]",
        ]),
        item("Request submitted", "SUBMIT LOG", [
          "Sent to: [email] on [date]",
          "Confirmation: […]",
        ]),
        item("Calendar follow-up set", "FOLLOW-UP", [
          "Statutory response window (approx): [days]",
          "Follow-up date: […]",
        ]),
      ]),
      step("Review what you receive", "Organize documents and note gaps.", [
        item("Files organized", "FILES", [
          "Folder: [name] · Index of docs received: [list]",
        ]),
        item("Key findings noted", "FINDINGS", [
          "Finding 1: […] · Doc page: [ ]",
          "Finding 2: […]",
        ]),
        item("Ask updated with evidence", "ASK", [
          ASK,
          "Supported by record: [doc name]",
        ]),
      ], ASK),
      step("Use records responsibly", "Share accurately; don’t harass individuals.", [
        item("Citation style chosen", "CITE", [
          "When quoting: document title · date · page",
        ]),
        item("Public summary drafted", "SUMMARY", [
          "Neutral summary for peers/board: [paragraph]",
        ]),
        item("Advisor review done", "REVIEW", [
          "Adult reviewed for accuracy/privacy on [date]",
        ]),
      ]),
    ],
    localContactTips: [
      "California: Public Records Act requests often go to the city clerk or district office.",
      "Ask the clerk which email inbox is correct before sending.",
      "Narrow requests get faster answers than “all emails forever.”",
    ],
  },
  {
    id: "youth-budget-ask",
    title: "Make a Youth Budget Ask",
    summary:
      "Propose a realistic funding ask for a youth program using a simple Need → Goal → Cost → Ask framework.",
    steps: [
      step("Define the need and goal", "Connect dollars to student outcomes.", [
        item("Need statement", "NEED", [
          "Students lack / face: [need]",
          "Evidence: [survey / data / story]",
        ]),
        item("SMART goal", "GOAL", [
          "By [date], [who] will [result] as measured by [metric].",
        ]),
        item("Beneficiaries counted", "WHO", [
          "# students impacted: [ ] · Priority groups: […]",
        ]),
      ]),
      step("Build a simple budget", "Line items a decision-maker can understand.", [
        item("Line items listed", "BUDGET", [
          "Item · qty · unit cost · total",
          "[…] = $[ ]",
          "Grand total: $[ ]",
        ]),
        item("Funding source targeted", "SOURCE", [
          "Possible source: [LCAP / city youth fund / ASB / grant]",
          "Why this source fits: […]",
        ]),
        item("Ask sentence written", "ASK", [
          ASK,
          "Amount requested: $[ ] for [purpose]",
        ]),
      ], ASK),
      step("Pitch and negotiate", "Present options, including a smaller pilot.", [
        item("Pitch deck / one-pager", "PITCH", [
          "Need · goal · budget · ask · contact",
        ]),
        item("Pilot option ready", "PILOT", [
          "If full amount unavailable, pilot costs $[ ] for [scope]",
        ]),
        item("Meeting held", "MEETING LOG", [
          "With: [who] on [date] · Response: […]",
        ]),
      ]),
      step("Track the money", "If funded, report back transparently.", [
        item("Spending log started", "SPENDING", [
          "Date · item · amount · receipt saved",
        ]),
        item("Outcome report drafted", "OUTCOMES", [
          "What we delivered vs goal: […]",
        ]),
        item("Thank funders publicly", "THANKS", [
          "Thank-you to [body] sent/posted on [date]",
        ]),
      ]),
    ],
    localContactTips: [
      "Ask your district for public budget summaries and LCAP goals.",
      "City youth commissions sometimes advise on youth funds.",
      "Keep asks specific — “support youth” is harder to fund than a line item.",
    ],
  },
  {
    id: "know-your-rights-action",
    title: "Plan a Rights-Aware Campus Action",
    summary:
      "Organize a peaceful, lawful campus action (walkout awareness, vigil, or rally) with safety, rights, and admin communication planned.",
    steps: [
      step("Clarify the message and legality", "Peaceful expression has rules — know them before you act.", [
        item("Message in one sentence", "MESSAGE", [
          "We are gathering to [message] because [why].",
        ]),
        item("Rights research notes", "RIGHTS", [
          "Student speech cases to review: Tinker resources on uscourts.gov",
          "School rules we checked: [handbook sections]",
          "Adult advisor consulted: [name]",
        ]),
        item("Risks + safety plan", "SAFETY", [
          "Safety leads: [names]",
          "Off-limits behaviors: [violence / blocking emergency exits / vandalism]",
          "Emergency contact: […]",
        ]),
      ]),
      step("Communicate with administration", "Give notice when appropriate; document the conversation.", [
        item("Admin notice drafted", "NOTICE", [
          "Date/time/place · expected size · peaceful purpose · contact person",
        ]),
        item("Meeting with admin held", "ADMIN LOG", [
          "Date: […] · What they asked us to do: […]",
          "What we agreed to: […]",
        ]),
        item("Ask ready if negotiating", "ASK", [ASK]),
      ], ASK),
      step("Organize logistics", "Marshals, materials, and accessibility.", [
        item("Marshal roles assigned", "MARSHALS", [
          "Entrance · first aid link · de-escalation · accessibility help",
        ]),
        item("Materials checklist", "MATERIALS", [
          "Signs (school-appropriate) · water · flyers · first-aid kit",
        ]),
        item("Accessibility notes", "ACCESS", [
          "Route accessible: [yes/no] · quiet space: […]",
        ]),
      ]),
      step("Debrief and next steps", "Actions are a step — policy change needs follow-through.", [
        item("Debrief held", "DEBRIEF", [
          "What worked / harms to repair / media accuracy",
        ]),
        item("Policy follow-up scheduled", "FOLLOW-UP", [
          "Next meeting/comment date: […]",
          "Ask we will bring: " + ASK,
        ]),
        item("Reflection saved", "REFLECTION", [
          "Rights I exercised · responsibilities I practiced",
        ]),
      ]),
    ],
    localContactTips: [
      "Review uscourts.gov student-rights resources and your handbook.",
      "Talk to a trusted adult early — especially for walkouts during class time.",
      "ACLU “Know Your Rights” pages can help with general guidance (not legal advice).",
    ],
  },
  {
    id: "civic-journalism",
    title: "Publish Civic Journalism",
    summary:
      "Report a fair, sourced civic story for your school paper, blog, or club newsletter.",
    steps: [
      step("Pick a newsworthy civic angle", "Focus on who/what/when/where/why for teens.", [
        item("Story pitch written", "PITCH", [
          "Headline idea: […]",
          "Why teens should care: […]",
          "Deadline: […]",
        ]),
        item("Sources list started", "SOURCES", [
          "At least 1 .gov/.edu source planned: [url]",
          "People to interview: [roles — not only friends]",
        ]),
        item("Editor / advisor approved", "APPROVAL", [
          "Advisor: […] · Notes: […]",
        ]),
      ]),
      step("Report ethically", "Verify facts; no invented quotes.", [
        item("Interview questions ready", "QUESTIONS", [
          "5 neutral questions: [list]",
          "Consent to quote: [ask on record]",
        ]),
        item("Notes + quotes logged", "NOTES", [
          "Who · when · quote · context",
        ]),
        item("Facts verified", "VERIFY", [
          "Each key fact checked against: [doc/url]",
        ]),
      ]),
      step("Write and cite", "Youth-friendly structure with clear sourcing.", [
        item("Draft complete", "DRAFT", [
          "Lede · body · why it matters · sources list",
        ]),
        item("Citations included", "CITATIONS", [
          "Inline or end links to .gov/.edu where possible",
        ]),
        item("Ask/call-to-learn included", "CTA", [
          "Readers can: [attend meeting / register / read LCAP]",
          "Optional civic ask covered: " + ASK,
        ]),
      ], ASK),
      step("Publish and correct", "Ship the story and fix errors fast.", [
        item("Published", "PUBLISH LOG", [
          "Where: [paper / site] · Date: […]",
        ]),
        item("Corrections process", "CORRECTIONS", [
          "How readers report errors: [email]",
          "Correction posted if needed: […]",
        ]),
        item("Portfolio clip saved", "PORTFOLIO", [
          "PDF/link + reflection paragraph",
        ]),
      ]),
    ],
    localContactTips: [
      "School journalism advisors know libel/privacy rules — use them.",
      "Prefer primary documents from agendas and .gov sites.",
      "Offer interview subjects a chance to clarify facts, not to veto news.",
    ],
  },
  {
    id: "accessibility-advocacy",
    title: "Advocate for Accessibility",
    summary:
      "Identify an access barrier on campus or in a civic space and propose a concrete fix with people who experience it.",
    steps: [
      step("Center lived experience", "Nothing about us without us — partner with affected students.", [
        item("Partners consulted", "PARTNERS", [
          "Who we listened to: [students / disability services / families]",
          "Barrier in their words: […]",
        ]),
        item("Barrier documented", "BARRIER", [
          "Location: […] · What blocks access: […]",
          "Photos/notes (with consent): […]",
        ]),
        item("Law/policy pointers noted", "POLICY POINTERS", [
          "School 504/ADA coordinator contact: […]",
          "Relevant handbook/policy: […]",
        ]),
      ]),
      step("Design a fix", "Prefer specific, fundable changes.", [
        item("Proposed fix written", "FIX", [
          "We propose: [ramp / captioning / quieter testing room / website fix]",
          "Who implements: [facilities / IT / admin]",
        ]),
        item("Ask drafted", "ASK", [ASK]),
        item("Cost/complexity estimate", "FEASIBILITY", [
          "Likely cost band: [low/med/high] · Timeline: […]",
        ]),
      ], ASK),
      step("Bring it to decision-makers", "Use the right office and keep partners visible.", [
        item("Meeting requested", "MEETING", [
          "With: [504 coordinator / principal / board] on [date]",
        ]),
        item("Partners invited to speak", "VOICE", [
          "Who will share experience (if they want): […]",
          "Support role for allies: […]",
        ]),
        item("Written proposal delivered", "PROPOSAL", [
          "One-pager + photos + ask delivered on [date]",
        ]),
      ]),
      step("Track and celebrate progress", "Access wins can be incremental — log them.", [
        item("Response logged", "RESPONSE", [
          "Commitments made: […] · Dates: […]",
        ]),
        item("Interim accommodations noted", "INTERIM", [
          "While waiting for permanent fix: […]",
        ]),
        item("Public thanks / accountability", "CLOSE", [
          "Thank implementers · remind peers of remaining gaps",
        ]),
      ]),
    ],
    localContactTips: [
      "Ask for your school’s 504/ADA coordinator.",
      "Facilities and IT often own different barriers — map the owner.",
      "Keep dignity first: no “inspiration” stories without consent.",
    ],
  },
  {
    id: "build-coalition",
    title: "Build a Youth Coalition",
    summary:
      "Connect clubs, nonprofits, and student groups around a shared civic ask without erasing anyone’s voice.",
    steps: [
      step("Shared purpose", "Agree on one ask and non-negotiables.", [
        item("Shared ask agreed", "SHARED ASK", [ASK, "Groups signing on: [list]"]),
        item("Non-negotiables listed", "VALUES", [
          "We will / won't: [e.g., stay nonpartisan / center youth / no harassment]",
        ]),
        item("Decision method chosen", "GOVERNANCE", [
          "How coalition decides: [consensus / vote] · Meeting cadence: […]",
        ]),
      ], ASK),
      step("Map partners", "Invite groups that bring different strengths.", [
        item("Partner map", "PARTNERS", [
          "Campus clubs: […]",
          "Community orgs: […]",
          "What each brings: [people / expertise / space]",
        ]),
        item("Invite message sent", "INVITE", [
          "Short invite with ask + first meeting date",
        ]),
        item("Point people named", "POINTS", [
          "Each group’s contact person: [names]",
        ]),
      ]),
      step("Coordinate action", "One calendar, clear owners.", [
        item("Joint calendar created", "CALENDAR", [
          "Actions + owners + deadlines",
        ]),
        item("Shared folder / chat", "COMMS", [
          "Tool: […]",
          "Norms: [response time · respectful tone]",
        ]),
        item("Joint event or delivery planned", "JOINT ACTION", [
          "What we'll do together on [date]: […]",
        ]),
      ]),
      step("Credit and continue", "Share credit; evaluate honestly.", [
        item("Public credit list", "CREDIT", [
          "All groups named in posts/press",
        ]),
        item("After-action review", "AAR", [
          "Keep / improve / stop",
        ]),
        item("Next coalition goal", "NEXT", [
          "Next shared ask or sunset date: […]",
        ]),
      ]),
    ],
    localContactTips: [
      "PRO Youth and Families and similar orgs can mentor coalition skills.",
      "Start with 3–5 groups — too many early partners slows decisions.",
      "Write agreements down so leaders can rotate without chaos.",
    ],
  },
  {
    id: "track-local-bill",
    title: "Track a Local Bill or Ordinance",
    summary:
      "Follow a city ordinance or state bill from introduction to vote, and intervene at the right moments.",
    steps: [
      step("Find the measure", "Get the official number and text.", [
        item("Bill/ordinance ID saved", "ID", [
          "Number/title: […]",
          "Official URL: [leginfo / city clerk / council]",
        ]),
        item("Plain-language summary", "SUMMARY", [
          "In teen words, this measure would: […]",
          "Who benefits / who may be harmed: […]",
        ]),
        item("Status + next hearing", "STATUS", [
          "Current status: [introduced / committee / floor]",
          "Next hearing: [date]",
        ]),
      ]),
      step("Decide your position", "Support, oppose, or amend — with reasons.", [
        item("Position statement", "POSITION", [
          "We [support / oppose / support if amended] because […]",
        ]),
        item("Evidence pack", "EVIDENCE", [
          "2–3 facts + sources",
        ]),
        item("Ask to sponsor/committee", "ASK", [ASK]),
      ], ASK),
      step("Intervene on schedule", "Comments, letters, and coalition timing.", [
        item("Hearing comment plan", "HEARING", [
          "Who speaks · signup deadline · script",
        ]),
        item("Letter to committee sent", "LETTER", [
          "Sent on [date] · Ask included: yes",
        ]),
        item("Tracker updated weekly", "TRACKER", [
          "Date · status change · our action",
        ]),
      ]),
      step("After the vote", "Explain the outcome and next levers.", [
        item("Outcome explained to peers", "EXPLAINER", [
          "Passed/failed · margin · what it means for youth",
        ]),
        item("Implementation watch (if passed)", "WATCH", [
          "Agency in charge · start date · how to monitor",
        ]),
        item("Portfolio case study saved", "CASE STUDY", [
          "Timeline · our tactics · lessons",
        ]),
      ]),
    ],
    localContactTips: [
      "California bills: leginfo.legislature.ca.gov",
      "Local ordinances: city clerk / council legislation pages",
      "Committee analyses often explain impacts better than headlines",
    ],
  },
  {
    id: "school-board-student-seat",
    title: "Win a Student Board Seat",
    summary:
      "Campaign for a student school-board or site-council seat with a platform, outreach plan, and voter contact strategy.",
    steps: [
      step("Confirm the seat and rules", "Every district runs student seats differently.", [
        item("Seat rules documented", "RULES", [
          "Seat type: [student board member / advisory / site council]",
          "Eligibility · timeline · voting method: […]",
          "Official packet URL: […]",
        ]),
        item("Advisor/mentor secured", "MENTOR", [
          "Mentor: [teacher/counselor] · check-ins: [cadence]",
        ]),
        item("Calendar of deadlines", "DEADLINES", [
          "File · speeches · election day · orientation",
        ]),
      ]),
      step("Build a student platform", "3 priorities max, each with a realistic ask.", [
        item("Platform one-pager", "PLATFORM", [
          "Priority 1/2/3 with why + first step",
        ]),
        item("Each priority has an ask", "ASKS", [
          "For each priority: " + ASK,
        ]),
        item("Bio + photo ready", "BIO", [
          "150-word bio · appropriate photo · contact",
        ]),
      ], ASK),
      step("Run an ethical campaign", "Persuade peers; follow school campaign rules.", [
        item("Campaign rules checked", "CAMPAIGN RULES", [
          "Poster limits · spending · speech time · no harassment",
        ]),
        item("Outreach plan", "OUTREACH", [
          "Classroom visits · lunch · clubs · social (if allowed)",
        ]),
        item("Speech rehearsed", "SPEECH", [
          "2-minute speech timed with mentor on [date]",
        ]),
      ]),
      step("Serve if elected (or keep advocating)", "Either way, turn the race into civic skill.", [
        item("If elected — 30-day plan", "ONBOARDING", [
          "Meet liaison · read bylaws · listen to peers · first agenda item idea",
        ]),
        item("If not elected — next role", "CONTINUE", [
          "Join winner’s listening sessions / club leadership / public comment",
        ]),
        item("Reflection saved", "REFLECTION", [
          "What I learned about representation and persuasion",
        ]),
      ]),
    ],
    localContactTips: [
      "Ask your principal or district office how student board roles work locally.",
      "Read recent board agendas before you campaign.",
      "Center listening — student seats work best as bridges, not solo platforms.",
    ],
  },
];
