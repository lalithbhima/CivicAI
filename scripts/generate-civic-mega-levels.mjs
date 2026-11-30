/**
 * Generates civicMegaLevels.json — 100 levels × 3 questions = 300 civic MCQs
 * Run: node scripts/generate-civic-mega-levels.mjs
 */
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, "..");

const existing = JSON.parse(
  fs.readFileSync(path.join(root, "client/src/data/civicMegaQuiz.json"), "utf8")
);

const ZONES = [
  { name: "Resume Ridge", emoji: "📄", from: "#f472b6", to: "#fb923c", start: 1, end: 10, module: "Resume Writing" },
  { name: "Time Trail", emoji: "⏰", from: "#38bdf8", to: "#818cf8", start: 11, end: 20, module: "Time Management" },
  { name: "Government Grove", emoji: "🏛️", from: "#34d399", to: "#2dd4bf", start: 21, end: 30, module: "Government" },
  { name: "Research River", emoji: "🔍", from: "#4ade80", to: "#22d3ee", start: 31, end: 40, module: "Community Research" },
  { name: "Capitol Cliffs", emoji: "📜", from: "#a78bfa", to: "#6366f1", start: 41, end: 50, module: "Legislative Literacy" },
  { name: "Civic Commons", emoji: "🗳️", from: "#fbbf24", to: "#f97316", start: 51, end: 60, module: "Civic Engagement" },
  { name: "School Summit", emoji: "🎓", from: "#60a5fa", to: "#3b82f6", start: 61, end: 70, module: "Education & LCAP" },
  { name: "Funding Falls", emoji: "💰", from: "#fcd34d", to: "#eab308", start: 71, end: 80, module: "Funding & Grants" },
  { name: "Wellness Way", emoji: "💚", from: "#6ee7b7", to: "#14b8a6", start: 81, end: 90, module: "Wellness & Outreach" },
  { name: "Democracy Peak", emoji: "🏆", from: "#c084fc", to: "#e879f9", start: 91, end: 100, module: "Civic Mastery" },
];

const LEVEL_EMOJIS = ["📄", "⏰", "🏛️", "🔍", "📜", "🗳️", "🎓", "💰", "💚", "🏆", "🌟", "🎯", "📋", "🤝", "⚖️", "🌉", "🏫", "📣", "🧠", "✨"];
const PATH_X = [50, 78, 22, 28, 72, 68, 32, 24, 58, 44, 62, 36];

/** Reproducible shuffle — same seed = same quiz file every build */
let _seed = 20260712;
function seededRandom() {
  _seed = (_seed * 1103515245 + 12345) & 0x7fffffff;
  return _seed / 0x7fffffff;
}

function shuffleInPlace(arr, rng = seededRandom) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/** Exactly count/4 (±1) correct answers per option slot A–D */
function buildBalancedTargetIndices(count, optionCount = 4) {
  const targets = [];
  const base = Math.floor(count / optionCount);
  const extra = count % optionCount;
  for (let slot = 0; slot < optionCount; slot++) {
    const n = base + (slot < extra ? 1 : 0);
    for (let j = 0; j < n; j++) targets.push(slot);
  }
  return shuffleInPlace(targets);
}

function shuffleOptionsWithCorrectAt(options, correctIndex, targetIndex, rng = seededRandom) {
  const correct = options[correctIndex];
  const distractors = options.filter((_, i) => i !== correctIndex);
  shuffleInPlace(distractors, rng);
  const wrongSlots = options.map((_, i) => i).filter((i) => i !== targetIndex);
  shuffleInPlace(wrongSlots, rng);
  const newOptions = new Array(options.length);
  newOptions[targetIndex] = correct;
  wrongSlots.forEach((slot, i) => {
    newOptions[slot] = distractors[i];
  });
  return { options: newOptions, correctAnswer: correct };
}

/** @type {{ module: string; topic: string; question: string; options: string[]; correctIndex: number; explanation: string }[]} */
const EXTENDED_BANK = [
  // Resume (extra)
  { module: "Resume Writing", topic: "Keywords", question: "Why should you mirror keywords from a job posting in your resume?", options: ["ATS and recruiters scan for role-specific terms", "Keywords replace all experience", "Postings never list requirements", "Keywords are only for cover letters"], correctIndex: 0, explanation: "Matching posting language helps pass ATS filters and show fit." },
  { module: "Resume Writing", topic: "Action verbs", question: "Which bullet style is strongest for a youth internship resume?", options: ["Led, coordinated, researched + measurable outcome", "I think I am a hard worker", "Responsible for stuff", "See attached"], correctIndex: 0, explanation: "Action verbs plus outcomes show impact clearly." },
  { module: "Resume Writing", topic: "Format", question: "What is a common mistake when students use one resume for every application?", options: ["It ignores role-specific keywords and priorities", "Employers prefer identical resumes", "ATS rewards generic resumes", "Formatting never matters"], correctIndex: 0, explanation: "Tailoring shows you read the posting and match the role." },
  { module: "Resume Writing", topic: "Pro Youth", question: "How does Pro Youth and Families experience strengthen a civic resume?", options: ["Shows leadership, community work, and program skills employers value", "It should be hidden", "Only paid jobs count", "Volunteering never belongs on resumes"], correctIndex: 0, explanation: "Youth program leadership is real professional experience." },
  { module: "Resume Writing", topic: "Screening", question: "When AI screens resumes, what still matters most after keywords?", options: ["Clear structure, honest claims, and readable formatting", "Bright colors only", "Long paragraphs without headings", "Removing all dates"], correctIndex: 0, explanation: "Human reviewers still need clarity and credibility." },
  // Time management
  { module: "Time Management", topic: "Planning", question: "What is the main benefit of planned vs. actual time tracking?", options: ["You learn how long tasks really take and adjust future plans", "Planned time is always wrong", "Actual time should be ignored", "Vlogs replace all planning"], correctIndex: 0, explanation: "Comparing plan vs. reality builds realistic scheduling habits." },
  { module: "Time Management", topic: "Vlog", question: "Why does the time module ask you to film a vlog?", options: ["Narrating your day builds self-awareness about time use", "Vlogs replace homework", "Only influencers need time logs", "Video is required for grades"], correctIndex: 0, explanation: "Speaking your plan aloud reinforces reflection." },
  { module: "Time Management", topic: "Burnout", question: "What is a healthy response when a schedule repeatedly fails?", options: ["Pivot: adjust blocks, ask for help, protect rest", "Add more tasks without sleep", "Quit all activities forever", "Ignore the pattern"], correctIndex: 0, explanation: "Pivoting is a core time-management skill." },
  { module: "Time Management", topic: "Incentive", question: "How can program incentives support time management goals?", options: ["They reward consistent planning and reflection habits", "They remove all deadlines", "Incentives replace personal goals", "Only adults need schedules"], correctIndex: 0, explanation: "Positive reinforcement helps build routines." },
  { module: "Time Management", topic: "SMART", question: "Which goal is SMART for a weekly schedule?", options: ["Block 45 minutes Mon–Wed for policy research before dinner", "Do everything perfectly", "Never plan", "Study sometimes"], correctIndex: 0, explanation: "SMART goals are specific, measurable, and time-bound." },
  // Government
  { module: "Government", topic: "Local", question: "Who typically approves zoning for new housing in your city?", options: ["Local city council / planning commission", "The President alone", "The UN", "Your school principal"], correctIndex: 0, explanation: "Zoning is a local land-use power." },
  { module: "Government", topic: "State", question: "Who issues driver's licenses in California?", options: ["State DMV", "County library", "Federal post office", "City mayor"], correctIndex: 0, explanation: "States operate motor vehicle departments." },
  { module: "Government", topic: "Federal", question: "Which level declares war under the U.S. Constitution?", options: ["Congress (federal legislative branch)", "City council", "School board", "County sheriff"], correctIndex: 0, explanation: "War powers belong to the federal legislature." },
  { module: "Government", topic: "Rancho", question: "If a Rancho Cordova park needs repairs, who is the first level to contact?", options: ["City of Rancho Cordova / local parks department", "Supreme Court", "European Union", "State lottery"], correctIndex: 0, explanation: "City parks are local government services." },
  { module: "Government", topic: "Contact", question: "A state education funding formula change affects your district. Who sets that formula?", options: ["State legislature and governor", "Neighborhood HOA", "One teacher", "Local fire chief"], correctIndex: 0, explanation: "State policy shapes district funding formulas." },
  // Research
  { module: "Community Research", topic: "Formal", question: "Which is the most formal source for city budget data?", options: ["Official city budget PDF on cityofranchocordova.org", "Anonymous forum post", "Random meme", "Unverified group chat rumor"], correctIndex: 0, explanation: "Official government documents are formal primary sources." },
  { module: "Community Research", topic: "Informal", question: "Why include informal sources like community interviews?", options: ["They capture lived experience formal data may miss", "They replace all statistics", "Informal means false", "Only formal sources exist"], correctIndex: 0, explanation: "Balanced research mixes formal and community voices." },
  { module: "Community Research", topic: "Ranking", question: "When ranking sources, what matters most for civic research?", options: ["Credibility, relevance, and who produced the information", "How viral it is on social media", "Longest article wins", "Only sources you agree with"], correctIndex: 0, explanation: "Source evaluation is core research literacy." },
  { module: "Community Research", topic: "Balance", question: "A strong research plan for a local issue should…", options: ["Combine official data with community testimony", "Use one blog post only", "Avoid all government sites", "Ignore opposing views"], correctIndex: 0, explanation: "Balance strengthens credibility and nuance." },
  { module: "Community Research", topic: "Rancho", question: "Researching youth programs in Rancho Cordova should start with…", options: ["City, county, and school district official pages plus youth voices", "Only national news", "Only social media trends", "No local sources"], correctIndex: 0, explanation: "Local civic research starts with local institutions." },
  // Legislative
  { module: "Legislative Literacy", topic: "Bill", question: "What happens after a committee reviews a bill?", options: ["It may go to the full chamber for debate and vote", "It automatically becomes law", "It is deleted always", "Only the governor writes it"], correctIndex: 0, explanation: "Committees filter bills before floor votes." },
  { module: "Legislative Literacy", topic: "Jargon", question: "What is a statute?", options: ["A written law enacted by a legislature", "A social media post", "A school schedule", "A resume section"], correctIndex: 0, explanation: "Statutes are formal laws on the books." },
  { module: "Legislative Literacy", topic: "Amendment", question: "An amendment to a bill is…", options: ["A proposed change to the bill's text", "A final veto", "A type of tax", "A park name"], correctIndex: 0, explanation: "Amendments modify legislation during the process." },
  { module: "Legislative Literacy", topic: "Stakeholder", question: "Who is a stakeholder in a youth policy proposal?", options: ["Anyone affected — students, families, schools, city leaders", "Only elected officials", "Only reporters", "Only out-of-state visitors"], correctIndex: 0, explanation: "Stakeholders are groups impacted by a policy." },
  { module: "Legislative Literacy", topic: "Advocacy", question: "Advocacy in civics means…", options: ["Supporting a cause through research, speech, and organized action", "Ignoring all laws", "Only posting anonymously", "Refusing to vote"], correctIndex: 0, explanation: "Advocacy is organized support for community change." },
  // Civic engagement
  { module: "Civic Engagement", topic: "Action", question: "Which is an example of civic action?", options: ["Speaking at a city council public comment session", "Destroying public property", "Spreading unverified rumors", "Refusing all community contact"], correctIndex: 0, explanation: "Public comment is a core civic participation tool." },
  { module: "Civic Engagement", topic: "Obligation", question: "Besides voting, what is a civic responsibility?", options: ["Staying informed and participating in community decisions", "Ignoring local news", "Breaking laws you dislike", "Only caring about national politics"], correctIndex: 0, explanation: "Democracy needs informed, active citizens." },
  { module: "Civic Engagement", topic: "Youth", question: "How can youth engage before they can vote?", options: ["Volunteer, advocate, attend meetings, join student government", "Wait until 18 with no involvement", "Only share memes", "Avoid all public spaces"], correctIndex: 0, explanation: "Youth voice matters before voting age." },
  { module: "Civic Engagement", topic: "Petition", question: "A petition to local leaders should…", options: ["State a clear ask backed by community support", "Use vague anger only", "Threaten officials", "Include false claims"], correctIndex: 0, explanation: "Effective petitions are specific and credible." },
  { module: "Civic Engagement", topic: "Meeting", question: "Why attend a local government meeting?", options: ["Decisions about parks, safety, and budgets happen there", "Meetings are only for entertainment", "Local government never listens", "Only adults may enter"], correctIndex: 0, explanation: "Local meetings are where community policy is shaped." },
  // Voting
  { module: "Civic Engagement", topic: "Voting", question: "Why do local elections often have lower turnout but high impact?", options: ["Local offices directly affect schools, roads, and safety near you", "Local votes do not count", "Only federal races matter", "Local ballots are fake"], correctIndex: 0, explanation: "City and school board races hit daily life." },
  { module: "Civic Engagement", topic: "Registration", question: "In California, eligible citizens register to vote through…", options: ["Secretary of State / registertovote.ca.gov and county elections offices", "Only by mail to another state", "Social media likes", "School cafeteria"], correctIndex: 0, explanation: "California offers online and mail registration." },
  { module: "Civic Engagement", topic: "Impact", question: "If you cannot vote yet, you can still…", options: ["Volunteer, educate peers, and advocate on issues", "Do nothing civic-related", "Only watch TV", "Ignore all elections"], correctIndex: 0, explanation: "Pre-voters shape civic culture and campaigns." },
  // Education & LCAP
  { module: "Education & LCAP", topic: "LCAP", question: "What does LCAP stand for?", options: ["Local Control and Accountability Plan", "Long County Academic Program", "Legal Civic Action Plan", "Local Classroom Activity Project"], correctIndex: 0, explanation: "LCAP is California's district planning and accountability document." },
  { module: "Education & LCAP", topic: "LCAP", question: "Who adopts an LCAP?", options: ["The local school district governing board", "One classroom teacher alone", "The federal court", "Private companies"], correctIndex: 0, explanation: "School boards approve LCAPs after community input." },
  { module: "Education & LCAP", topic: "LCAP", question: "LCAP funding priorities must align with…", options: ["State priority areas like student achievement and engagement", "Random social media polls", "Only sports teams", "Out-of-state rules only"], correctIndex: 0, explanation: "California sets priority areas districts must address." },
  { module: "Education & LCAP", topic: "Governance", question: "Who represents your community on the school board?", options: ["Elected school board members from your area", "Appointed celebrities only", "Federal judges", "Store managers"], correctIndex: 0, explanation: "School boards are typically elected locally." },
  { module: "Education & LCAP", topic: "Input", question: "How can students influence an LCAP?", options: ["Join LCAP meetings, surveys, and student advisory groups", "LCAP is secret forever", "Only superintendents may speak", "Students never affected"], correctIndex: 0, explanation: "Districts must gather stakeholder input including youth." },
  { module: "Education & LCAP", topic: "Accountability", question: "The accountability part of LCAP means…", options: ["Districts report progress on goals and spending", "No one reviews district plans", "Grades are private forever", "Only teachers are accountable"], correctIndex: 0, explanation: "LCAP requires transparent goals and outcomes." },
  // Policy
  { module: "Legislative Literacy", topic: "Policy", question: "Policy differs from a program because policy…", options: ["Sets rules or goals; programs carry out specific services", "Is always shorter than a tweet", "Never affects youth", "Only exists at the federal level"], correctIndex: 0, explanation: "Policy guides decisions; programs implement them." },
  { module: "Policy Project", topic: "SMART", question: "A SMART policy project goal includes…", options: ["Specific, measurable, achievable, relevant, time-bound targets", "Vague hopes only", "No deadline ever", "Only one person's opinion"], correctIndex: 0, explanation: "SMART framing keeps projects actionable." },
  { module: "Policy Project", topic: "Need", question: "A needs assessment for a policy project should…", options: ["Use data and community voices to define the problem", "Assume the problem without evidence", "Copy unrelated cities blindly", "Ignore affected groups"], correctIndex: 0, explanation: "Needs assessments ground proposals in evidence." },
  { module: "Public Comment", topic: "Comment", question: "Effective public comment usually…", options: ["States your name, issue, and a clear request in limited time", "Insults officials personally", "Reads unrelated material", "Lasts unlimited hours"], correctIndex: 0, explanation: "Respectful, focused comments get heard." },
  { module: "Public Comment", topic: "Comment", question: "Why prepare written notes before public comment?", options: ["Time limits and nerves make structure essential", "Notes are banned", "Only improv is allowed", "Officials never listen"], correctIndex: 0, explanation: "Prepared remarks respect the process and your message." },
  // Funding
  { module: "Funding & Grants", topic: "Grants", question: "Grants.gov primarily helps you find…", options: ["Federal grant opportunities", "Local pizza coupons", "Movie tickets", "Sports scores"], correctIndex: 0, explanation: "Grants.gov is the federal grants portal." },
  { module: "Funding & Grants", topic: "Grants", question: "A strong grant application aligns your project with…", options: ["The funder's stated priorities and eligibility rules", "Random unrelated goals", "No budget information", "Only personal hobbies"], correctIndex: 0, explanation: "Funders award projects that match their mission." },
  { module: "Funding & Grants", topic: "Budget", question: "Why include a detailed budget in a funding proposal?", options: ["Funders need to see realistic costs and impact per dollar", "Budgets are optional fiction", "Only large cities need budgets", "Numbers scare all reviewers"], correctIndex: 0, explanation: "Budgets prove planning and accountability." },
  { module: "Funding & Grants", topic: "Youth", question: "Youth-led programs seeking funding should…", options: ["Partner with a qualified fiscal sponsor or organization when required", "Hide all adult support always", "Ignore eligibility requirements", "Submit blank forms"], correctIndex: 0, explanation: "Many grants require nonprofit status or fiscal sponsors." },
  { module: "Funding & Grants", topic: "Local", question: "Local government funding for youth may come through…", options: ["City budgets, county grants, and community benefit agreements", "Only lottery tickets sold at school", "Foreign aid only", "Private tips only"], correctIndex: 0, explanation: "Cities and counties fund youth services through public budgets." },
  // Outreach & interview
  { module: "Wellness & Outreach", topic: "Email", question: "Professional outreach email to an official should…", options: ["Be concise, respectful, and state a clear purpose", "Use all caps and slang only", "Send ten emails per hour", "Include unrelated attachments"], correctIndex: 0, explanation: "Clear, polite emails get better responses." },
  { module: "Wellness & Outreach", topic: "Interview", question: "When interviewing a community leader, you should…", options: ["Prepare questions, record with permission, and listen actively", "Argue throughout", "Never take notes", "Share their answers without credit"], correctIndex: 0, explanation: "Prepared interviews respect time and produce usable quotes." },
  { module: "Elevator Pitch", topic: "Pitch", question: "An elevator pitch for a civic project should include…", options: ["Problem, your idea, and a call to action in under a minute", "Your entire life story", "Only jokes", "No clear ask"], correctIndex: 0, explanation: "Short pitches hook listeners and invite next steps." },
  { module: "Conflict Resolution", topic: "Conflict", question: "In civic groups, healthy conflict resolution starts with…", options: ["Listening to understand all sides before proposing solutions", "Talking over others", "Public shaming", "Quitting immediately"], correctIndex: 0, explanation: "Listening builds trust needed for compromise." },
  { module: "Wellness", topic: "Wellness", question: "Why does the wellness module matter for civic leaders?", options: ["Sustainable advocacy requires rest, boundaries, and stress tools", "Wellness blocks all civic work", "Only athletes need wellness", "Burnout is a badge of honor"], correctIndex: 0, explanation: "Healthy advocates last longer and lead better." },
  // Civic seal & mastery
  { module: "Civic Mastery", topic: "Seal", question: "California Civic Seal pathways often require…", options: ["Demonstrated civic knowledge, skills, and real-world projects", "Only perfect test scores", "No community involvement", "Paying a private fee only"], correctIndex: 0, explanation: "The seal recognizes applied civic learning." },
  { module: "Civic Mastery", topic: "AI", question: "When using AI for civic research, you should…", options: ["Verify facts with primary sources and cite responsibly", "Trust AI without checking", "Submit AI text as official law", "Hide that you used tools"], correctIndex: 0, explanation: "AI assists research; humans verify civic facts." },
  { module: "Civic Mastery", topic: "QR", question: "CIVICAI QR codes help youth…", options: ["Share vetted resources with their program and community", "Replace all homework", "Avoid reading", "Skip citations"], correctIndex: 0, explanation: "QR tools spread curated civic resources." },
  { module: "Civic Mastery", topic: "Journal", question: "Civic journaling supports learning by…", options: ["Connecting personal experience to policy and community issues", "Replacing all research", "Avoiding reflection", "Only writing fiction"], correctIndex: 0, explanation: "Reflection deepens civic understanding." },
  { module: "Civic Mastery", topic: "Integration", question: "Connecting LCAP, local government, and funding shows…", options: ["How education, budgets, and policy affect youth daily life", "These topics never relate", "Only adults need this knowledge", "Schools have no budgets"], correctIndex: 0, explanation: "Integrated civic literacy sees systems working together." },
];

// Generate more questions to reach 300+ pool by cycling variations
const VARIATION_SUFFIXES = [
  " in a Pro Youth civic program?",
  " for Rancho Cordova youth?",
  " when preparing a policy project?",
  " as a high school civic leader?",
];

function expandBank(base, targetCount) {
  const out = [...base];
  let i = 0;
  while (out.length < targetCount) {
    const src = base[i % base.length];
    const suffix = VARIATION_SUFFIXES[out.length % VARIATION_SUFFIXES.length];
    if (!src.question.includes("Pro Youth") && !src.question.includes("Rancho")) {
      out.push({
        ...src,
        question: src.question.replace(/\?$/, suffix),
        topic: src.topic + " (applied)",
      });
    } else {
      out.push({ ...src, topic: src.topic + " " + (out.length + 1) });
    }
    i++;
  }
  return out.slice(0, targetCount);
}

function convertExisting(q, idx) {
  return {
    module: q.module,
    topic: q.topic,
    question: q.question,
    options: q.options,
    correctIndex: q.correctIndex,
    explanation: q.explanation,
    _id: q.id || `ex${idx}`,
  };
}

const pool = [
  ...existing.questions.map(convertExisting),
  ...expandBank(EXTENDED_BANK, 200),
];

// Ensure exactly 300
while (pool.length < 300) {
  pool.push({ ...pool[pool.length % existing.questions.length], _id: `fill${pool.length}` });
}
const questions300 = pool.slice(0, 300);
const targetCorrectIndices = buildBalancedTargetIndices(questions300.length, 4);

function toLevelQuestion(q, levelId, qIndex, globalQuestionIndex) {
  const sourceCorrectIndex =
    typeof q.correctIndex === "number" ? q.correctIndex : q.options.indexOf(q.correctAnswer);
  const targetIndex = targetCorrectIndices[globalQuestionIndex] ?? 0;
  const { options, correctAnswer } = shuffleOptionsWithCorrectAt(
    q.options,
    sourceCorrectIndex >= 0 ? sourceCorrectIndex : 0,
    targetIndex
  );
  return {
    id: `ml${levelId}-q${qIndex + 1}`,
    type: "multiple-choice",
    question: q.question,
    options,
    correctAnswer,
    explanation: q.explanation,
  };
}

function zoneForLevel(levelId) {
  return ZONES.find((z) => levelId >= z.start && levelId <= z.end) || ZONES[0];
}

function levelTitle(levelId, zone) {
  const within = levelId - zone.start;
  const titles = {
    "Resume Ridge": ["Format Focus", "ATS Keywords", "Action Verbs", "Tailoring", "Pro Youth Experience", "Screening Smarts", "Role Research", "Bullet Power", "Interview Prep", "Resume Champion"],
    "Time Trail": ["Plan Your Day", "Vlog Start", "Actual vs Planned", "Block Building", "Priority Pick", "Burnout Check", "Pivot Practice", "Program Incentive", "SMART Schedule", "Time Master"],
    "Government Grove": ["Local First", "State Powers", "Federal Scope", "Who Contacts Who", "Rancho Cordova", "City Council", "County Role", "Table Discussion", "Level Quiz", "Gov Guide"],
    "Research River": ["Source Hunt", "Formal Files", "Informal Voices", "Rank Credibility", "Balance Plan", "Rancho Data", "Strategy Check", "Community Quotes", "Research Ethics", "Research Pro"],
    "Capitol Cliffs": ["Read a Bill", "Jargon Match", "Statute Basics", "Amendment Alley", "Stakeholder Square", "Policy vs Program", "Public Comment Prep", "Legislative Path", "Advocacy 101", "Capitol Climb"],
    "Civic Commons": ["Civic Action", "Youth Voice", "Meeting Ready", "Petition Power", "Vote Matters", "Register Ready", "Local Impact", "Engage Early", "Community Duty", "Civic Star"],
    "School Summit": ["LCAP Intro", "LCAP Input", "Board Basics", "Funding Formula", "Accountability", "Student Voice", "Edu Governance", "Priority Areas", "District Dollars", "School Summit"],
    "Funding Falls": ["Grants.gov", "Eligibility", "Budget Build", "Funder Fit", "Youth Grants", "Local Budgets", "Write to Win", "Partnerships", "Report Back", "Funding Flow"],
    "Wellness Way": ["Wellness Wheel", "Stress Tools", "Outreach Email", "Leader Interview", "Elevator Pitch", "Conflict Calm", "Communication", "Boundaries", "Team Care", "Wellness Win"],
    "Democracy Peak": ["Civic Seal", "AI Verify", "QR Share", "Journal Link", "Systems Think", "Final Civic Mix", "Mastery Check", "Pro Youth Pride", "Community Champion", "Democracy Peak"],
  };
  const list = titles[zone.name] || titles["Democracy Peak"];
  return list[within] || `Level ${levelId}`;
}

const levels = [];
for (let id = 1; id <= 100; id++) {
  const zone = zoneForLevel(id);
  const qi = (id - 1) * 3;
  const levelQuestions = questions300
    .slice(qi, qi + 3)
    .map((q, i) => toLevelQuestion(q, id, i, qi + i));
  levels.push({
    id,
    title: levelTitle(id, zone),
    subtitle: zone.module,
    zone: zone.name,
    zoneEmoji: zone.emoji,
    emoji: LEVEL_EMOJIS[(id - 1) % LEVEL_EMOJIS.length],
    pathX: PATH_X[(id - 1) % PATH_X.length],
    points: 30 + Math.floor(id / 5) * 2,
    challenge: id >= 91,
    module: zone.module,
    questions: levelQuestions,
  });
}

const output = {
  version: 2,
  totalLevels: 100,
  questionsPerLevel: 3,
  totalQuestions: 300,
  zones: ZONES.map(({ name, emoji, from, to, start, end, module }) => ({
    name,
    emoji,
    from,
    to,
    start,
    end,
    module,
  })),
  levels,
};

const outPath = path.join(root, "client/src/data/civicMegaLevels.json");
fs.writeFileSync(outPath, JSON.stringify(output, null, 2));

const dist = [0, 0, 0, 0];
for (const level of levels) {
  for (const q of level.questions) {
    const idx = q.options.findIndex((o) => o === q.correctAnswer);
    if (idx >= 0) dist[idx]++;
  }
}
console.log(`Wrote ${levels.length} levels, ${levels.length * 3} questions → ${outPath}`);
console.log(`Correct-answer placement (A/B/C/D): ${dist.join(" / ")} (target ~75 each)`);
