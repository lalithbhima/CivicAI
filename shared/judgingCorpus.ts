/**
 * Judging Simulation RAG corpus — grounded in real public-domain / official educational sources.
 *
 * Primary sources:
 * - U.S. Constitution & Bill of Rights transcriptions (National Archives)
 *   https://www.archives.gov/founding-docs/constitution-transcript
 *   https://www.archives.gov/founding-docs/bill-of-rights-transcript
 *   https://www.archives.gov/founding-docs/amendments-11-27
 * - Supreme Court landmark holdings (Administrative Office of the U.S. Courts — educational)
 *   https://www.uscourts.gov/about-federal-courts/educational-resources/supreme-court-landmarks
 *
 * Educational simulation only — not legal advice.
 */

export interface JudgingDocChunk {
  id: string;
  source: string;
  title: string;
  text: string;
  keywords: string[];
  /** Official or educational URL for citation */
  officialUrl?: string;
}

const ARCHIVES_CONST = "https://www.archives.gov/founding-docs/constitution-transcript";
const ARCHIVES_BOR = "https://www.archives.gov/founding-docs/bill-of-rights-transcript";
const ARCHIVES_AMD = "https://www.archives.gov/founding-docs/amendments-11-27";
const USCOURTS_LANDMARKS =
  "https://www.uscourts.gov/about-federal-courts/educational-resources/supreme-court-landmarks";

export const JUDGING_CORPUS: JudgingDocChunk[] = [
  {
    id: "const-preamble",
    source: "National Archives — U.S. Constitution",
    title: "Preamble",
    officialUrl: ARCHIVES_CONST,
    text: "We the People of the United States, in Order to form a more perfect Union, establish Justice, insure domestic Tranquility, provide for the common defence, promote the general Welfare, and secure the Blessings of Liberty to ourselves and our Posterity, do ordain and establish this Constitution for the United States of America.",
    keywords: ["preamble", "people", "union", "justice", "liberty", "welfare", "constitution"],
  },
  {
    id: "const-art1-s1",
    source: "National Archives — U.S. Constitution",
    title: "Article I, Section 1 — Legislative Power",
    officialUrl: ARCHIVES_CONST,
    text: "All legislative Powers herein granted shall be vested in a Congress of the United States, which shall consist of a Senate and House of Representatives.",
    keywords: ["congress", "senate", "house", "law", "legislation", "article i", "legislative"],
  },
  {
    id: "const-art1-s7",
    source: "National Archives — U.S. Constitution",
    title: "Article I, Section 7 — How a Bill Becomes Law (excerpt)",
    officialUrl: ARCHIVES_CONST,
    text: "Every Bill which shall have passed the House of Representatives and the Senate, shall, before it become a Law, be presented to the President of the United States; If he approve he shall sign it, but if not he shall return it, with his Objections to that House in which it shall have originated… If after such Reconsideration two thirds of that House shall agree to pass the Bill, it shall be sent… to the other House… and if approved by two thirds of that House, it shall become a Law.",
    keywords: ["bill", "veto", "override", "law", "president", "congress", "article i"],
  },
  {
    id: "const-art2-s1",
    source: "National Archives — U.S. Constitution",
    title: "Article II, Section 1 — Executive Power",
    officialUrl: ARCHIVES_CONST,
    text: "The executive Power shall be vested in a President of the United States of America. He shall hold his Office during the Term of four Years…",
    keywords: ["president", "executive", "article ii", "enforce"],
  },
  {
    id: "const-art2-s2",
    source: "National Archives — U.S. Constitution",
    title: "Article II, Section 2 — Commander in Chief & Appointments (excerpt)",
    officialUrl: ARCHIVES_CONST,
    text: "The President shall be Commander in Chief of the Army and Navy of the United States… He shall have Power, by and with the Advice and Consent of the Senate, to make Treaties, provided two thirds of the Senators present concur; and he shall nominate, and by and with the Advice and Consent of the Senate, shall appoint Ambassadors, other public Ministers and Consuls, Judges of the supreme Court, and all other Officers of the United States…",
    keywords: ["commander", "treaty", "appoint", "senate", "judges", "article ii", "veto"],
  },
  {
    id: "const-art2-s3",
    source: "National Archives — U.S. Constitution",
    title: "Article II, Section 3 — Take Care Clause (excerpt)",
    officialUrl: ARCHIVES_CONST,
    text: "…he shall take Care that the Laws be faithfully executed, and shall Commission all the Officers of the United States.",
    keywords: ["execute", "laws", "take care", "article ii", "enforce"],
  },
  {
    id: "const-art3-s1",
    source: "National Archives — U.S. Constitution",
    title: "Article III, Section 1 — Judicial Power",
    officialUrl: ARCHIVES_CONST,
    text: "The judicial Power of the United States, shall be vested in one supreme Court, and in such inferior Courts as the Congress may from time to time ordain and establish. The Judges, both of the supreme and inferior Courts, shall hold their Offices during good Behaviour…",
    keywords: ["court", "supreme", "judge", "judicial", "article iii", "case", "trial"],
  },
  {
    id: "const-art3-s2",
    source: "National Archives — U.S. Constitution",
    title: "Article III, Section 2 — Cases & Controversies (excerpt)",
    officialUrl: ARCHIVES_CONST,
    text: "The judicial Power shall extend to all Cases, in Law and Equity, arising under this Constitution, the Laws of the United States, and Treaties made, or which shall be made, under their Authority…",
    keywords: ["cases", "constitution", "laws", "treaties", "article iii", "jurisdiction"],
  },
  {
    id: "const-art6",
    source: "National Archives — U.S. Constitution",
    title: "Article VI — Supremacy Clause (excerpt)",
    officialUrl: ARCHIVES_CONST,
    text: "This Constitution, and the Laws of the United States which shall be made in Pursuance thereof; and all Treaties made, or which shall be made, under the Authority of the United States, shall be the supreme Law of the Land; and the Judges in every State shall be bound thereby, any Thing in the Constitution or Laws of any State to the Contrary notwithstanding.",
    keywords: ["supremacy", "supreme law", "treaties", "article vi", "federal"],
  },

  // —— Bill of Rights (National Archives transcription) ——
  {
    id: "amend-1",
    source: "National Archives — Bill of Rights",
    title: "First Amendment",
    officialUrl: ARCHIVES_BOR,
    text: "Congress shall make no law respecting an establishment of religion, or prohibiting the free exercise thereof; or abridging the freedom of speech, or of the press; or the right of the people peaceably to assemble, and to petition the Government for a redress of grievances.",
    keywords: ["speech", "press", "religion", "assemble", "petition", "first amendment", "protest", "expression", "establishment"],
  },
  {
    id: "amend-2",
    source: "National Archives — Bill of Rights",
    title: "Second Amendment",
    officialUrl: ARCHIVES_BOR,
    text: "A well regulated Militia, being necessary to the security of a free State, the right of the people to keep and bear Arms, shall not be infringed.",
    keywords: ["arms", "militia", "second amendment", "bear arms"],
  },
  {
    id: "amend-3",
    source: "National Archives — Bill of Rights",
    title: "Third Amendment",
    officialUrl: ARCHIVES_BOR,
    text: "No Soldier shall, in time of peace be quartered in any house, without the consent of the Owner, nor in time of war, but in a manner to be prescribed by law.",
    keywords: ["soldier", "quartered", "third amendment", "house"],
  },
  {
    id: "amend-4",
    source: "National Archives — Bill of Rights",
    title: "Fourth Amendment",
    officialUrl: ARCHIVES_BOR,
    text: "The right of the people to be secure in their persons, houses, papers, and effects, against unreasonable searches and seizures, shall not be violated, and no Warrants shall issue, but upon probable cause, supported by Oath or affirmation, and particularly describing the place to be searched, and the persons or things to be seized.",
    keywords: ["search", "seizure", "warrant", "privacy", "fourth amendment", "probable cause", "phone", "backpack"],
  },
  {
    id: "amend-5",
    source: "National Archives — Bill of Rights",
    title: "Fifth Amendment",
    officialUrl: ARCHIVES_BOR,
    text: "No person shall be held to answer for a capital, or otherwise infamous crime, unless on a presentment or indictment of a Grand Jury, except in cases arising in the land or naval forces, or in the Militia, when in actual service in time of War or public danger; nor shall any person be subject for the same offence to be twice put in jeopardy of life or limb; nor shall be compelled in any criminal case to be a witness against himself, nor be deprived of life, liberty, or property, without due process of law; nor shall private property be taken for public use, without just compensation.",
    keywords: ["due process", "self-incrimination", "double jeopardy", "fifth amendment", "takings", "silence", "grand jury"],
  },
  {
    id: "amend-6",
    source: "National Archives — Bill of Rights",
    title: "Sixth Amendment",
    officialUrl: ARCHIVES_BOR,
    text: "In all criminal prosecutions, the accused shall enjoy the right to a speedy and public trial, by an impartial jury of the State and district wherein the crime shall have been committed, which district shall have been previously ascertained by law, and to be informed of the nature and cause of the accusation; to be confronted with the witnesses against him; to have compulsory process for obtaining witnesses in his favor, and to have the Assistance of Counsel for his defence.",
    keywords: ["trial", "jury", "counsel", "lawyer", "speedy", "sixth amendment", "accused", "criminal", "confront"],
  },
  {
    id: "amend-7",
    source: "National Archives — Bill of Rights",
    title: "Seventh Amendment",
    officialUrl: ARCHIVES_BOR,
    text: "In Suits at common law, where the value in controversy shall exceed twenty dollars, the right of trial by jury shall be preserved, and no fact tried by a jury, shall be otherwise re-examined in any Court of the United States, than according to the rules of the common law.",
    keywords: ["civil", "jury", "seventh amendment", "common law"],
  },
  {
    id: "amend-8",
    source: "National Archives — Bill of Rights",
    title: "Eighth Amendment",
    officialUrl: ARCHIVES_BOR,
    text: "Excessive bail shall not be required, nor excessive fines imposed, nor cruel and unusual punishments inflicted.",
    keywords: ["bail", "cruel", "punishment", "eighth amendment", "fine"],
  },
  {
    id: "amend-9",
    source: "National Archives — Bill of Rights",
    title: "Ninth Amendment",
    officialUrl: ARCHIVES_BOR,
    text: "The enumeration in the Constitution, of certain rights, shall not be construed to deny or disparage others retained by the people.",
    keywords: ["ninth amendment", "retained", "rights", "people"],
  },
  {
    id: "amend-10",
    source: "National Archives — Bill of Rights",
    title: "Tenth Amendment",
    officialUrl: ARCHIVES_BOR,
    text: "The powers not delegated to the United States by the Constitution, nor prohibited by it to the States, are reserved to the States respectively, or to the people.",
    keywords: ["states", "federalism", "reserved", "tenth amendment", "state power", "local"],
  },

  // —— Later amendments ——
  {
    id: "amend-13",
    source: "National Archives — Constitution Amendments 11–27",
    title: "Thirteenth Amendment, Section 1",
    officialUrl: ARCHIVES_AMD,
    text: "Neither slavery nor involuntary servitude, except as a punishment for crime whereof the party shall have been duly convicted, shall exist within the United States, or any place subject to their jurisdiction.",
    keywords: ["slavery", "thirteenth", "involuntary", "servitude"],
  },
  {
    id: "amend-14-s1",
    source: "National Archives — Constitution Amendments 11–27",
    title: "Fourteenth Amendment, Section 1",
    officialUrl: ARCHIVES_AMD,
    text: "All persons born or naturalized in the United States, and subject to the jurisdiction thereof, are citizens of the United States and of the State wherein they reside. No State shall make or enforce any law which shall abridge the privileges or immunities of citizens of the United States; nor shall any State deprive any person of life, liberty, or property, without due process of law; nor deny to any person within its jurisdiction the equal protection of the laws.",
    keywords: ["equal protection", "fourteenth", "due process", "state", "discrimination", "equality", "civil rights", "citizenship"],
  },
  {
    id: "amend-15",
    source: "National Archives — Constitution Amendments 11–27",
    title: "Fifteenth Amendment, Section 1",
    officialUrl: ARCHIVES_AMD,
    text: "The right of citizens of the United States to vote shall not be denied or abridged by the United States or by any State on account of race, color, or previous condition of servitude.",
    keywords: ["vote", "race", "fifteenth", "suffrage", "color"],
  },
  {
    id: "amend-19",
    source: "National Archives — Constitution Amendments 11–27",
    title: "Nineteenth Amendment",
    officialUrl: ARCHIVES_AMD,
    text: "The right of citizens of the United States to vote shall not be denied or abridged by the United States or by any State on account of sex. Congress shall have power to enforce this article by appropriate legislation.",
    keywords: ["vote", "voting", "women", "nineteenth", "suffrage", "sex", "election"],
  },
  {
    id: "amend-24",
    source: "National Archives — Constitution Amendments 11–27",
    title: "Twenty-Fourth Amendment, Section 1",
    officialUrl: ARCHIVES_AMD,
    text: "The right of citizens of the United States to vote in any primary or other election for President or Vice President, for electors for President or Vice President, or for Senator or Representative in Congress, shall not be denied or abridged by the United States or any State by reason of failure to pay any poll tax or other tax.",
    keywords: ["poll tax", "twenty-fourth", "vote", "election"],
  },
  {
    id: "amend-26",
    source: "National Archives — Constitution Amendments 11–27",
    title: "Twenty-Sixth Amendment, Section 1",
    officialUrl: ARCHIVES_AMD,
    text: "The right of citizens of the United States, who are eighteen years of age or older, to vote shall not be denied or abridged by the United States or by any State on account of age.",
    keywords: ["eighteen", "vote", "youth", "twenty-sixth", "voting age"],
  },

  // —— Landmark holdings (U.S. Courts educational summaries) ——
  {
    id: "case-marbury",
    source: "U.S. Courts — Supreme Court Landmarks (educational)",
    title: "Marbury v. Madison (1803)",
    officialUrl: USCOURTS_LANDMARKS,
    text: "Holding: Established the doctrine of judicial review. Because the Constitution is the Supreme Law of the Land, the Court held that any contradictory congressional Act is without force. The ability of federal courts to declare legislative and executive actions unconstitutional is known as judicial review.",
    keywords: ["marbury", "judicial review", "constitutionality", "supreme court", "law"],
  },
  {
    id: "case-mcculloch",
    source: "U.S. Courts — Supreme Court Landmarks (educational)",
    title: "McCulloch v. Maryland (1819)",
    officialUrl: USCOURTS_LANDMARKS,
    text: "Holding: The Constitution gives the federal government certain implied powers. Maryland imposed a tax on the Bank of the United States. The Supreme Court held that the tax unconstitutionally interfered with federal supremacy and ruled that the Constitution gives the federal government certain implied powers.",
    keywords: ["mcculloch", "implied powers", "federal", "bank", "supremacy"],
  },
  {
    id: "case-brown",
    source: "U.S. Courts — Supreme Court Landmarks (educational)",
    title: "Brown v. Board of Education (1954)",
    officialUrl: USCOURTS_LANDMARKS,
    text: "Holding: Separate schools are not equal. In 1954, the Court reversed its Plessy decision, declaring that \"separate schools are inherently unequal.\" This case challenged segregation in the Topeka, Kansas, school system under the Equal Protection principles later taught with the Fourteenth Amendment.",
    keywords: ["brown", "school", "segregation", "equal", "race", "education", "fourteenth", "plessy"],
  },
  {
    id: "case-engel",
    source: "U.S. Courts — Supreme Court Landmarks (educational)",
    title: "Engel v. Vitale (1962)",
    officialUrl: USCOURTS_LANDMARKS,
    text: "Holding: School initiated-prayer in the public school system violates the First Amendment. In the New York school system, each day began with a nondenominational prayer. The Supreme Court agreed that the government could not sponsor such religious activities.",
    keywords: ["engel", "prayer", "school", "religion", "establishment", "first amendment"],
  },
  {
    id: "case-gideon",
    source: "U.S. Courts — Supreme Court Landmarks (educational)",
    title: "Gideon v. Wainwright (1963)",
    officialUrl: USCOURTS_LANDMARKS,
    text: "Holding: Indigent defendants must be provided representation without charge. Gideon petitioned the judge to provide him with an attorney free of charge; the judge denied his request. The Supreme Court ruled that the Sixth Amendment requires indigent criminal defendants to be provided an attorney free of charge.",
    keywords: ["lawyer", "counsel", "gideon", "defense", "indigent", "sixth"],
  },
  {
    id: "case-miranda",
    source: "U.S. Courts — Supreme Court Landmarks (educational)",
    title: "Miranda v. Arizona (1966)",
    officialUrl: USCOURTS_LANDMARKS,
    text: "Holding: Police must inform suspects of their rights before questioning. After hours of police interrogations, Ernesto Miranda confessed. The Supreme Court held that police must inform suspects of their rights before questioning (rights tied to counsel and remaining silent).",
    keywords: ["miranda", "silence", "interrogation", "police", "custody", "warning", "fifth", "sixth"],
  },
  {
    id: "case-tinker",
    source: "U.S. Courts — Supreme Court Landmarks (educational)",
    title: "Tinker v. Des Moines (1969)",
    officialUrl: USCOURTS_LANDMARKS,
    text: "Holding: Students do not leave their rights at the schoolhouse door. To protest the Vietnam War, Mary Beth Tinker and her brother wore black armbands to school. The administration prohibited wearing such armbands. The Supreme Court ruled that their actions were protected by the First Amendment.",
    keywords: ["school", "student", "speech", "tinker", "armband", "disrupt", "expression", "protest", "first amendment"],
  },
  {
    id: "case-goss",
    source: "U.S. Courts — Supreme Court Landmarks (educational)",
    title: "Goss v. Lopez (1975)",
    officialUrl: USCOURTS_LANDMARKS,
    text: "Holding: Students are entitled to certain due process rights. Nine students at an Ohio public school received 10-day suspensions for disruptive behavior without due process protections. The Supreme Court ruled that once the state provides an education for all of its citizens, it cannot deprive them of it without ensuring due process protections.",
    keywords: ["goss", "suspension", "due process", "school", "student", "fourteenth"],
  },
  {
    id: "case-tlo",
    source: "U.S. Courts — Supreme Court Landmarks (educational)",
    title: "New Jersey v. T.L.O. (1985)",
    officialUrl: USCOURTS_LANDMARKS,
    text: "Holding: Students have a reduced expectation of privacy in school. A teacher accused T.L.O. of smoking in the bathroom. When she denied the allegation, the principal searched her purse and found cigarettes and marijuana paraphernalia. The Supreme Court ruled that her rights were not violated since students have reduced expectations of privacy in school.",
    keywords: ["school", "search", "locker", "backpack", "t.l.o", "tlo", "reasonable suspicion", "student", "fourth", "purse", "phone"],
  },
  {
    id: "case-fraser",
    source: "U.S. Courts — Supreme Court Landmarks (educational)",
    title: "Bethel School District v. Fraser (1987)",
    officialUrl: USCOURTS_LANDMARKS,
    text: "Holding: Students do not have a First Amendment right to make obscene speeches in school. Matthew N. Fraser was suspended for delivering an obscene and provocative speech nominating a classmate for office. The Supreme Court held that his free speech rights were not violated.",
    keywords: ["fraser", "obscene", "speech", "school", "student", "first amendment", "assembly"],
  },
  {
    id: "case-hazelwood",
    source: "U.S. Courts — Supreme Court Landmarks (educational)",
    title: "Hazelwood v. Kuhlmeier (1988)",
    officialUrl: USCOURTS_LANDMARKS,
    text: "Holding: Administrators may edit the content of school newspapers. The principal of Hazelwood East High School edited two articles in the school paper that he deemed inappropriate. The Supreme Court disagreed with the students, stating that administrators can edit materials that reflect school values.",
    keywords: ["hazelwood", "newspaper", "school", "press", "censor", "first amendment", "student"],
  },
  {
    id: "case-santa-fe",
    source: "U.S. Courts — Supreme Court Landmarks (educational)",
    title: "Santa Fe Independent School District v. Doe (2000)",
    officialUrl: USCOURTS_LANDMARKS,
    text: "Holding: Students may not use a school's loudspeaker system to offer student-led, student-initiated prayer. The Court held that this constituted school-sponsored prayer because the loudspeakers were owned by the school, violating the Establishment Clause of the First Amendment.",
    keywords: ["santa fe", "prayer", "football", "school", "establishment", "first amendment"],
  },
  {
    id: "case-earls",
    source: "U.S. Courts — Supreme Court Landmarks (educational)",
    title: "Board of Education v. Earls (2002)",
    officialUrl: USCOURTS_LANDMARKS,
    text: "Holding: Random drug tests of students involved in extracurricular activities do not violate the Fourth Amendment. Following Vernonia School District v. Acton (1995) on student athletes, the Supreme Court in Earls upheld drug tests of students in extracurricular activities.",
    keywords: ["earls", "drug test", "extracurricular", "fourth amendment", "school", "search"],
  },
  {
    id: "case-texas-johnson",
    source: "U.S. Courts — Supreme Court Landmarks (educational)",
    title: "Texas v. Johnson (1989)",
    officialUrl: USCOURTS_LANDMARKS,
    text: "Holding: Even offensive speech such as flag burning is protected by the First Amendment. Gregory Lee Johnson burned an American flag outside Dallas City Hall to protest policies. The Supreme Court ruled that symbolic speech is constitutionally protected even when it is offensive.",
    keywords: ["flag", "symbolic speech", "johnson", "first amendment", "protest"],
  },
  {
    id: "case-nixon",
    source: "U.S. Courts — Supreme Court Landmarks (educational)",
    title: "U.S. v. Nixon (1974)",
    officialUrl: USCOURTS_LANDMARKS,
    text: "Holding: The President is not above the law. President Nixon refused to turn over Oval Office tapes, asserting executive privilege. The Supreme Court ruled that the defendants' right to potentially exculpating evidence outweighed the President's right to executive privilege if national security was not compromised.",
    keywords: ["nixon", "executive privilege", "president", "watergate", "rule of law"],
  },
  {
    id: "sim-rules",
    source: "CIVICAI simulation guide",
    title: "How to use this document pack",
    text: "Cite DOC numbers and official sources above. Prefer National Archives constitutional text for amendment wording. Prefer U.S. Courts landmark holdings for case outcomes. Do not invent statutes or quotes. This is an educational mock court, not a real court order or legal advice.",
    keywords: ["debate", "mock", "simulation", "fair", "cite", "judge", "rag"],
  },
];
