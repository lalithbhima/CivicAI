export type LevelQuestionType = "multiple-choice" | "sequence" | "scenario";

export interface LevelQuestion {
  id: string;
  type: LevelQuestionType;
  question: string;
  correctAnswer: string;
  explanation: string;
  options?: string[];
  scenario?: string;
  sequence?: string[];
  correctSequence?: string[];
  image?: string;
  difficulty?: "medium" | "hard";
}

export interface MapLevel {
  id: number;
  title: string;
  subtitle: string;
  zone: string;
  zoneEmoji: string;
  emoji: string;
  pathX: number;
  points: number;
  challenge?: boolean;
  questions: LevelQuestion[];
}

export const LEVEL_ZONES = [
  { name: "Civic Town", emoji: "🏛️", from: "#7dd3fc", to: "#86efac", levels: [1, 2, 3] },
  { name: "Capitol Hills", emoji: "🏔️", from: "#c4b5fd", to: "#93c5fd", levels: [4, 5, 6] },
  { name: "Community Park", emoji: "🌳", from: "#6ee7b7", to: "#5eead4", levels: [7, 8, 9, 10] },
];

export const MAP_LEVELS: MapLevel[] = [
  {
    id: 1,
    title: "Welcome to Town",
    subtitle: "What is government?",
    zone: "Civic Town",
    zoneEmoji: "🏛️",
    emoji: "🏠",
    pathX: 50,
    points: 50,
    questions: [
      {
        id: "l1-q1",
        type: "multiple-choice",
        question: "What does a mayor do in a city?",
        options: ["Leads the city and helps make local decisions", "Teaches every school class", "Builds houses alone", "Only plans parades"],
        correctAnswer: "Leads the city and helps make local decisions",
        explanation: "Mayors help lead cities like Sacramento and Folsom!",
        image: "🏛️",
      },
      {
        id: "l1-q2",
        type: "multiple-choice",
        question: "Who makes rules for a whole country?",
        options: ["The federal government", "One classroom teacher", "A single police officer", "The school cafeteria"],
        correctAnswer: "The federal government",
        explanation: "The federal government makes laws for the entire United States.",
        image: "🇺🇸",
      },
      {
        id: "l1-q3",
        type: "multiple-choice",
        question: "Why do communities need government?",
        options: ["To help keep people safe and solve shared problems", "To cancel all holidays", "So nobody has to work together", "To remove all parks"],
        correctAnswer: "To help keep people safe and solve shared problems",
        explanation: "Government helps communities run schools, roads, parks, and safety services.",
        image: "🤝",
      },
    ],
  },
  {
    id: 2,
    title: "Voting Lane",
    subtitle: "How elections work",
    zone: "Civic Town",
    zoneEmoji: "🏛️",
    emoji: "🗳️",
    pathX: 78,
    points: 60,
    questions: [
      {
        id: "l2-q1",
        type: "multiple-choice",
        question: "How do adults choose leaders in a democracy?",
        options: ["They vote", "They flip a coin", "The loudest person wins", "Leaders are picked by lottery only"],
        correctAnswer: "They vote",
        explanation: "Voting is how citizens choose leaders in a democracy!",
        image: "🗳️",
      },
      {
        id: "l2-q2",
        type: "multiple-choice",
        question: "Why is voting done in secret?",
        options: ["So no one can pressure you to vote a certain way", "Because voting is a magic trick", "So results stay hidden forever", "Because ballots are decorations"],
        correctAnswer: "So no one can pressure you to vote a certain way",
        explanation: "A secret ballot protects your freedom to choose.",
        image: "🤐",
      },
      {
        id: "l2-q3",
        type: "multiple-choice",
        question: "When you turn 18 in California, you can…",
        options: ["Register to vote in elections", "Automatically become mayor", "Skip all laws", "Vote in elementary school elections only"],
        correctAnswer: "Register to vote in elections",
        explanation: "At 18, citizens can register to vote at registertovote.ca.gov.",
        image: "📋",
      },
    ],
  },
  {
    id: 3,
    title: "Helper Street",
    subtitle: "Community helpers",
    zone: "Civic Town",
    zoneEmoji: "🏛️",
    emoji: "👮",
    pathX: 22,
    points: 60,
    questions: [
      {
        id: "l3-q1",
        type: "multiple-choice",
        question: "Who helps keep neighborhoods safe?",
        options: ["Police officers and firefighters", "Cartoon characters", "Only sports coaches", "Grocery store clerks only"],
        correctAnswer: "Police officers and firefighters",
        explanation: "Public safety workers help protect the community every day.",
        image: "🚒",
      },
      {
        id: "l3-q2",
        type: "multiple-choice",
        question: "Who makes decisions about local schools?",
        options: ["School boards and local leaders", "Professional athletes", "Movie directors", "Restaurant owners only"],
        correctAnswer: "School boards and local leaders",
        explanation: "School boards help guide education in your community.",
        image: "🏫",
      },
      {
        id: "l3-q3",
        type: "multiple-choice",
        question: "What is a good way to help your community?",
        options: ["Volunteer and attend local meetings", "Ignore community problems", "Break community rules", "Never learn about local issues"],
        correctAnswer: "Volunteer and attend local meetings",
        explanation: "Civic participation starts with showing up and helping others!",
        image: "💛",
      },
    ],
  },
  {
    id: 4,
    title: "Constitution Path",
    subtitle: "Rules of our nation",
    zone: "Capitol Hills",
    zoneEmoji: "🏔️",
    emoji: "📜",
    pathX: 28,
    points: 70,
    questions: [
      {
        id: "l4-q1",
        type: "multiple-choice",
        question: "What is the U.S. Constitution?",
        options: ["The highest set of rules for our government", "A cookbook for schools", "A list of every citizen's birthday", "A map of California only"],
        correctAnswer: "The highest set of rules for our government",
        explanation: "The Constitution is the foundation of American government.",
        image: "📜",
      },
      {
        id: "l4-q2",
        type: "multiple-choice",
        question: "What does the First Amendment protect?",
        options: ["Freedom of speech and religion", "Free cars for everyone", "The right to skip school forever", "Unlimited screen time"],
        correctAnswer: "Freedom of speech and religion",
        explanation: "The First Amendment protects core freedoms like speech and religion.",
        image: "🗣️",
      },
      {
        id: "l4-q3",
        type: "multiple-choice",
        question: "Why are rights important in a democracy?",
        options: ["They protect people's freedoms and fairness", "They let leaders ignore laws", "They remove all rules", "They only apply to adults who work downtown"],
        correctAnswer: "They protect people's freedoms and fairness",
        explanation: "Rights help make sure everyone is treated fairly under the law.",
        image: "⚖️",
      },
    ],
  },
  {
    id: 5,
    title: "Three Branches Bridge",
    subtitle: "Balance of power",
    zone: "Capitol Hills",
    zoneEmoji: "🏔️",
    emoji: "🏛️",
    pathX: 72,
    points: 80,
    questions: [
      {
        id: "l5-q1",
        type: "multiple-choice",
        question: "Which branch makes federal laws?",
        options: ["Legislative Branch (Congress)", "Executive Branch (President)", "Judicial Branch (Courts)", "Sports Branch (Teams)"],
        correctAnswer: "Legislative Branch (Congress)",
        explanation: "Congress writes and passes laws at the federal level.",
        image: "📋",
      },
      {
        id: "l5-q2",
        type: "multiple-choice",
        question: "Who leads the Executive Branch?",
        options: ["The President", "All judges together", "Every mayor in America", "The school principal"],
        correctAnswer: "The President",
        explanation: "The President leads the executive branch of the federal government.",
        image: "🏛️",
      },
      {
        id: "l5-q3",
        type: "multiple-choice",
        question: "What does the Judicial Branch do?",
        options: ["Interprets laws and settles legal disputes", "Delivers mail to every home", "Plants trees in parks", "Runs every school cafeteria"],
        correctAnswer: "Interprets laws and settles legal disputes",
        explanation: "Courts decide what laws mean and resolve legal conflicts.",
        image: "⚖️",
      },
    ],
  },
  // --- Levels 6–10: harder sequence + scenario challenges ---
  {
    id: 6,
    title: "Sacramento Square",
    subtitle: "Challenge: local government",
    zone: "Capitol Hills",
    zoneEmoji: "🏔️",
    emoji: "🌉",
    pathX: 68,
    points: 90,
    challenge: true,
    questions: [
      {
        id: "l6-q1",
        type: "sequence",
        question: "Put these steps of a city council meeting in order:",
        sequence: [
          "Call to order and roll call",
          "Public comments from residents",
          "Council discusses and votes on items",
          "Meeting adjourns",
        ],
        correctSequence: [
          "Call to order and roll call",
          "Public comments from residents",
          "Council discusses and votes on items",
          "Meeting adjourns",
        ],
        correctAnswer: "ordered",
        explanation: "Residents can speak during public comment before the council votes!",
        difficulty: "medium",
        image: "🏙️",
      },
      {
        id: "l6-q2",
        type: "scenario",
        scenario: "Your neighborhood in Folsom wants a safer crosswalk near your school. The city council will discuss it at the next meeting on Natoma Street.",
        question: "What is the best way to make your voice heard?",
        options: [
          "Prepare a short statement and speak during public comment",
          "Do nothing and hope someone else fixes it",
          "Block the street yourself without telling anyone",
          "Only complain online without attending the meeting",
        ],
        correctAnswer: "Prepare a short statement and speak during public comment",
        explanation: "Public comment is how residents share ideas with local leaders.",
        difficulty: "medium",
        image: "🎤",
      },
      {
        id: "l6-q3",
        type: "scenario",
        scenario: "Kevin McCarty is Mayor of Sacramento. Your friend says the mayor makes every law alone with no one else involved.",
        question: "What is the most accurate response?",
        options: [
          "The mayor works with the city council; local laws need council votes too",
          "The mayor is correct — one person makes all city rules",
          "Only the governor can make any city decision",
          "Mayors never attend public meetings",
        ],
        correctAnswer: "The mayor works with the city council; local laws need council votes too",
        explanation: "Sacramento has a mayor-council system where multiple leaders share power.",
        difficulty: "hard",
        image: "🏛️",
      },
    ],
  },
  {
    id: 7,
    title: "Park Patrol",
    subtitle: "Challenge: community services",
    zone: "Community Park",
    zoneEmoji: "🌳",
    emoji: "🌲",
    pathX: 32,
    points: 100,
    challenge: true,
    questions: [
      {
        id: "l7-q1",
        type: "sequence",
        question: "Order the steps for how a community project gets funded:",
        sequence: [
          "Community identifies a need (like a new park bench)",
          "City leaders review the budget",
          "Council votes on whether to approve funding",
          "Project is built if approved",
        ],
        correctSequence: [
          "Community identifies a need (like a new park bench)",
          "City leaders review the budget",
          "Council votes on whether to approve funding",
          "Project is built if approved",
        ],
        correctAnswer: "ordered",
        explanation: "Public projects usually need community input, budgeting, and a vote.",
        difficulty: "medium",
        image: "🌳",
      },
      {
        id: "l7-q2",
        type: "scenario",
        scenario: "Sacramento County wants feedback on transportation priorities. A listening session is held at a community center.",
        question: "Why should students care about this even if they cannot drive yet?",
        options: [
          "Better transit and roads affect how everyone gets to school and work",
          "Transportation plans only matter to adults who own airplanes",
          "Community sessions are only for elected officials",
          "Students should never share opinions about local issues",
        ],
        correctAnswer: "Better transit and roads affect how everyone gets to school and work",
        explanation: "Transportation planning affects schools, buses, bikes, and safety for everyone.",
        difficulty: "hard",
        image: "🚌",
      },
      {
        id: "l7-q3",
        type: "scenario",
        scenario: "Your class learns that parks and libraries are paid for partly by taxes collected from the community.",
        question: "What does this teach you about civic responsibility?",
        options: [
          "Public services are shared investments that benefit the whole community",
          "Taxes are never used for anything students enjoy",
          "Only people who use parks should pay for them individually",
          "Governments never explain how money is spent",
        ],
        correctAnswer: "Public services are shared investments that benefit the whole community",
        explanation: "Taxes help fund shared resources like parks, libraries, and schools.",
        difficulty: "medium",
        image: "💰",
      },
    ],
  },
  {
    id: 8,
    title: "Justice Junction",
    subtitle: "Challenge: laws and fairness",
    zone: "Community Park",
    zoneEmoji: "🌳",
    emoji: "⚖️",
    pathX: 24,
    points: 110,
    challenge: true,
    questions: [
      {
        id: "l8-q1",
        type: "sequence",
        question: "Put the lawmaking process in the correct order:",
        sequence: [
          "An idea becomes a bill",
          "Committees review the bill",
          "Congress debates and votes",
          "The President signs or vetoes the bill",
        ],
        correctSequence: [
          "An idea becomes a bill",
          "Committees review the bill",
          "Congress debates and votes",
          "The President signs or vetoes the bill",
        ],
        correctAnswer: "ordered",
        explanation: "Federal laws go through many steps before they take effect.",
        difficulty: "hard",
        image: "📜",
      },
      {
        id: "l8-q2",
        type: "scenario",
        scenario: "A new rule at school says students must get permission before starting a club. Some students feel the rule makes it too hard to organize.",
        question: "What is the most democratic way to respond?",
        options: [
          "Respectfully ask student government or administrators to discuss the rule",
          "Start a club secretly and ignore all school rules",
          "Give up on clubs forever",
          "Spread rumors about teachers instead of talking to leaders",
        ],
        correctAnswer: "Respectfully ask student government or administrators to discuss the rule",
        explanation: "Democracy includes peaceful advocacy and talking to decision-makers.",
        difficulty: "medium",
        image: "🏫",
      },
      {
        id: "l8-q3",
        type: "scenario",
        scenario: "Two neighbors disagree about a city noise rule. One wants quiet evenings; the other runs a community event that creates noise.",
        question: "Which approach best fits how a fair community resolves conflicts?",
        options: [
          "Follow the law, attend meetings, and seek a compromise that respects both sides",
          "Whoever yells loudest should always win",
          "Ignore the law because rules do not matter",
          "Only one person's opinion should count",
        ],
        correctAnswer: "Follow the law, attend meetings, and seek a compromise that respects both sides",
        explanation: "Courts, laws, and public meetings help communities resolve disputes fairly.",
        difficulty: "hard",
        image: "⚖️",
      },
    ],
  },
  {
    id: 9,
    title: "Civic Challenge",
    subtitle: "Challenge: real-world decisions",
    zone: "Community Park",
    zoneEmoji: "🌳",
    emoji: "🎯",
    pathX: 58,
    points: 120,
    challenge: true,
    questions: [
      {
        id: "l9-q1",
        type: "sequence",
        question: "Order the steps a smart voter takes before an election:",
        sequence: [
          "Register to vote if eligible",
          "Learn about candidates and issues",
          "Cast a ballot on election day or by mail",
          "Accept the results and stay engaged",
        ],
        correctSequence: [
          "Register to vote if eligible",
          "Learn about candidates and issues",
          "Cast a ballot on election day or by mail",
          "Accept the results and stay engaged",
        ],
        correctAnswer: "ordered",
        explanation: "Informed voting is one of the most important civic responsibilities.",
        difficulty: "medium",
        image: "🗳️",
      },
      {
        id: "l9-q2",
        type: "scenario",
        scenario: "The June 2026 primary included Sacramento City Council races. Your older sibling can vote but is unsure who to pick.",
        question: "What advice shows good civic thinking?",
        options: [
          "Read the voter guide, compare candidates' ideas, and choose who best matches your values",
          "Vote for the first name on the ballot without reading anything",
          "Skip voting because one vote never matters",
          "Vote for whoever promises the most free stuff only",
        ],
        correctAnswer: "Read the voter guide, compare candidates' ideas, and choose who best matches your values",
        explanation: "Research helps voters make thoughtful choices in local elections.",
        difficulty: "hard",
        image: "📰",
      },
      {
        id: "l9-q3",
        type: "scenario",
        scenario: "Your class wants to start a recycling program. The principal says the idea must go through student council first.",
        question: "What does this show about how decisions work in organizations?",
        options: [
          "Even in schools, ideas often follow a process with elected or appointed leaders",
          "Principals never listen to student ideas",
          "Recycling is illegal in California schools",
          "Student council has no role in school decisions",
        ],
        correctAnswer: "Even in schools, ideas often follow a process with elected or appointed leaders",
        explanation: "Student government mirrors real democratic processes in communities.",
        difficulty: "medium",
        image: "♻️",
      },
    ],
  },
  {
    id: 10,
    title: "Democracy Champion",
    subtitle: "Final challenge",
    zone: "Community Park",
    zoneEmoji: "🌳",
    emoji: "🏆",
    pathX: 50,
    points: 150,
    challenge: true,
    questions: [
      {
        id: "l10-q1",
        type: "sequence",
        question: "Order the three branches of government from making laws to enforcing to interpreting:",
        sequence: [
          "Legislative Branch makes laws",
          "Executive Branch enforces laws",
          "Judicial Branch interprets laws",
        ],
        correctSequence: [
          "Legislative Branch makes laws",
          "Executive Branch enforces laws",
          "Judicial Branch interprets laws",
        ],
        correctAnswer: "ordered",
        explanation: "The three branches share power so no one branch controls everything.",
        difficulty: "hard",
        image: "🏛️",
      },
      {
        id: "l10-q2",
        type: "scenario",
        scenario: "You completed 9 levels of Civic Quest. A friend asks why learning about Folsom, Sacramento, and California government matters for kids.",
        question: "What is the best answer?",
        options: [
          "Local and state government decisions affect schools, parks, safety, and your daily life",
          "Civics only matters if you become president tomorrow",
          "Kids should never pay attention to community news",
          "Only adults in other states need to learn civics",
        ],
        correctAnswer: "Local and state government decisions affect schools, parks, safety, and your daily life",
        explanation: "Civic learning helps you participate in your community now and in the future.",
        difficulty: "hard",
        image: "🌉",
      },
      {
        id: "l10-q3",
        type: "scenario",
        scenario: "Imagine Sacramento passes a new rule about bike lanes. Some people support it for safety; others worry about parking.",
        question: "What is the most civic-minded way the community should handle this?",
        options: [
          "Hold public meetings, gather feedback, and let elected leaders vote after hearing both sides",
          "Ignore all public input and decide secretly",
          "Only people who ride bikes should be allowed to speak",
          "Cancel the project without any discussion",
        ],
        correctAnswer: "Hold public meetings, gather feedback, and let elected leaders vote after hearing both sides",
        explanation: "Democracy works when people share views and leaders decide openly.",
        difficulty: "hard",
        image: "🏆",
      },
    ],
  },
];

export function getLevelPathPoints(): string {
  const step = 130;
  const baseY = 90;
  return MAP_LEVELS.map((level, i) => {
    const y = baseY + i * step;
    return `${level.pathX},${y}`;
  }).join(" ");
}
