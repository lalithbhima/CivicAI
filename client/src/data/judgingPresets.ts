/**
 * Preset Judging Simulation topics with balanced sides and model answer keys
 * for educational review after the AI judge rules.
 */

export interface JudgingPreset {
  id: string;
  title: string;
  scenario: string;
  /** Neutral labels — randomly assigned as Side A / Side B in UI to reduce bias */
  sideX: { label: string; stance: string };
  sideY: { label: string; stance: string };
  /** Teaching key: which constitutional themes matter + model reasoning outline */
  answerKey: {
    keyDocs: string[];
    balancedTakeaway: string;
    strongPointsX: string[];
    strongPointsY: string[];
    commonMisconceptions: string[];
  };
}

export const JUDGING_PRESETS: JudgingPreset[] = [
  {
    id: "school-speech",
    title: "Student protest shirts at school",
    scenario:
      "A public high school bans shirts with political slogans after students wore messages about a local ballot measure. Two students sue, saying the ban violates free speech. The school says the shirts caused hallway arguments and disrupted class.",
    sideX: {
      label: "Students",
      stance: "Peaceful political shirts are protected speech under the First Amendment and Tinker — schools need proof of substantial disruption.",
    },
    sideY: {
      label: "School district",
      stance: "Schools may limit speech that materially disrupts learning; hallway conflict justified a content-neutral dress rule for safety and order.",
    },
    answerKey: {
      keyDocs: ["First Amendment", "Tinker v. Des Moines", "Fourteenth Amendment (state action via public school)"],
      balancedTakeaway:
        "Tinker protects student speech that does not materially and substantially disrupt school. Pure disagreement with a message is usually not enough; evidence of disruption matters.",
      strongPointsX: [
        "Political speech is core First Amendment activity",
        "Tinker: students keep speech rights at school if no substantial disruption",
      ],
      strongPointsY: [
        "Schools have authority to maintain order and learning",
        "If disruption is real and documented, limits may be allowed",
      ],
      commonMisconceptions: [
        "Students have zero speech rights at school (false)",
        "Any unpopular speech can be banned (false under Tinker)",
      ],
    },
  },
  {
    id: "locker-search",
    title: "Backpack search after a tip",
    scenario:
      "A counselor tells the principal a student may have vapes in their backpack. Without a warrant, staff search the backpack and find banned items. The student claims an unreasonable search under the Fourth Amendment.",
    sideX: {
      label: "Student",
      stance: "School needed stronger cause or a warrant; the search invaded privacy without enough facts.",
    },
    sideY: {
      label: "School administration",
      stance: "Under New Jersey v. T.L.O., reasonable suspicion is enough for school searches tied to school rules.",
    },
    answerKey: {
      keyDocs: ["Fourth Amendment", "New Jersey v. T.L.O."],
      balancedTakeaway:
        "School searches often use reasonable suspicion, not full probable cause. The tip’s reliability and how intrusive the search was still matter.",
      strongPointsX: ["Privacy in personal belongings", "Vague tips can be unreliable"],
      strongPointsY: ["T.L.O. reasonable suspicion standard", "School safety and rule enforcement"],
      commonMisconceptions: ["Schools always need police warrants for backpacks (often false)"],
    },
  },
  {
    id: "city-park-protest",
    title: "Permit for a downtown protest",
    scenario:
      "A youth group wants a Saturday march on Main Street. The city requires a permit, insurance, and a route change away from city hall. Organizers say the rules silence their petition rights. The city cites traffic and safety.",
    sideX: {
      label: "Youth organizers",
      stance: "First Amendment rights to assemble and petition; permit conditions cannot be used to silence unpopular views.",
    },
    sideY: {
      label: "City government",
      stance: "Time, place, and manner rules for public safety are allowed if content-neutral and narrowly tailored.",
    },
    answerKey: {
      keyDocs: ["First Amendment (speech, assembly, petition)", "Separation of powers / local police power (civic framework)"],
      balancedTakeaway:
        "Governments may use content-neutral time/place/manner limits, but cannot ban a protest because of its message. Conditions must leave ample alternatives.",
      strongPointsX: ["Petition and assembly are core rights", "Conditions can chill speech if too heavy"],
      strongPointsY: ["Safety and traffic are legitimate interests", "Content-neutral permits are common"],
      commonMisconceptions: ["Any permit requirement is automatically unconstitutional (false)"],
    },
  },
  {
    id: "student-council-funding",
    title: "Equal club funding dispute",
    scenario:
      "Student council funds sports clubs generously but rejects a new civic debate club’s budget request. Debaters claim unequal treatment. The council says limited money and stronger sports turnout justify the choice.",
    sideX: {
      label: "Debate club",
      stance: "Equal protection / fairness principles: similarly situated student groups should not be denied funding based on viewpoint.",
    },
    sideY: {
      label: "Student council",
      stance: "Budget priorities based on participation and cost are neutral resource decisions, not discrimination.",
    },
    answerKey: {
      keyDocs: ["Fourteenth Amendment equal protection themes", "First Amendment (viewpoint concerns if viewpoint-based)"],
      balancedTakeaway:
        "Neutral criteria (cost, size, safety) are stronger than funding decisions that punish a viewpoint. Schools should use clear, evenhanded rules.",
      strongPointsX: ["Fair access to school resources", "Risk of viewpoint discrimination"],
      strongPointsY: ["Scarce budgets require priorities", "Turnout and cost can be neutral factors"],
      commonMisconceptions: ["Equal protection always requires identical dollar amounts for every club (oversimplified)"],
    },
  },
  {
    id: "phone-confiscation",
    title: "Phone taken during class, then scrolled",
    scenario:
      "A teacher confiscates a phone for classroom use violations, then opens photo apps looking for evidence of cheating. The student argues the scroll went beyond taking the phone for class rules.",
    sideX: {
      label: "Student",
      stance: "Confiscation for class rules may be OK, but searching private content without reasonable grounds violates Fourth Amendment privacy expectations.",
    },
    sideY: {
      label: "Teacher / school",
      stance: "Once the phone is held for a rule violation, checking for academic integrity evidence is a reasonable school search.",
    },
    answerKey: {
      keyDocs: ["Fourth Amendment", "New Jersey v. T.L.O.", "First Amendment (related expression on devices — secondary)"],
      balancedTakeaway:
        "Taking a phone for classroom management differs from a broad content search. Scope and justification matter under T.L.O.-style reasonableness.",
      strongPointsX: ["Digital privacy is sensitive", "Search scope should match the suspicion"],
      strongPointsY: ["Schools enforce academic honesty", "Phone already seized for a rule breach"],
      commonMisconceptions: ["Teachers may freely browse any seized phone with no limit (often contested)"],
    },
  },
];

export function getJudgingPreset(id: string): JudgingPreset | undefined {
  return JUDGING_PRESETS.find((p) => p.id === id);
}
