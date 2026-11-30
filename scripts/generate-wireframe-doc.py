#!/usr/bin/env python3
"""Generate CIVICAI complete screen wireframe Word document."""

from pathlib import Path

from docx import Document
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.oxml.ns import qn
from docx.shared import Inches, Pt, RGBColor

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "docs" / "CIVICAI_Complete_Screen_Wireframes.docx"
INV = ROOT / "docs" / "curriculum-inventory.txt"


def set_run_font(run, name="Calibri", size=11, bold=False, italic=False, color=None):
    run.font.name = name
    run._element.rPr.rFonts.set(qn("w:eastAsia"), name)
    run.font.size = Pt(size)
    run.bold = bold
    run.italic = italic
    if color:
        run.font.color.rgb = color


def add_heading(doc, text, level=1):
    h = doc.add_heading(text, level=level)
    return h


def add_para(doc, text, bold=False, italic=False, size=11):
    p = doc.add_paragraph()
    run = p.add_run(text)
    set_run_font(run, size=size, bold=bold, italic=italic)
    return p


def add_mono(doc, text, size=8):
    p = doc.add_paragraph()
    p.paragraph_format.space_before = Pt(4)
    p.paragraph_format.space_after = Pt(8)
    run = p.add_run(text)
    set_run_font(run, name="Courier New", size=size)
    return p


def add_bullets(doc, items):
    for item in items:
        p = doc.add_paragraph(item, style="List Bullet")
        for run in p.runs:
            set_run_font(run, size=10)


def add_flow(doc, lines):
    add_mono(doc, "\n".join(lines), size=9)


def phone(title, lines, goes_to=None):
    width = 36
    top = "+" + "-" * width + "+"
    mid = "|" + title.center(width) + "|"
    body = [top, mid, "|" + "-" * width + "|"]
    for line in lines:
        clipped = (line[: width - 2]).ljust(width)
        body.append(f"|{clipped}|")
    body.append(top)
    if goes_to:
        body.append(f"  → GOES TO: {goes_to}")
    return "\n".join(body)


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
                "count": int(parts[4]),
                "lessons": [],
            }
            modules.append(current)
        elif parts[0] == "LESSON" and current:
            current["lessons"].append(
                {"id": parts[2], "title": parts[3], "type": parts[4]}
            )
    return modules


def cover(doc):
    t = doc.add_paragraph()
    t.alignment = WD_ALIGN_PARAGRAPH.CENTER
    r = t.add_run("CIVICAI")
    set_run_font(r, size=28, bold=True, color=RGBColor(0x1E, 0x3A, 0x8A))

    t2 = doc.add_paragraph()
    t2.alignment = WD_ALIGN_PARAGRAPH.CENTER
    r2 = t2.add_run("Complete Screen Wireframes & Navigation Map")
    set_run_font(r2, size=16, bold=True)

    t3 = doc.add_paragraph()
    t3.alignment = WD_ALIGN_PARAGRAPH.CENTER
    r3 = t3.add_run("Pro Youth and Families · Leadership / Product Walkthrough")
    set_run_font(r3, size=11, italic=True, color=RGBColor(0x4B, 0x55, 0x63))

    add_para(
        doc,
        "This document maps every screen in CIVICAI — including screens inside screens "
        "(auth phases, Home sections, AI tools, all 17 curriculum modules and their lessons, "
        "Voting election panel subsections, Games map vs play, overlays/dialogs, and public QR resource pages). "
        "Each wireframe is a simple sketch of what the user sees. Arrows and “GOES TO” notes show navigation.",
        size=11,
    )
    add_para(doc, "App shell: mobile phone layout (max-w-sm). Live site: https://civicai-31f76.web.app", italic=True, size=10)
    add_bullets(
        doc,
        [
            "How to read: ASCII phone frames = wireframes. Flow diagrams = journey paths.",
            "Nested screens: listed as Screen → Inner screen / panel / dialog.",
            "Bottom nav appears on main tabs only (hidden on AI tools, auth, public resource).",
        ],
    )
    doc.add_page_break()


def table_of_contents(doc):
    add_heading(doc, "Table of Contents", 1)
    sections = [
        "1. Master App Flowchart (Start → Main)",
        "2. Auth & Setup Screens (Loading → Welcome → Auth → Onboarding → Location)",
        "3. Main App Shell & Bottom Navigation",
        "4. Home — Full Nested Map",
        "5. Bottom-Nav Tabs (News, Events, Officials, Voting, Games, Profile)",
        "6. AI Tools (All 7 Screens)",
        "7. Civic Academy Tools (Curriculum, Journal, QR, Funding, Connections, Glossary)",
        "8. Curriculum Modules & Every Lesson Wireframe",
        "9. Public Resource Page & Error Screen",
        "10. Global Overlays, Header, Theme, Location",
        "11. Complete Navigation Cross-Reference",
    ]
    for s in sections:
        add_para(doc, s, size=11)
    doc.add_page_break()


def master_flow(doc):
    add_heading(doc, "1. Master App Flowchart", 1)
    add_para(doc, "Reader guide: follow arrows top-to-bottom. Branches are yes/no or tap destinations.")
    add_flow(
        doc,
        [
            "                         ┌─────────────┐",
            "                         │   LOADING   │",
            "                         │  (spinner)  │",
            "                         └──────┬──────┘",
            "                                │ auth ready",
            "                                ▼",
            "                         ┌─────────────┐",
            "                         │   WELCOME   │",
            "                         │ Get Started │",
            "                         └──────┬──────┘",
            "                                │",
            "              ┌─────────────────┴─────────────────┐",
            "              │ already signed-in & incomplete?   │",
            "              └────────┬────────────────┬─────────┘",
            "                   yes │                │ no",
            "                       ▼                ▼",
            "               ┌────────────┐    ┌────────────┐",
            "               │ ONBOARDING │◄───│    AUTH    │",
            "               │ name/grade │    │ login/signup│",
            "               └──────┬─────┘    └──────┬─────┘",
            "                      │                 │ complete profile?",
            "                      │                 ├─ no → ONBOARDING",
            "                      │                 └─ yes ──────────┐",
            "                      └──────────────────────────────────┤",
            "                                                         ▼",
            "                                              ┌──────────────────┐",
            "                                              │     MAIN APP     │",
            "                                              │ shell + bottom   │",
            "                                              │ nav + location   │",
            "                                              │ dialog (if no ZIP│",
            "                                              └────────┬─────────┘",
            "                                                       │",
            "         ┌──────────┬──────────┬──────────┬───────────┼──────────┬──────────┐",
            "         ▼          ▼          ▼          ▼           ▼          ▼          ▼",
            "      Home       News      Events    Officials     Voting     Games     Profile",
            "         │",
            "         ├─► Curriculum / Journal / QR / Funding / Connections / Glossary",
            "         ├─► 7 AI Tools",
            "         └─► Games / Events quick actions",
            "",
            "  EXCEPTION (no login):  /resource/:slug  →  Public Resource Page",
        ],
    )
    doc.add_page_break()


def auth_section(doc):
    add_heading(doc, "2. Auth & Setup Screens", 1)

    add_heading(doc, "2.1 Loading", 2)
    add_mono(
        doc,
        phone(
            "LOADING",
            [
                "",
                "        ( spinning )",
                "",
                "   Loading CIVICAI...",
                "",
            ],
            "Welcome (auto)",
        ),
    )
    add_bullets(doc, ["No user input", "Phase: loading → welcome when auth state resolves"])

    add_heading(doc, "2.2 Welcome", 2)
    add_mono(
        doc,
        phone(
            "WELCOME",
            [
                "  [Pro Youth Logo]",
                "  Welcome!",
                "  Pro Youth and Families",
                "  CIVICAI",
                "  (tagline / icons)",
                "",
                "  ┌──────────────────┐",
                "  │   Get Started    │",
                "  └──────────────────┘",
            ],
            "Auth (or Onboarding if already signed-in incomplete)",
        ),
    )

    add_heading(doc, "2.3 Auth — Login / Sign Up", 2)
    add_mono(
        doc,
        phone(
            "AUTH · SIGN IN",
            [
                "  [← Back]",
                "  Pro Youth and Families",
                "  Sign In / Create Account",
                "  [ Sign In | Sign Up ]",
                "  Email: _______________",
                "  Password: ____________",
                "  [ Sign In / Create ]",
                "  -------- or --------",
                "  [ Continue with Google ]",
            ],
            "Onboarding (new) OR Main (returning + onboarded)",
        ),
    )
    add_heading(doc, "2.3b Auth — Welcome Back", 3)
    add_mono(
        doc,
        phone(
            "AUTH · WELCOME BACK",
            [
                "  Welcome back, {Name}!",
                "  {email}",
                "  [ Continue to CIVICAI ]",
                "  Use a different account",
            ],
            "Main",
        ),
    )

    add_heading(doc, "2.4 Onboarding (2 steps inside one screen)", 2)
    add_para(doc, "Inner steps: Step 0 Name → Step 1 Grade. Progress dots show position.")
    add_flow(
        doc,
        [
            "ONBOARDING",
            "   │",
            "   ├─ Step 0: What's your name?  → [Next]",
            "   │",
            "   └─ Step 1: What grade? (9th–12th) → [Back] [Let's Go!]",
            "            │",
            "            └─► MAIN HOME (/)",
        ],
    )
    add_mono(
        doc,
        phone(
            "ONBOARDING · STEP 1/2",
            [
                "  First-time setup",
                "  ● ○   Question 1 of 2",
                "  What's your name?",
                "  ____________________",
                "  [        Next        ]",
            ],
            "Step 2 Grade",
        ),
    )
    add_mono(
        doc,
        phone(
            "ONBOARDING · STEP 2/2",
            [
                "  First-time setup",
                "  ○ ●   Question 2 of 2",
                "  What grade are you in?",
                "  [9th] [10th]",
                "  [11th] [12th]",
                "  [Back]  [ Let's Go! ]",
            ],
            "Main Home",
        ),
    )

    add_heading(doc, "2.5 Location Setup Dialog (overlay on Main)", 2)
    add_mono(
        doc,
        phone(
            "OVERLAY · SET LOCATION",
            [
                "  📍 Set Your Location",
                "  ZIP: _____",
                "  (privacy note)",
                "  [ Save My Location ]",
                "  Maybe later",
            ],
            "stays on current main screen",
        ),
    )
    add_bullets(
        doc,
        [
            "Auto-opens if no ZIP saved",
            "Also opened from: Events, Funding, Connections, Voting election panel, Settings (inline ZIP)",
        ],
    )
    add_para(doc, "Route alias: /auth reuses AuthScreen / OnboardingScreen without Welcome.", italic=True)
    doc.add_page_break()


def shell_nav(doc):
    add_heading(doc, "3. Main App Shell & Bottom Navigation", 1)
    add_mono(
        doc,
        phone(
            "MAIN SHELL",
            [
                "  [ clock · signal dots ]  ← status bar",
                "  ┌────────────────────┐",
                "  │                    │",
                "  │   ACTIVE PAGE      │",
                "  │   CONTENT HERE     │",
                "  │                    │",
                "  └────────────────────┘",
                "  Home News Evt Off Vote",
                "  Games  Profile         ← bottom nav",
            ],
        ),
    )
    add_heading(doc, "Bottom Nav Map", 2)
    add_flow(
        doc,
        [
            "Home (/) ─── News (/news) ─── Events (/events) ─── Officials (/officials)",
            "   │                                                      │",
            "   │                                                      ▼",
            "   │                                              Voting (/voter-tools)",
            "   │                                                      │",
            "   └──────── Games (/games) ◄─────────────────────────────┘",
            "              Profile (/settings)",
            "",
            "HIDDEN when: /auth · /ai* · /resource/*",
        ],
    )
    doc.add_page_break()


def home_section(doc):
    add_heading(doc, "4. Home — Full Nested Map", 1)
    add_para(doc, "Route: / · Entry after onboarding. Contains the densest nesting.")
    add_flow(
        doc,
        [
            "HOME",
            " ├─ Header (stars / curriculum % / ⚙ Settings)",
            " ├─ Today's Lesson → Curriculum",
            " ├─ Civic Academy grid",
            " │    ├ Curriculum    ├ Journal      ├ QR Codes",
            " │    ├ Funding       ├ Connections  ├ Glossary",
            " ├─ Quick Actions → Games · Events",
            " ├─ AI Tools (7 cards)",
            " ├─ Badges strip",
            " └─ Learning Path (Civic Quest) → Games",
        ],
    )
    add_mono(
        doc,
        phone(
            "HOME",
            [
                " Welcome back, Name · Grade",
                " ★ 12/300   ⚙ Settings",
                " Curriculum Progress ████░ 24%",
                "────────────────────────────",
                " TODAY'S LESSON",
                " Civic Academy",
                " [ Start Learning! ]",
                "────────────────────────────",
                " CIVIC ACADEMY",
                " [Curriculum] [Journal]",
                " [QR Codes ] [Funding ]",
                " [Connect  ] [Glossary]",
                "────────────────────────────",
                " QUICK ACTIONS",
                " Voting Game · Quest · Events",
                "────────────────────────────",
                " AI TOOLS (scroll)",
                " Assistant · Summarizer · …",
                "────────────────────────────",
                " BADGES · LEARNING PATH",
                " [Continue Civic Quest]",
            ],
            "see nested destinations below",
        ),
    )

    add_heading(doc, "4.1 Header (inside Home)", 2)
    add_bullets(
        doc,
        [
            "Greeting + name + grade",
            "Star chip N/300 (Civic Quest best stars)",
            "Settings gear → /settings",
            "Curriculum progress bar + % + status line",
        ],
    )

    add_heading(doc, "4.2 Destination Map from Home", 2)
    add_flow(
        doc,
        [
            "Start Learning! / Curriculum tile  → /curriculum",
            "Journal tile                       → /journal",
            "QR Codes tile                      → /qr",
            "Funding tile                       → /funding",
            "Connections tile                   → /connections",
            "Glossary tile                      → /glossary",
            "Quick Actions (games tiles)         → /games",
            "Community quick action             → /events",
            "AI Assistant                       → /ai",
            "AI Summarizer                      → /ai-summarizer",
            "Personalized Quizzes               → /ai-quiz",
            "Scenario Generator                 → /ai-scenario",
            "Voice Assistant                    → /ai-voice",
            "Create Your Own Policy             → /ai-policy",
            "Explain It Simply                  → /ai-simplify",
            "Play / Continue Learning Path      → /games",
            "Settings gear                      → /settings",
        ],
    )
    doc.add_page_break()


def bottom_tabs(doc):
    add_heading(doc, "5. Bottom-Nav Tabs", 1)

    add_heading(doc, "5.1 News — /news", 2)
    add_mono(
        doc,
        phone(
            "NEWS",
            [
                " Civic News",
                " [All] [Cat…] filters",
                " FEATURED ARTICLE",
                " title · summary",
                " [ Read More → ] (external)",
                " LATEST ARTICLES",
                " • article … [Read More]",
                " • article … [Read More]",
            ],
            "external URLs; stay on News via filters",
        ),
    )

    add_heading(doc, "5.2 Events — /events", 2)
    add_flow(
        doc,
        [
            "EVENTS",
            " ├─ Header + Set ZIP (→ Location dialog)",
            " ├─ Live badge / loading (Legistar within 100 mi)",
            " ├─ Stats: Upcoming | This Week | Virtual",
            " ├─ Category chips",
            " ├─ Featured Event card → external agenda",
            " └─ Meeting list cards → View Agenda (external)",
        ],
    )
    add_mono(
        doc,
        phone(
            "EVENTS",
            [
                " Civic Events",
                " Live meetings within 100 mi",
                " [📍 Set ZIP]",
                " ● Live · auto-refresh",
                " Upcoming | This Week | Virtual",
                " [All] [Community] …",
                " ★ FEATURED (Live)",
                " date · time · location",
                " [ View Agenda ]",
                " Public Meetings Near You",
                " • meeting card…",
            ],
        ),
    )

    add_heading(doc, "5.3 Officials — /officials", 2)
    add_flow(
        doc,
        [
            "OFFICIALS",
            " ├─ Tab: Members",
            " │    ├ ZIP lookup",
            " │    ├ By State",
            " │    ├ All Congress",
            " │    ├ Search Name",
            " │    └ Committees",
            " │         └ tap official → Congress Detail Panel (inner)",
            " └─ Tab: Congress Data → CongressResourcePanel",
        ],
    )
    add_mono(
        doc,
        phone(
            "OFFICIALS",
            [
                " Officials & Congress",
                " [ Members | Congress Data ]",
                " [ZIP|State|All|Search|Cmte]",
                " ZIP: _____ [Search]",
                " ┌ Official Card ┐",
                " │ Name · Office  │",
                " │ Call Email Web │",
                " └────────────────┘",
                " (pagination)",
            ],
            "Congress Detail Panel (inner overlay/panel)",
        ),
    )

    add_heading(doc, "5.4 Voting — /voter-tools", 2)
    add_flow(
        doc,
        [
            "VOTING",
            " ├─ CivicElectionPanel (LIVE Google Civic)",
            " │    ├ Set ZIP",
            " │    ├ Election chips",
            " │    ├ Election card + Live badge",
            " │    ├ Election officials links (Register / Polling / …)",
            " │    ├ On the ballot (contests)",
            " │    └ Where to vote (Polling / Early / Drop-off)",
            " ├─ Why Voting Matters (4 cards)",
            " ├─ Voting Facts",
            " ├─ How Voting Works (steps 1–3)",
            " └─ Practice Democracy tip",
        ],
    )
    add_mono(
        doc,
        phone(
            "VOTING",
            [
                " Voter Tools",
                " ┌ CivicElectionPanel ─┐",
                " │ [Set ZIP] elections │",
                " │ ● Live              │",
                " │ Ballot / Polling…   │",
                " └─────────────────────┘",
                " Why Voting Matters",
                " How Voting Works 1-2-3",
            ],
        ),
    )

    add_heading(doc, "5.5 Games — Civic Quest /games", 2)
    add_flow(
        doc,
        [
            "GAMES (two modes on one route)",
            " ├─ MAP MODE",
            " │    ├ stars / levels unlocked",
            " │    ├ MegaLevelMap (zones + path bubbles)",
            " │    ├ Continue Level N",
            " │    └ progress bar",
            " └─ PLAY MODE (inner)",
            "      ├ LevelEngine: 3 questions",
            "      ├ star results",
            "      ├ badge toast every 10 levels",
            "      └ back → MAP MODE",
        ],
    )
    add_mono(
        doc,
        phone(
            "GAMES · MAP",
            [
                " Civic Quest",
                " ★ stars · levels unlocked",
                " ADVENTURE MAP",
                "  (zones / path bubbles)",
                " [ Continue Level 12 ]",
                " Progress ████░░░░",
            ],
            "Play mode (LevelEngine)",
        ),
    )
    add_mono(
        doc,
        phone(
            "GAMES · PLAY",
            [
                " Level 12 · Q 2 of 3",
                " Question text…",
                " ( ) A",
                " ( ) B",
                " ( ) C",
                " ( ) D",
                " [ Submit ]",
                " → stars screen → Map",
            ],
        ),
    )

    add_heading(doc, "5.6 Profile — /settings", 2)
    add_mono(
        doc,
        phone(
            "PROFILE / SETTINGS",
            [
                " Profile card",
                " stars · curriculum % · badges",
                " Account: Sign In / Sign Out",
                " Location ZIP",
                " Name / Grade",
                " Dark Mode toggle",
                " Parental / Notifications",
                " About",
                " Activity Log panel",
                " Help rows",
                " [ Reset progress ]",
            ],
            "Sign In → /auth",
        ),
    )
    doc.add_page_break()


def ai_tools(doc):
    add_heading(doc, "6. AI Tools (All 7 Screens)", 1)
    add_para(
        doc,
        "Reached from Home AI cards. Bottom nav HIDDEN. Most share AIToolPage: sticky Back → Home, title, description, textarea, Generate, result panel.",
    )
    add_flow(
        doc,
        [
            "Home AI Tools",
            " ├─ /ai · /ai-chat ……… AI Assistant (chat)",
            " ├─ /ai-summarizer …… AI Summarizer",
            " ├─ /ai-quiz …………… Personalized Quizzes",
            " ├─ /ai-scenario ……… Scenario Generator",
            " ├─ /ai-voice ………… Voice Assistant (custom)",
            " ├─ /ai-policy ………… Create Your Own Policy",
            " └─ /ai-simplify ……… Explain It Simply",
            " All: [← Back] returns to Home (/)",
        ],
    )

    tools = [
        (
            "AI ASSISTANT",
            "/ai",
            [
                " [←] AI Assistant",
                " chat bubbles…",
                " sample Q chips ×4",
                " ___________ [Send]",
            ],
        ),
        (
            "AI SUMMARIZER",
            "/ai-summarizer",
            [
                " [←] AI Summarizer",
                " Grade: [K-2…HS ▼]",
                " Paste text…",
                " [ Generate ]",
                " ░ result summary ░",
            ],
        ),
        (
            "PERSONALIZED QUIZ",
            "/ai-quiz",
            [
                " [←] Personalized Quizzes",
                " Grade · Topic",
                " [ Generate ]",
                " 3 MC questions out",
            ],
        ),
        (
            "SCENARIO",
            "/ai-scenario",
            [
                " [←] Scenario Generator",
                " prompt textarea",
                " [ Generate ]",
                " scenario result",
            ],
        ),
        (
            "VOICE",
            "/ai-voice",
            [
                " [←] Voice Assistant",
                " textarea · 🎤 mic",
                " [Speak/Stop] [Ask]",
                " spoken + text answer",
            ],
        ),
        (
            "POLICY",
            "/ai-policy",
            [
                " [←] Create Your Policy",
                " problem (ZIP-aware)",
                " [ Generate ]",
                " Need / Goal / Plan",
            ],
        ),
        (
            "SIMPLIFY",
            "/ai-simplify",
            [
                " [←] Explain It Simply",
                " Reading Level ▼",
                " complex text…",
                " [ Generate ]",
                " simplified result",
            ],
        ),
    ]
    for title, route, lines in tools:
        add_heading(doc, f"{title} — {route}", 2)
        add_mono(doc, phone(title, lines, "Back → Home"))
    doc.add_page_break()


def academy_tools(doc):
    add_heading(doc, "7. Civic Academy Tools", 1)

    add_heading(doc, "7.1 Curriculum List — /curriculum", 2)
    add_mono(
        doc,
        phone(
            "CURRICULUM LIST",
            [
                " Civic Academy",
                " progress X/Y (Z%)",
                " Search…",
                " [All] [Career] [Civics]…",
                " ┌ Module card ────────┐",
                " │ icon Title          │",
                " │ desc · category     │",
                " │ lessons done ›      │",
                " └─────────────────────┘",
                " (×17 modules)",
            ],
            "/curriculum/:moduleId",
        ),
    )

    add_heading(doc, "7.2 Curriculum Module (inner screen) — /curriculum/:moduleId", 2)
    add_flow(
        doc,
        [
            "MODULE SCREEN",
            " ├─ sticky Back → Curriculum list",
            " ├─ module title · Lesson N of M",
            " ├─ horizontal lesson chips (tap any; green = complete)",
            " ├─ optional special guide banner (Gov / Research / Time / Resume)",
            " ├─ lesson title · objective",
            " └─ CurriculumActivity (inner activity UI)",
            "      completing → auto-advance next lesson chip",
        ],
    )
    add_mono(
        doc,
        phone(
            "MODULE · LESSON",
            [
                " [←] Types of Government",
                " Lesson 1 of 2",
                " [L1●] [L2○] chips",
                " Government Action Quiz",
                " objective…",
                " ┌ ACTIVITY ───────────┐",
                " │ quiz / ranking / …  │",
                " │ [Check] [Continue]  │",
                " └─────────────────────┘",
            ],
            "next lesson OR back to list",
        ),
    )

    add_heading(doc, "7.3 Activity Types (inside every lesson)", 2)
    add_bullets(
        doc,
        [
            "quiz — multiple choice · Check Answers",
            "ranking — drag/order items · Save Ranking",
            "matching — pair simple ↔ formal · Check",
            "open-ended — text response · Save",
            "reflection — prompts · Save Reflection",
            "builder — labeled fields · Save Builder",
            "schedule — schedule builder · Save Schedule",
            "info — read content · Save & Continue",
            "Optional helpers: ExplainSimply · ThinkDeeper panels",
        ],
    )

    add_heading(doc, "7.4 Journal — /journal", 2)
    add_mono(
        doc,
        phone(
            "JOURNAL",
            [
                " Journal",
                " New Entry",
                " Prompt ▼ · Mood",
                " textarea…",
                " [Save] [AI Feedback]",
                " ThinkDeeper",
                " Past entries · delete",
            ],
        ),
    )

    add_heading(doc, "7.5 QR Generator — /qr", 2)
    add_flow(
        doc,
        [
            "QR",
            " ├─ prompt + example chips",
            " ├─ Generate → QR image",
            " ├─ Download / Copy / Refresh",
            " ├─ preview + ResourceLinks",
            " ├─ ThinkDeeper",
            " └─ swipeable history cards",
            "      QR encodes /resource/:slug (public)",
        ],
    )
    add_mono(
        doc,
        phone(
            "QR CODES",
            [
                " Create shareable codes",
                " prompt… [examples]",
                " [ Generate ]",
                " ┌ ██ QR ██ ┐",
                " │          │",
                " └──────────┘",
                " Download · Copy",
                " Resource links…",
                " history (swipe)",
            ],
            "scan opens /resource/:slug",
        ),
    )

    add_heading(doc, "7.6 Funding — /funding", 2)
    add_mono(
        doc,
        phone(
            "FUNDING",
            [
                " Funding Finder",
                " [Set ZIP] search…",
                " Grants.gov live",
                " category chips",
                " grant cards",
                " [Apply →] external",
                " ThinkDeeper",
            ],
        ),
    )

    add_heading(doc, "7.7 Connections — /connections", 2)
    add_mono(
        doc,
        phone(
            "CONNECTIONS",
            [
                " Youth Connections",
                " [Set ZIP] search…",
                " category chips",
                " Find Housing → Maps",
                " org cards",
                " maps / site / contact",
            ],
        ),
    )

    add_heading(doc, "7.8 Glossary — /glossary", 2)
    add_mono(
        doc,
        phone(
            "GLOSSARY",
            [
                " Glossary",
                " Search…",
                " category chips",
                " term cards",
                " ExplainSimply per term",
            ],
        ),
    )
    doc.add_page_break()


def curriculum_detail(doc, modules):
    add_heading(doc, "8. Curriculum Modules & Every Lesson", 1)
    add_para(
        doc,
        "Use this section like a binder index: open Curriculum list → tap module → pick lesson chip → complete activity. "
        "Every module uses the same Module wireframe; only titles and activity types change.",
    )
    add_flow(
        doc,
        [
            "Curriculum List",
            "   │",
            "   ├─ Module 1 Resume …",
            "   ├─ Module 2 Time …",
            "   ├─ … (17 modules)",
            "   └─ Module 17 Conflict …",
            "         │",
            "         └─ Lesson chips → Activity → Save → next lesson",
        ],
    )

    for i, m in enumerate(modules, 1):
        add_heading(doc, f"8.{i} {m['title']}", 2)
        add_para(doc, f"ID: {m['id']} · Category: {m['category']} · Lessons: {m['count']} · Route: /curriculum/{m['id']}")
        lines = [
            f" Module: {m['title'][:28]}",
            f" Category: {m['category']}",
            " Lesson chips:",
        ]
        for idx, les in enumerate(m["lessons"], 1):
            lines.append(f"  [{idx}] {les['title'][:28]}")
        lines.append(" Activity area…")
        add_mono(doc, phone(f"MODULE {i}", lines, "lesson activity below"))

        for j, les in enumerate(m["lessons"], 1):
            add_heading(doc, f"Lesson {j}: {les['title']}", 3)
            add_bullets(
                doc,
                [
                    f"Lesson ID: {les['id']}",
                    f"Activity type: {les['type']}",
                    f"Path: Curriculum → {m['title']} → {les['title']}",
                ],
            )
            act_lines = {
                "quiz": [" MC questions", " [Check Answers]"],
                "ranking": [" Rankable items", " [Save Ranking]"],
                "matching": [" Pair columns", " [Check Matches]"],
                "open-ended": [" Text answer box", " [Save Response]"],
                "reflection": [" Reflection prompts", " [Save Reflection]"],
                "builder": [" Labeled fields", " [Save Builder]"],
                "schedule": [" Schedule builder", " [Save Schedule]"],
                "info": [" Read content", " [Save & Continue]"],
            }.get(les["type"], [" Activity UI", " [Save]"])
            add_mono(
                doc,
                phone(
                    f"L{j} · {les['type'].upper()}",
                    [f" {les['title'][:34]}", ""] + act_lines + [" optional: Explain / ThinkDeeper"],
                    "next lesson chip or stay",
                ),
            )

        # special notes
        if m["id"] == "government-levels":
            add_para(doc, "Special inner guide: GovLessonGuide (objectives, table debate protocol).", italic=True)
        if m["id"] == "community-research":
            add_para(doc, "Special inner guide: ResearchLessonGuide (Rancho Cordova ranking criteria).", italic=True)
        if m["id"] == "time-management":
            add_para(doc, "Special inner guide: TimeLessonGuide (schedule/vlog challenge).", italic=True)
        if m["id"] == "resume-writing":
            add_para(doc, "Special: module banner for resume objectives.", italic=True)

    doc.add_page_break()


def public_and_error(doc):
    add_heading(doc, "9. Public Resource Page & Error Screen", 1)
    add_heading(doc, "9.1 Public Resource — /resource/:slug", 2)
    add_para(doc, "No login. Opened when someone scans a CIVICAI QR code.")
    add_mono(
        doc,
        phone(
            "PUBLIC RESOURCE",
            [
                " Title",
                " Description",
                " Content body…",
                " ResourceLinks",
                " ExplainSimply · ThinkDeeper",
                " [ Explore CIVICAI ] → /",
            ],
            "Home (optional)",
        ),
    )
    add_heading(doc, "9.2 Not Found", 2)
    add_mono(
        doc,
        phone(
            "404",
            [
                " 404",
                " Page not found",
                " (router miss message)",
            ],
        ),
    )
    doc.add_page_break()


def global_chrome(doc):
    add_heading(doc, "10. Global Overlays, Header, Theme, Location", 1)
    add_flow(
        doc,
        [
            "ALWAYS (main app):",
            "  · Fake phone status bar",
            "  · Bottom Navigation (except AI/auth/resource)",
            "  · LocationSetupDialog (when triggered)",
            "  · Toasts",
            "",
            "HEADER: Home only",
            "THEME: Settings → Dark Mode → html.dark",
            "LOCATION context used by: Events, Funding, Connections, Voting, Policy AI copy",
        ],
    )
    add_heading(doc, "10.1 Shared nested helpers (inside many screens)", 2)
    add_bullets(
        doc,
        [
            "ExplainSimply — simplify a passage (Glossary, Resource, lessons)",
            "ThinkDeeper — deeper AI follow-up (Journal, QR, Funding, lessons)",
            "ResourceLinks — curated + AI links blocks",
            "ActivityLogPanel — Settings debug/activity list",
            "CongressDetailPanel / CongressResourcePanel — Officials nesting",
            "CivicElectionPanel — Voting nesting",
            "MegaLevelMap / LevelEngine — Games nesting",
            "CurriculumActivity — Curriculum lesson nesting",
        ],
    )
    doc.add_page_break()


def cross_ref(doc, modules):
    add_heading(doc, "11. Complete Navigation Cross-Reference", 1)
    add_heading(doc, "11.1 Route Catalog", 2)
    routes = [
        ("(phase) Loading", "—", "Welcome"),
        ("(phase) Welcome", "—", "Auth / Onboarding"),
        ("(phase) Auth", "—", "Onboarding / Main"),
        ("(phase) Onboarding", "—", "Main Home"),
        ("Home", "/", "Academy, AI, Games, Settings…"),
        ("News", "/news", "external articles"),
        ("Events", "/events", "Legistar agendas (external)"),
        ("Officials", "/officials", "Congress detail inner"),
        ("Voting", "/voter-tools", "CivicElectionPanel links"),
        ("Games", "/games · /mega-quiz", "Map ↔ Play"),
        ("Profile", "/settings", "/auth"),
        ("Curriculum", "/curriculum", "module pages"),
        ("Curriculum Module", "/curriculum/:moduleId", "lessons / back list"),
        ("Journal", "/journal", "—"),
        ("QR", "/qr", "/resource/:slug via scan"),
        ("Funding", "/funding", "external grants"),
        ("Connections", "/connections", "maps / sites"),
        ("Glossary", "/glossary", "ExplainSimply"),
        ("Auth page", "/auth", "/"),
        ("AI Assistant", "/ai · /ai-chat", "Home"),
        ("AI Summarizer", "/ai-summarizer", "Home"),
        ("AI Quiz", "/ai-quiz", "Home"),
        ("AI Scenario", "/ai-scenario", "Home"),
        ("AI Voice", "/ai-voice", "Home"),
        ("AI Policy", "/ai-policy", "Home"),
        ("AI Simplify", "/ai-simplify", "Home"),
        ("Public Resource", "/resource/:slug", "Home"),
        ("Not Found", "*", "—"),
    ]
    table = doc.add_table(rows=1, cols=3)
    table.style = "Table Grid"
    hdr = table.rows[0].cells
    hdr[0].text = "Screen"
    hdr[1].text = "Route"
    hdr[2].text = "Goes to / contains"
    for name, route, goes in routes:
        row = table.add_row().cells
        row[0].text = name
        row[1].text = route
        row[2].text = goes

    add_heading(doc, "11.2 Curriculum Index (all modules)", 2)
    t2 = doc.add_table(rows=1, cols=4)
    t2.style = "Table Grid"
    h = t2.rows[0].cells
    h[0].text = "#"
    h[1].text = "Module"
    h[2].text = "Category"
    h[3].text = "Lessons"
    for i, m in enumerate(modules, 1):
        row = t2.add_row().cells
        row[0].text = str(i)
        row[1].text = m["title"]
        row[2].text = m["category"]
        row[3].text = ", ".join(f"{l['title']} ({l['type']})" for l in m["lessons"])

    add_heading(doc, "11.3 Suggested Demo Path (for leadership walkthrough)", 2)
    add_flow(
        doc,
        [
            "1 Welcome → 2 Auth → 3 Onboarding → 4 Set ZIP",
            "5 Home overview (stars + academy + AI)",
            "6 Curriculum → Types of Government → Quiz lesson",
            "7 Events (live Legistar) → 8 Voting (live Civic)",
            "9 Officials lookup → 10 Games play one level",
            "11 QR generate → scan Resource page",
            "12 One AI tool → 13 Settings / badges",
        ],
    )

    add_para(
        doc,
        "End of document. This wireframe map matches the CIVICAI React client routes and nested components "
        "as of the current codebase (mobile shell).",
        italic=True,
        size=10,
    )


def main():
    modules = parse_curriculum()
    doc = Document()
    section = doc.sections[0]
    section.top_margin = Inches(0.7)
    section.bottom_margin = Inches(0.7)
    section.left_margin = Inches(0.75)
    section.right_margin = Inches(0.75)

    cover(doc)
    table_of_contents(doc)
    master_flow(doc)
    auth_section(doc)
    shell_nav(doc)
    home_section(doc)
    bottom_tabs(doc)
    ai_tools(doc)
    academy_tools(doc)
    curriculum_detail(doc, modules)
    public_and_error(doc)
    global_chrome(doc)
    cross_ref(doc, modules)

    OUT.parent.mkdir(parents=True, exist_ok=True)
    doc.save(OUT)
    print(f"Wrote {OUT}")


if __name__ == "__main__":
    main()
