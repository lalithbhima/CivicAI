#!/usr/bin/env python3
"""Generate CIVICAI youth takeaways Word document — every screen, start to finish."""

from pathlib import Path

from docx import Document
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.oxml.ns import qn
from docx.shared import Inches, Pt, RGBColor

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "docs" / "CIVICAI_Youth_Takeaways_Each_Screen.docx"
INV = ROOT / "docs" / "curriculum-inventory.txt"


def set_run_font(run, name="Calibri", size=11, bold=False, italic=False, color=None):
    run.font.name = name
    run._element.rPr.rFonts.set(qn("w:eastAsia"), name)
    run.font.size = Pt(size)
    run.bold = bold
    run.italic = italic
    if color:
        run.font.color.rgb = color


def add_para(doc, text, bold=False, italic=False, size=11):
    p = doc.add_paragraph()
    run = p.add_run(text)
    set_run_font(run, size=size, bold=bold, italic=italic)
    return p


def add_bullets(doc, items):
    for item in items:
        p = doc.add_paragraph(item, style="List Bullet")
        for run in p.runs:
            set_run_font(run, size=10)


def screen(doc, title, does, takeaway, nested=None):
    """One screen block answering: what it teaches/does + youth takeaway."""
    doc.add_heading(title, level=2)
    p1 = doc.add_paragraph()
    r = p1.add_run("What this screen teaches / does: ")
    set_run_font(r, size=10, bold=True)
    r2 = p1.add_run(does)
    set_run_font(r2, size=10)

    p2 = doc.add_paragraph()
    r3 = p2.add_run("Youth takeaway: ")
    set_run_font(r3, size=10, bold=True, color=RGBColor(0x16, 0x65, 0x34))
    r4 = p2.add_run(takeaway)
    set_run_font(r4, size=10)

    if nested:
        add_para(doc, "Inside this screen:", bold=True, size=10)
        add_bullets(doc, nested)


def parse_curriculum():
    modules = []
    current = None
    if not INV.exists():
        return modules
    for line in INV.read_text().splitlines():
        parts = line.strip().split("|")
        if parts[0] == "MODULE":
            current = {
                "id": parts[1],
                "title": parts[2],
                "category": parts[3],
                "lessons": [],
            }
            modules.append(current)
        elif parts[0] == "LESSON" and current:
            current["lessons"].append(
                {"id": parts[2], "title": parts[3], "type": parts[4]}
            )
    return modules


# Curriculum-specific lesson takeaways keyed by lesson id
LESSON_TAKEAWAYS = {
    "resume-ranking": (
        "Youth compare resume formats and discuss why order and audience matter.",
        "There is no single perfect resume — I rank formats based on the job I’m targeting.",
    ),
    "ai-resume-screening": (
        "Youth reflect on ATS/keyword screening and how AI reads resumes.",
        "I learn that keywords from a real posting help my resume get seen.",
    ),
    "resume-mad-libs": (
        "Youth build a role-targeted resume with structured fields.",
        "I can draft a real resume for one specific opportunity, not a generic template.",
    ),
    "schedule-builder": (
        "Youth plan a sample schedule and vlog-style time challenge.",
        "I practice putting my week on a calendar so civic work and school can coexist.",
    ),
    "time-strategies": (
        "Youth read strategies for prioritizing and managing workload.",
        "I leave knowing concrete tactics (not just “try harder”) for time pressure.",
    ),
    "burnout-pivot": (
        "Youth reflect on burnout and healthy pivots when plans fail.",
        "Burnout is real — pivoting is a skill, not quitting civic work forever.",
    ),
    "gov-quiz": (
        "Youth quiz local vs state vs federal responsibility and debate gray areas.",
        "I can name which level of government handles parks, licenses, war, zoning, and more — and explain why it can be tricky.",
    ),
    "who-to-contact": (
        "Youth write who they would contact for a real community issue.",
        "When something’s wrong, I know who to call or email instead of feeling stuck.",
    ),
    "source-ranking": (
        "Youth rank research sources (city site, residents, blogs, data) for Rancho Cordova–style questions.",
        "Official data and community voice both matter — I learn to balance formal and informal sources.",
    ),
    "research-reflection": (
        "Youth reflect on their research strategy for community questions.",
        "I can explain how I decide whether a source is useful before I act on it.",
    ),
    "jargon-matching": (
        "Youth match plain language to policy jargon (statute, ordinance, lobbying, etc.).",
        "Policy language stops feeling foreign — I can translate “adult government words” into plain English.",
    ),
    "read-a-bill": (
        "Youth practice decoding a policy / bill-style document.",
        "I can find the need, goal, and action inside a formal document.",
    ),
    "email-ranking": (
        "Youth rank professional email formats for civic/professional outreach.",
        "How I write to adults (subject, tone, ask) changes whether they reply.",
    ),
    "email-builder": (
        "Youth draft a professional outreach email with guided fields.",
        "I walk away with a usable email I could send to a real organizer or official.",
    ),
    "civic-action-types": (
        "Youth learn types of civic action beyond voting.",
        "Civic power includes volunteering, commenting, organizing, and more — not only elections.",
    ),
    "civic-obligations": (
        "Youth learn civic obligations and responsibilities of community members.",
        "Rights and responsibilities go together in a democracy.",
    ),
    "civic-reflection": (
        "Youth reflect on their own civic engagement so far.",
        "I can name what I’m already doing and what I want to try next.",
    ),
    "voting-importance": (
        "Youth learn why voting matters at local, state, and federal levels.",
        "Local races often affect my school and neighborhood most directly.",
    ),
    "impact-without-vote": (
        "Youth explore how to create political impact before they can vote.",
        "Even without a ballot yet, I can advocate, testify, organize, and educate peers.",
    ),
    "edu-structure": (
        "Youth map education governance (campus → district → state).",
        "I understand who sits above my principal and how school decisions escalate.",
    ),
    "lcap-explained": (
        "Youth learn LCAP / local accountability planning concepts.",
        "LCAP and school funding plans are places youth voice can actually go.",
    ),
    "edu-reflection": (
        "Youth write who makes decisions about their own school.",
        "I connect classroom issues to the real people who control budgets and policy.",
    ),
    "policy-program-info": (
        "Youth distinguish policy vs program with clear definitions/examples.",
        "A policy sets the rule; a program is how that rule gets delivered on the ground.",
    ),
    "policy-program-reflection": (
        "Youth reflect on policies that shape their daily life.",
        "I can point to a real policy near me and the program that implements it.",
    ),
    "smart-goals": (
        "Youth build SMART goals for a policy project.",
        "Vague hopes become measurable goals I can track.",
    ),
    "need-goal-plan": (
        "Youth draft Need → Goal → Plan → Call to Action for a civic project.",
        "I can structure a group policy project the way Pro Youth expects.",
    ),
    "allies-sustainability": (
        "Youth identify allies and how to keep a project alive after the first event.",
        "A good idea needs partners and a plan that lasts past one meeting.",
    ),
    "public-comment-guide": (
        "Youth learn how public comment works at meetings.",
        "Speaking for 1–2 minutes at a hearing is a real pathway of power.",
    ),
    "public-comment-builder": (
        "Youth write a practice public comment.",
        "I leave with words I could actually read at a council or board meeting.",
    ),
    "interview-guide": (
        "Youth learn how to prepare interviews with local leaders.",
        "Asking leaders good questions is a research skill, not just “talking.”",
    ),
    "interview-worksheet": (
        "Youth plan interview questions and logistics.",
        "I can prepare a respectful, ready-to-use interview outline.",
    ),
    "wellness-wheel": (
        "Youth explore eight dimensions of wellness.",
        "Civic leadership needs self-care — burnout isn’t proof I’m more dedicated.",
    ),
    "stress-management": (
        "Youth build a personal stress-management menu.",
        "I leave with concrete coping options for busy program weeks.",
    ),
    "seal-steps": (
        "Youth learn steps toward civic engagement recognition / seals.",
        "There is a pathway to recognized civic achievement if I complete the work.",
    ),
    "seal-project-plan": (
        "Youth plan a civic engagement project toward recognition.",
        "I can map a project that could count toward seal / recognition requirements.",
    ),
    "pitch-guide": (
        "Youth learn a 4-step elevator pitch structure.",
        "I can introduce my issue and ask in under a minute.",
    ),
    "pitch-builder": (
        "Youth write their elevator pitch.",
        "I walk out with a pitch ready for networking events or Campus Ambassador outreach.",
    ),
    "communication-skills": (
        "Youth learn effective communication tips for civic settings.",
        "Listening and clarity matter as much as passion.",
    ),
    "conflict-tips": (
        "Youth learn conflict resolution strategies.",
        "Disagreement in civic work can be handled without ending the relationship.",
    ),
    "conflict-scenario": (
        "Youth practice resolving a conflict scenario in writing.",
        "I rehearse calm, constructive responses before a real program conflict happens.",
    ),
}

MODULE_TAKEAWAYS = {
    "resume-writing": "I can present myself professionally for internships and civic opportunities.",
    "time-management": "I can protect time for school AND civic leadership without burning out.",
    "government-levels": "I know which level of government to contact for which problems.",
    "community-research": "I research my community with both official and lived-experience sources.",
    "legislative-literacy": "I can read and speak policy language without being intimidated.",
    "professional-outreach": "I can email professionals with respect and a clear ask.",
    "civic-engagement": "I understand many pathways of civic action and which ones fit me.",
    "voting-civic-power": "I understand voting power and how to act before I’m 18.",
    "education-governance": "I know how LCAP / school governance connects to student voice.",
    "policy-vs-program": "I can tell the difference between a policy and a program — a Pro Youth core idea.",
    "policy-project": "I can structure a full civic policy group project from need to allies.",
    "public-comment": "I can prepare and deliver public comment.",
    "interview-leaders": "I can plan interviews with people who make local decisions.",
    "wellness": "I treat wellness as part of civic leadership, not optional.",
    "civic-seal": "I see a concrete path toward civic recognition / seals.",
    "elevator-pitch": "I can pitch my issue and myself in networking moments.",
    "conflict-resolution": "I can handle conflict in group civic work constructively.",
}


def main():
    modules = parse_curriculum()
    doc = Document()
    section = doc.sections[0]
    section.top_margin = Inches(0.7)
    section.bottom_margin = Inches(0.7)
    section.left_margin = Inches(0.75)
    section.right_margin = Inches(0.75)

    # Cover
    t = doc.add_paragraph()
    t.alignment = WD_ALIGN_PARAGRAPH.CENTER
    r = t.add_run("CIVICAI")
    set_run_font(r, size=28, bold=True, color=RGBColor(0x1E, 0x3A, 0x8A))
    t2 = doc.add_paragraph()
    t2.alignment = WD_ALIGN_PARAGRAPH.CENTER
    r2 = t2.add_run("What the App Teaches at Each Step")
    set_run_font(r2, size=16, bold=True)
    t3 = doc.add_paragraph()
    t3.alignment = WD_ALIGN_PARAGRAPH.CENTER
    r3 = t3.add_run("Youth Takeaways for Every Screen & Nested Component")
    set_run_font(r3, size=12, italic=True, color=RGBColor(0x4B, 0x55, 0x63))
    add_para(
        doc,
        "This document answers: What does the app teach or do at each step? "
        "For every screen — including screens inside screens — it states (1) what the component teaches or does "
        "and (2) the youth takeaway. Journey order: start → finish.",
        size=11,
    )
    add_para(
        doc,
        "Built for Pro Youth program leaders (S@CH / Campus Ambassadors) to see learning outcomes screen by screen.",
        italic=True,
        size=10,
    )
    doc.add_page_break()

    # TOC
    doc.add_heading("How to read this document", level=1)
    add_bullets(
        doc,
        [
            "Follow sections in order — that is the youth journey from first open to deep use.",
            "Each entry has What this screen teaches/does + Youth takeaway.",
            "Nested panels/dialogs/lessons are listed under their parent screen.",
            "Pair with CIVICAI_Complete_Screen_Wireframes.docx for visual layouts.",
        ],
    )
    doc.add_heading("Contents", level=1)
    for line in [
        "1. First launch & setup (Loading → Welcome → Auth → Onboarding → Location)",
        "2. Main shell & Home (with every Home section)",
        "3. Bottom-nav tabs (News, Events, Officials, Voting, Games, Profile)",
        "4. Civic Academy destinations (Curriculum list → every module & lesson, Journal, QR, Funding, Connections, Glossary)",
        "5. All AI tools",
        "6. Public QR resource page & error screen",
        "7. Global helpers used across screens",
        "8. Journey summary for Pro Youth leaders",
    ]:
        add_para(doc, line, size=11)
    doc.add_page_break()

    # ===== 1 AUTH =====
    doc.add_heading("1. First Launch & Setup", level=1)
    add_para(
        doc,
        "Program use: first session of S@CH or Campus Ambassadors — get youth in, known, and located.",
        italic=True,
        size=10,
    )

    screen(
        doc,
        "1.1 Loading",
        "Shows the app is starting and waits until sign-in state is ready so youth don’t land mid-setup.",
        "I know the app is loading safely — I don’t have to troubleshoot blank screens.",
    )
    screen(
        doc,
        "1.2 Welcome",
        "Introduces Pro Youth and Families + CIVICAI branding and invites the youth to begin.",
        "This tool belongs to Pro Youth’s civic world — I’m entering a program-aligned space, not a random game.",
    )
    screen(
        doc,
        "1.3 Auth — Sign In / Sign Up",
        "Creates or verifies an account (email/password or Google) so progress, journal, and badges can be saved to them.",
        "My learning is mine — stars, curriculum, and saves follow my account.",
        nested=[
            "Sign In vs Sign Up toggle — teaches choosing the right path without adult help",
            "Continue with Google — lowers barrier for youth without new passwords",
            "Error banner — teaches recovering from a failed attempt calmly",
        ],
    )
    screen(
        doc,
        "1.3b Auth — Welcome Back",
        "Recognizes returning youth and offers continue vs switch account.",
        "I’m welcomed as a known leader in the program — continuity matters.",
    )
    screen(
        doc,
        "1.4 Onboarding — Name step",
        "Collects the youth’s preferred name for personalization across Home and AI.",
        "Civic work starts with identity — the app addresses me as a person, not a number.",
    )
    screen(
        doc,
        "1.4b Onboarding — Grade step",
        "Collects grade (9–12) so content and AI can meet them at an age-appropriate level.",
        "My grade shapes how things are explained — I’m not talked down to or over my head by default.",
    )
    screen(
        doc,
        "1.5 Location Setup Dialog (ZIP)",
        "Asks for ZIP so Events, Officials, Voting, Funding, and Connections can localize. Explains privacy briefly.",
        "Civics is local: my ZIP unlocks “near me” reality — meetings, officials, and funding in my region.",
        nested=[
            "Save My Location — commits to personalized civic data",
            "Maybe later — respects choice; localization features stay weaker until saved",
        ],
    )
    doc.add_page_break()

    # ===== 2 HOME =====
    doc.add_heading("2. Main Shell & Home", level=1)
    screen(
        doc,
        "2.0 Main App Shell",
        "Frames CIVICAI as a mobile companion with status bar + bottom navigation so every major pillar is one tap away.",
        "I always know where I am — Home, news, events, officials, voting, games, or my profile.",
    )
    screen(
        doc,
        "2.1 Home — Header",
        "Shows welcome, name, grade, star progress (out of 300), Settings shortcut, and curriculum % progress.",
        "I can see my growth at a glance — how far I’ve learned and how far Civic Quest has taken me.",
    )
    screen(
        doc,
        "2.2 Home — Today’s Lesson / Start Learning",
        "Points youth into Civic Academy curriculum as the day’s primary learning path.",
        "There’s always a clear next learning move — open curriculum and keep going.",
    )
    screen(
        doc,
        "2.3 Home — Civic Academy grid",
        "Surfaces six academy tools: Curriculum, Journal, QR Codes, Funding, Connections, Glossary.",
        "Pro Youth skills live in one hub — learn, reflect, share, find money, find people, learn words.",
        nested=[
            "Curriculum → structured modules/lessons",
            "Journal → reflection & writing",
            "QR Codes → shareable research hubs for group projects",
            "Funding → grants near ZIP",
            "Connections → youth programs & orgs",
            "Glossary → civic vocabulary with simplify tools",
        ],
    )
    screen(
        doc,
        "2.4 Home — Quick Actions",
        "Shortcuts into Civic Quest and community Events for practice and real-world attend options.",
        "I can switch between practice (game) and real world (events) without digging through menus.",
    )
    screen(
        doc,
        "2.5 Home — AI Tools section",
        "Lists seven task-specific AI assistants for clarification, quizzes, scenarios, voice, policy, and simplifying.",
        "If a lecture or meeting confused me, I have an on-demand tutor for different kinds of help — not one vague chatbot only.",
    )
    screen(
        doc,
        "2.6 Home — Badges",
        "Shows unlocked Civic Quest badges (every 10 levels) and what’s next, motivating mastery.",
        "My milestones are visible — achievement is part of civic learning, not only grades.",
    )
    screen(
        doc,
        "2.7 Home — Learning Path / Civic Quest CTA",
        "Shows 100-level path progress and invites Continue/Start/Review of Civic Quest.",
        "Daily practice has a map — I always know the next level to try.",
    )
    doc.add_page_break()

    # ===== 3 NAV TABS =====
    doc.add_heading("3. Bottom-Nav Tabs", level=1)

    screen(
        doc,
        "3.1 News",
        "Presents civic-relevant news with categories, a featured story, and article list linking out to full coverage.",
        "I practice staying informed — civics isn’t only curriculum; it’s current events I can read and discuss.",
        nested=[
            "Category filters — teach sorting information by theme",
            "Featured + Read More — teach going to a primary article, not only headlines",
            "Latest list — teaches scanning multiple sources",
        ],
    )

    screen(
        doc,
        "3.2 Events",
        "Loads live Legistar public meetings within ~100 miles of the youth’s ZIP (council, commissions, committees), with filters and agenda links.",
        "Government meetings near me are real and findable — I can see what’s happening and decide to attend or watch.",
        nested=[
            "Set ZIP — personalizes local democracy",
            "Live badge / auto-refresh — teaches that civic calendars change; check again",
            "Stats (Upcoming / This Week / Virtual) — teaches scanning what’s soon",
            "Category filters — practice focusing (e.g., community meetings)",
            "Featured + list + View Agenda — connect app → official agenda page",
            "Participation tip — reinforces verifying time/location on the official site",
        ],
    )

    screen(
        doc,
        "3.3 Officials (Members tab)",
        "Helps youth look up representatives by ZIP, state, name, or committees and open contact options.",
        "I can answer: “Who represents me?” and how to Call / Email / visit their site.",
        nested=[
            "ZIP lookup — your actual electeds",
            "By State / All Congress / Search / Committees — multiple ways to explore power structures",
            "Official cards — humanize roles with contact actions",
            "Tap → Congress Detail Panel — deeper bio / role context",
        ],
    )
    screen(
        doc,
        "3.3b Officials — Congress Data tab",
        "Surfaces broader Congress resource data for exploration beyond a single ZIP lookup.",
        "Congress is a system I can browse — committees, members, and federal context support research projects.",
    )
    screen(
        doc,
        "3.3c Officials — Congress Detail Panel (inner)",
        "Shows deeper information for a selected member after a card tap.",
        "I’m learning to research a person in power, not just memorize a name.",
    )

    screen(
        doc,
        "3.4 Voting / Voter Tools",
        "Combines live Google Civic election data with educational cards on why/how voting works.",
        "Even before I’m 18, I understand elections near me — what’s on the ballot, where voting happens, and why it matters.",
        nested=[
            "CivicElectionPanel — live elections for my area",
            "Set ZIP — localize voter info",
            "Election chips / card — compare which election I’m looking at",
            "Official links (Register, Polling finder, Vote by mail, Sample ballot, Info) — teach using official state portals",
            "On the ballot — see contests/measures when available",
            "Where to vote (Polling / Early / Drop-off) — concrete civic geography",
            "Why Voting Matters cards — values & reasons",
            "Voting Facts — quick civic literacy",
            "How Voting Works steps — process literacy",
            "Practice Democracy tip — action mindset",
        ],
    )

    screen(
        doc,
        "3.5 Games — Civic Quest Map",
        "Shows a 100-level adventure map with zones, locked/unlocked levels, stars, and continue CTA.",
        "Learning can feel like a quest — progress is visible and motivating for daily practice.",
        nested=[
            "MegaLevelMap zones — chunk 100 levels into manageable worlds",
            "Stars / unlocked counts — mastery feedback",
            "Continue Level N — clear next challenge",
        ],
    )
    screen(
        doc,
        "3.5b Games — Play mode (Level Engine)",
        "Delivers 3 multiple-choice questions per level, awards stars, and can unlock badges every 10 levels.",
        "I test knowledge in short bursts; wrong answers still teach me — and I can ask AI why an answer is right or wrong.",
        nested=[
            "3 questions per level × 100 levels = deep practice volume",
            "Star scoring — reward careful thinking",
            "Badge toasts — celebrate milestones with peers competitively",
        ],
    )

    screen(
        doc,
        "3.6 Profile / Settings",
        "Shows account identity, stars, curriculum %, badges; lets youth edit name/grade/ZIP, toggle dark mode, see activity, reset progress, sign out.",
        "I own my settings and can see evidence of my effort — and adults can help reset if needed.",
        nested=[
            "Account Sign In/Out — digital responsibility",
            "ZIP save — refresh local civic personalization",
            "Dark Mode — accessibility / comfort",
            "Parental / Notifications rows — program & family awareness",
            "Activity Log — transparency about recent actions",
            "Reset progress — safe restart for classrooms",
        ],
    )
    doc.add_page_break()

    # ===== 4 ACADEMY =====
    doc.add_heading("4. Civic Academy Destinations", level=1)
    add_para(
        doc,
        "These screens supplement Pro Youth lectures and binders — hands-on mobile practice between sessions.",
        italic=True,
        size=10,
    )

    screen(
        doc,
        "4.1 Curriculum List",
        "Lists all modules with search, categories, and completion progress so youth choose a learning path.",
        "I can see the whole Civic Academy map and pick what my cohort or coach assigned next.",
        nested=[
            "Search — find LCAP, resume, voting, etc. fast",
            "Category chips — Career, Civics, Policy, Advocacy…",
            "Module cards with lessons completed — ownership of progress",
        ],
    )
    screen(
        doc,
        "4.2 Curriculum Module shell (shared for every module)",
        "Holds lesson chips, objectives, optional special guides, and the live activity. Completing a lesson advances to the next.",
        "Modules feel like mini-courses — I move lesson to lesson with clear progress.",
        nested=[
            "Back to list — always return to the academy map",
            "Lesson chips — jump or resume any lesson",
            "Special guides (Gov / Research / Time / Resume banners) — coach-style instructions inside the app",
            "CurriculumActivity — the hands-on task",
            "ExplainSimply / ThinkDeeper (when offered) — deepen or simplify mid-lesson",
        ],
    )

    doc.add_heading("4.3 Activity types (inside lessons)", level=2)
    add_para(doc, "What each activity format teaches — reused across modules.", bold=True, size=10)
    for title, does, take in [
        (
            "Quiz (MCQ)",
            "Checks factual / conceptual understanding with immediate check-and-explain flow.",
            "I learn what I got wrong and why — testing is part of learning, not only grading.",
        ),
        (
            "Ranking",
            "Forces judgment calls with no single perfect order; discussion-friendly.",
            "My ranking reveals my values and priorities — and I can defend them.",
        ),
        (
            "Matching",
            "Builds vocabulary bridges between plain speech and civic jargon.",
            "I can translate government language into words I’d actually use.",
        ),
        (
            "Open-ended",
            "Invites written reasoning for personal or local application.",
            "My voice matters — short essays connect big ideas to my life.",
        ),
        (
            "Reflection",
            "Prompts metacognition about habits, identity, and civic goals.",
            "I pause to notice growth and gaps honestly.",
        ),
        (
            "Builder",
            "Scaffolds producing a real artifact (resume, email, pitch, comment, plan).",
            "I leave with something usable in the real program project.",
        ),
        (
            "Schedule",
            "Practices time planning for school + civic work.",
            "Leadership needs a calendar, not only passion.",
        ),
        (
            "Info / Save & Continue",
            "Delivers core content then confirms engagement.",
            "I read, acknowledge, and move forward with the concept locked in.",
        ),
    ]:
        screen(doc, title, does, take)

    # Every module + lesson
    doc.add_heading("4.4 Every curriculum module & lesson (takeaways)", level=2)
    for i, m in enumerate(modules, 1):
        screen(
            doc,
            f"Module {i}: {m['title']} ({m['category']})",
            f"A full learning module on {m['title'].lower()} with {len(m['lessons'])} lessons for mobile hands-on practice.",
            MODULE_TAKEAWAYS.get(
                m["id"],
                f"I deepen my skills in {m['title']}.",
            ),
        )
        for j, les in enumerate(m["lessons"], 1):
            does, take = LESSON_TAKEAWAYS.get(
                les["id"],
                (
                    f"Youth complete a {les['type']} activity: {les['title']}.",
                    f"I practice “{les['title']}” as part of {m['title']}.",
                ),
            )
            screen(
                doc,
                f"   Lesson {j}: {les['title']} [{les['type']}]",
                does,
                take,
            )

    doc.add_page_break()

    screen(
        doc,
        "4.5 Journal",
        "Lets youth write reflections with prompts and mood, save entries, request AI feedback, and Think Deeper.",
        "Reflection is leadership — I process what I learned in S@CH or on campus in my own words.",
        nested=[
            "Prompt select — guided thinking when blank-page fear hits",
            "Mood — notice emotional state alongside civic work",
            "Save entry + history — build a portfolio of thoughts over time",
            "AI Feedback — gentle critique/encouragement",
            "Think Deeper — push past surface reflection",
            "Delete — agency over private writing",
        ],
    )

    screen(
        doc,
        "4.6 QR Code Generator",
        "Youth (or managers) enter a topic; AI builds resource content + QR that opens a public resource page with links and RAG-style explanation.",
        "For a civic policy group project, each topic can have a QR hub — scan and get articles, sites, and deeper AI context without hunting alone.",
        nested=[
            "Topic prompt + examples — start from program themes (LCAP, policy vs program, etc.)",
            "Generate — produce shareable learning packet",
            "QR image Download/Copy — hand out in rooms or slide decks",
            "ResourceLinks — real websites matched to the topic",
            "Think Deeper — expand discussion",
            "History / swipe cards — manager can store multiple topic QRs",
            "Scan destination → Public Resource page (next section)",
        ],
    )

    screen(
        doc,
        "4.7 Funding Finder",
        "Uses ZIP + search + Grants.gov-style live results and curated cards so youth find funding orgs faster; AI can narrow thinking.",
        "Money for youth projects isn’t magic — I can locate real funders near me and save time with smarter search.",
        nested=[
            "Set ZIP — localize opportunities",
            "Search + live grants — real data orientation",
            "Category chips — focus by theme",
            "Apply links — practice going to official sources",
            "Think Deeper — refine what funding fits a project",
        ],
    )

    screen(
        doc,
        "4.8 Youth Connections",
        "Lists youth programs/orgs near ZIP with categories, housing help map hook, and contact/website actions.",
        "I’m not alone — there are programs and people near me I can join or partner with as a Campus Ambassador.",
        nested=[
            "Search / categories — filter for relevance",
            "Find Housing (maps) — practical support literacy",
            "Org cards → site / maps / contact — practice outreach",
        ],
    )

    screen(
        doc,
        "4.9 Glossary",
        "Searchable civic/policy terms with categories and Explain Simply for digestible definitions.",
        "When a lecture says “LCAP,” “ordinance,” or “stakeholder,” I can look it up and simplify it to my level.",
        nested=[
            "Search — keyword catch-up during or after class",
            "Category chips — organize vocabulary",
            "ExplainSimply per term — elementary/MS/HS readability on demand",
        ],
    )
    doc.add_page_break()

    # ===== 5 AI =====
    doc.add_heading("5. AI Tools (task-specific assistants)", level=1)
    add_para(
        doc,
        "Use anytime during lectures for clarification, after meetings for debrief, or for homework supplementation. "
        "Framed as assistive AI with topic context / retrieval-style grounding where the product provides curated links + generation.",
        italic=True,
        size=10,
    )

    screen(
        doc,
        "5.1 AI Assistant (/ai)",
        "Open chat for natural Q&A (“What does a superintendent do?”, “Explain policy vs program”).",
        "I can ask the question I was afraid to ask in front of the room — and get a conversational answer.",
        nested=["Sample question chips — teach good starting questions", "Send / Thinking — model asking clearly"],
    )
    screen(
        doc,
        "5.2 AI Summarizer",
        "Pastes long text; chooses grade band; returns a shorter summary.",
        "Dense agendas, LCAP excerpts, or news become readable at my level.",
    )
    screen(
        doc,
        "5.3 Personalized Quizzes",
        "Generates MC quizzes from a topic + grade so youth or coaches can check understanding.",
        "I can self-test right after a lecture on the exact theme we just covered.",
    )
    screen(
        doc,
        "5.4 Scenario Generator",
        "Builds practice civic scenarios for discussion or roleplay.",
        "I rehearse real dilemmas before they show up in group projects or meetings.",
    )
    screen(
        doc,
        "5.5 Voice Assistant",
        "Accepts typed or spoken questions; can speak answers back.",
        "If reading is hard in the moment, I can talk it out — accessibility and confidence.",
        nested=["Mic Speak/Stop — multimodal learning", "Listen again — reinforcement"],
    )
    screen(
        doc,
        "5.6 Create Your Own Policy",
        "Guides Need / Goal / Plan style drafting for a local problem (ZIP-aware copy).",
        "I practice the same structure as the end-of-program civic policy project — with scaffolding.",
    )
    screen(
        doc,
        "5.7 Explain It Simply",
        "Rewrites hard text to a chosen reading level (elementary → high school).",
        "Complex civic ideas become digestible metaphors and plain language without losing the point.",
    )
    doc.add_page_break()

    # ===== 6 PUBLIC =====
    doc.add_heading("6. Public Resource Page & Errors", level=1)
    screen(
        doc,
        "6.1 Public Resource (/resource/:slug) — after QR scan",
        "Shows the saved topic pack: title, AI/RAG-style content, resource links, ExplainSimply, ThinkDeeper — no login required.",
        "Scanning a manager’s QR puts the exact project packet in my hands — websites + deeper context ready for group work.",
        nested=[
            "ResourceLinks — trusted / matched sites",
            "ExplainSimply — level down if overwhelmed",
            "ThinkDeeper — level up for advanced readers",
            "Explore CIVICAI — optional invite into the full app",
        ],
    )
    screen(
        doc,
        "6.2 Resource Not Found",
        "Honest empty state when a QR/slug is invalid.",
        "I learn to verify links and ask a coach if something doesn’t load — not freeze.",
    )
    screen(
        doc,
        "6.3 App 404 Not Found",
        "Shows a missing-route message for bad URLs.",
        "Broken navigation doesn’t end the session — I can go back via nav or Home.",
    )
    doc.add_page_break()

    # ===== 7 GLOBAL =====
    doc.add_heading("7. Global helpers (appear inside many screens)", level=1)
    screen(
        doc,
        "7.1 Think Deeper",
        "Gemini-powered deeper discussion: reasons, counterpoints, resources, why an answer may be right/wrong.",
        "Curiosity has a button — I can always go one layer deeper than the first answer.",
    )
    screen(
        doc,
        "7.2 Explain Simply",
        "On-demand simplification of content currently on screen.",
        "I control reading level — dignity for every learner in mixed-grade rooms.",
    )
    screen(
        doc,
        "7.3 Resource Links block",
        "Presents curated + AI-matched real websites connected to the topic.",
        "AI isn’t the end — I also leave with real URLs to keep researching.",
    )
    screen(
        doc,
        "7.4 Location context (shared)",
        "ZIP-powered personalization feeding Events, Officials, Voting, Funding, Connections, and policy prompts.",
        "“Near me” thinking becomes automatic: officials, meetings, elections, and funders in my region.",
    )
    screen(
        doc,
        "7.5 Bottom Navigation",
        "Constant access to the seven civic pillars without getting lost.",
        "I can jump from learning → events → officials → voting practice in seconds during a workshop.",
    )
    doc.add_page_break()

    # ===== 8 SUMMARY =====
    doc.add_heading("8. Journey summary for Pro Youth leaders", level=1)
    add_para(doc, "Start → finish learning arc (what youth gain overall)", bold=True)
    add_bullets(
        doc,
        [
            "Setup: identity + grade + ZIP → personalized civic world",
            "Home: see progress; choose learn / reflect / share / act / practice",
            "Curriculum: binder skills on mobile — every module & lesson with a clear takeaway",
            "News & Events: stay informed and show up where power meets",
            "Officials & Voting: know who represents them and how elections work locally",
            "Funding & Connections: find partners and money for projects",
            "QR + Resource pages: manager-ready topic hubs for policy group projects",
            "AI tools + Think Deeper: clarification anytime — lectures become interactive",
            "Glossary / Simplify: vocabulary and access for all reading levels",
            "Civic Quest: daily, competitive, explainable practice (100×3 questions, stars, badges)",
            "Settings: ownership, reset for classrooms, progress evidence for coaches",
        ],
    )
    add_para(
        doc,
        "Overall youth takeaway: CIVICAI turns Pro Youth (S@CH / Campus Ambassadors) teaching into something they can reuse "
        "between sessions — locate their democracy, understand it at their level, practice it, and take action with people and "
        "resources near them.",
        bold=True,
        size=11,
    )
    add_para(
        doc,
        "End of document. Companion to CIVICAI_Complete_Screen_Wireframes.docx.",
        italic=True,
        size=9,
    )

    OUT.parent.mkdir(parents=True, exist_ok=True)
    doc.save(OUT)
    print(f"Wrote {OUT}")


if __name__ == "__main__":
    main()
