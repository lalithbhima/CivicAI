// Game content organized by grade level with educational civic content

interface GameQuestion {
  id: string;
  type: "matching" | "drag-drop" | "multiple-choice" | "scenario" | "puzzle" | "sequence" | "simulation" | "debate" | "essay" | "complex-scenario" | "constitutional";
  question: string;
  options?: string[];
  correctAnswer: string | boolean;
  explanation?: string;
  image?: string;
  items?: { left: string[]; right: string[] };
  scenario?: string;
  context?: string;
  sequence?: string[];
  sides?: string[];
  writingPrompt?: string;
  difficulty?: "easy" | "medium" | "hard" | "expert";
}

interface Game {
  id: string;
  title: string;
  description: string;
  difficulty: "easy" | "medium" | "hard";
  timeEstimate: string;
  points: number;
  questions: GameQuestion[];
  feedback: {
    correct: string[];
    incorrect: string[];
  };
}

interface GameContent {
  [gradeLevel: string]: Game[];
}

export const gameContent: GameContent = {
  "K-2": [
    {
      id: "rights-matching",
      title: "Rights Matching",
      description: "Match basic rights with fun pictures!",
      difficulty: "easy",
      timeEstimate: "5 min",
      points: 50,
      questions: [
        {
          id: "freedom-speech",
          type: "multiple-choice",
          question: "Which one is a right that people have?",
          options: [
            "Freedom to speak your mind",
            "Free pizza every day",
            "Never doing homework",
            "Staying up all night"
          ],
          correctAnswer: "Freedom to speak your mind",
          explanation: "Freedom of speech means you can share your ideas and opinions!",
          image: "🗣️"
        },
        {
          id: "voting-right",
          type: "multiple-choice",
          question: "What do grown-ups do to choose leaders?",
          options: [
            "They vote",
            "They play games",
            "They take a nap",
            "They eat lunch"
          ],
          correctAnswer: "They vote",
          explanation: "Voting is how people choose their leaders in a democracy!",
          image: "🗳️"
        },
        {
          id: "school-right",
          type: "multiple-choice",
          question: "What right do children have about learning?",
          options: [
            "The right to go to school",
            "The right to skip school",
            "The right to be the teacher",
            "The right to eat in class"
          ],
          correctAnswer: "The right to go to school",
          explanation: "Every child has the right to get an education and learn new things!",
          image: "🏫"
        }
      ],
      feedback: {
        correct: [
          "Great job! You're learning about rights!",
          "Awesome! You understand that one!",
          "Perfect! You're getting it!"
        ],
        incorrect: [
          "Not quite, but keep trying!",
          "Good guess! Try another one!",
          "Almost there! Think about it again!"
        ]
      }
    },
    {
      id: "community-helpers",
      title: "Community Helpers",
      description: "Learn about people who help our community",
      difficulty: "easy",
      timeEstimate: "7 min",
      points: 60,
      questions: [
        {
          id: "police-helper",
          type: "multiple-choice",
          question: "Who helps keep our community safe?",
          options: [
            "Police officers",
            "Ice cream sellers",
            "Video game makers",
            "Cartoon characters"
          ],
          correctAnswer: "Police officers",
          explanation: "Police officers work to keep everyone in the community safe!",
          image: "👮"
        },
        {
          id: "firefighter-helper",
          type: "multiple-choice",
          question: "Who puts out fires and helps in emergencies?",
          options: [
            "Firefighters",
            "Librarians",
            "Bakers",
            "Artists"
          ],
          correctAnswer: "Firefighters",
          explanation: "Firefighters are brave helpers who put out fires and save people!",
          image: "🚒"
        },
        {
          id: "teacher-helper",
          type: "multiple-choice",
          question: "Who helps children learn at school?",
          options: [
            "Teachers",
            "Clowns",
            "Robots",
            "Superheroes"
          ],
          correctAnswer: "Teachers",
          explanation: "Teachers help students learn and grow every day!",
          image: "👩‍🏫"
        }
      ],
      feedback: {
        correct: [
          "You know your community helpers!",
          "Excellent! They do help our community!",
          "Right! They are important helpers!"
        ],
        incorrect: [
          "Think about who helps people every day!",
          "Try again! Who works to help others?",
          "Good try! Think about community workers!"
        ]
      }
    }
  ],
  "3-5": [
    {
      id: "voting-adventure",
      title: "Voting Adventure",
      description: "Help organize a class election step by step",
      difficulty: "medium",
      timeEstimate: "10 min",
      points: 100,
      questions: [
        {
          id: "election-steps",
          type: "sequence",
          question: "Put these steps of an election in the correct order:",
          sequence: [
            "Candidates announce they want to run",
            "Candidates share their ideas with voters",
            "People vote in secret",
            "Votes are counted",
            "Winner is announced"
          ],
          correctAnswer: "ordered",
          explanation: "Elections follow these important steps to be fair for everyone!"
        },
        {
          id: "campaign-scenario",
          type: "scenario",
          question: "What should you do to learn about candidates before voting?",
          scenario: "Your class is having an election for class president. Two students want to be president and they have different ideas about classroom rules.",
          options: [
            "Listen to both candidates' speeches and ask questions",
            "Vote for whoever is your friend",
            "Don't vote at all",
            "Vote for whoever promises the most treats"
          ],
          correctAnswer: "Listen to both candidates' speeches and ask questions",
          explanation: "Good voters learn about all candidates before making their choice!",
          difficulty: "medium"
        },
        {
          id: "secret-ballot",
          type: "multiple-choice",
          question: "Why do we vote in secret?",
          options: [
            "So no one can pressure you to vote a certain way",
            "Because it's more fun that way",
            "So we can surprise the candidates",
            "Because voting is scary"
          ],
          correctAnswer: "So no one can pressure you to vote a certain way",
          explanation: "Secret voting protects your freedom to choose who you think is best!"
        }
      ],
      feedback: {
        correct: [
          "Excellent democratic thinking!",
          "You understand how voting works!",
          "Great job learning about elections!"
        ],
        incorrect: [
          "Think about what makes voting fair!",
          "Consider how democracy should work!",
          "Good try! Think about voter rights!"
        ]
      }
    },
    {
      id: "constitution-quest",
      title: "Constitution Quest",
      description: "Explore the Constitution through mini-games",
      difficulty: "medium",
      timeEstimate: "12 min",
      points: 120,
      questions: [
        {
          id: "constitution-purpose",
          type: "multiple-choice",
          question: "What is the Constitution?",
          options: [
            "A set of rules for how our government works",
            "A history book about America",
            "A list of all American citizens",
            "A map of the United States"
          ],
          correctAnswer: "A set of rules for how our government works",
          explanation: "The Constitution is like a rulebook that tells our government how to operate fairly!"
        },
        {
          id: "bill-of-rights",
          type: "scenario",
          question: "Which situation shows the First Amendment (freedom of speech) being used?",
          scenario: "The First Amendment protects several important freedoms, including the freedom of speech.",
          options: [
            "Students peacefully protesting for better school lunches",
            "Someone stealing from a store",
            "A person driving without a license",
            "Students skipping class without permission"
          ],
          correctAnswer: "Students peacefully protesting for better school lunches",
          explanation: "The First Amendment protects peaceful speech and expression of ideas!",
          difficulty: "medium"
        },
        {
          id: "three-branches-puzzle",
          type: "multiple-choice",
          question: "Which branch of government makes the laws?",
          options: [
            "Legislative Branch (Congress)",
            "Executive Branch (President)",
            "Judicial Branch (Courts)",
            "Education Branch (Schools)"
          ],
          correctAnswer: "Legislative Branch (Congress)",
          explanation: "The Legislative Branch, which includes Congress, has the job of making laws!"
        }
      ],
      feedback: {
        correct: [
          "You're becoming a Constitution expert!",
          "Fantastic understanding of our government!",
          "Well done exploring the Constitution!"
        ],
        incorrect: [
          "Keep exploring! The Constitution is complex!",
          "Good attempt! Think about government structure!",
          "Try again! Consider the purpose of each branch!"
        ]
      }
    },
    {
      id: "government-builder",
      title: "Government Builder",
      description: "Build your own town government!",
      difficulty: "medium",
      timeEstimate: "15 min",
      points: 150,
      questions: [
        {
          id: "town-needs",
          type: "scenario",
          question: "Your town needs someone to make decisions about building new parks. Who should do this?",
          scenario: "You're helping to organize a new town. The people need someone to make decisions about important community issues.",
          options: [
            "Elected town council members",
            "The richest person in town",
            "Whoever is the loudest",
            "Children under 10 years old"
          ],
          correctAnswer: "Elected town council members",
          explanation: "In a democracy, people choose their leaders through elections!",
          difficulty: "medium"
        },
        {
          id: "town-services",
          type: "multiple-choice",
          question: "Which of these services should a town government provide?",
          options: [
            "Police and fire protection",
            "Free video games for everyone",
            "Candy stores on every corner",
            "Personal birthday parties"
          ],
          correctAnswer: "Police and fire protection",
          explanation: "Government provides essential services that help keep everyone safe and healthy!"
        },
        {
          id: "fair-representation",
          type: "scenario",
          question: "Your town has different neighborhoods. How should they all be represented fairly?",
          scenario: "Your town has a downtown area, a farming area, and a residential area with families. Each area has different needs.",
          options: [
            "Each area gets to elect representatives to the town council",
            "Only the biggest area gets to make all decisions",
            "Let one person decide for everyone",
            "Have different areas form separate towns"
          ],
          correctAnswer: "Each area gets to elect representatives to the town council",
          explanation: "Fair representation means everyone gets a voice in government decisions!",
          difficulty: "medium"
        }
      ],
      feedback: {
        correct: [
          "You're building a great democracy!",
          "Excellent government planning!",
          "You understand fair representation!"
        ],
        incorrect: [
          "Think about what makes government fair!",
          "Consider how to represent everyone!",
          "Good try! Think about democratic principles!"
        ]
      }
    }
  ],
  "6-8": [
    {
      id: "democracy-simulator",
      title: "Democracy Simulator",
      description: "Make complex decisions as a civic leader",
      difficulty: "hard",
      timeEstimate: "20 min",
      points: 200,
      questions: [
        {
          id: "budget-crisis",
          type: "complex-scenario",
          question: "How should the city council address this budget challenge?",
          context: "You are a newly elected city council member. The city is facing a budget shortfall of $2 million due to decreased tax revenue during an economic downturn.",
          scenario: "The city must cut spending or raise revenue. Essential services like police, fire, schools, and road maintenance all need funding. Different community groups are advocating for their priorities.",
          options: [
            "Raise property taxes to maintain all current services",
            "Cut all department budgets equally by 15%",
            "Focus cuts on non-essential services while protecting public safety and education",
            "Seek state or federal grants to fill the budget gap"
          ],
          correctAnswer: "Focus cuts on non-essential services while protecting public safety and education",
          explanation: "This approach prioritizes essential services while making difficult but necessary cuts to less critical programs. It demonstrates responsible governance by protecting core functions while acknowledging budget constraints.",
          difficulty: "hard"
        },
        {
          id: "environmental-policy",
          type: "complex-scenario",
          question: "What policy would best balance economic and environmental concerns?",
          context: "Your city is considering new environmental regulations for local businesses to reduce pollution and fight climate change.",
          scenario: "Local business owners worry that strict environmental rules will hurt their profits and force them to lay off workers. Environmental groups argue that immediate action is necessary to protect public health and the planet.",
          options: [
            "Implement strict regulations immediately regardless of economic impact",
            "Provide tax incentives and grants to help businesses transition to cleaner practices",
            "Delay all environmental regulations until the economy improves",
            "Let businesses regulate themselves voluntarily"
          ],
          correctAnswer: "Provide tax incentives and grants to help businesses transition to cleaner practices",
          explanation: "This approach balances environmental protection with economic concerns by providing support for businesses to adapt, making the transition more feasible and sustainable.",
          difficulty: "hard"
        },
        {
          id: "civil-rights-dilemma",
          type: "complex-scenario",
          question: "How should the government respond to this civil rights issue?",
          context: "A peaceful protest is planned in your city's main park. Some community members support the cause, while others oppose it. There are concerns about potential counter-protests.",
          scenario: "The protesters have followed all legal requirements for permits. However, some business owners near the park worry about disruptions, and there are threats of counter-protests that could turn violent.",
          options: [
            "Ban all protests to avoid potential conflicts",
            "Allow the permitted protest while providing police protection for all participants",
            "Move the protest to a less visible location outside the city",
            "Only allow protests that have majority community support"
          ],
          correctAnswer: "Allow the permitted protest while providing police protection for all participants",
          explanation: "This upholds First Amendment rights while ensuring public safety. Democratic governments must protect peaceful expression even when it's controversial.",
          difficulty: "expert"
        }
      ],
      feedback: {
        correct: [
          "Excellent leadership decision!",
          "You understand the complexities of governance!",
          "Outstanding democratic thinking!"
        ],
        incorrect: [
          "Complex issues require careful consideration of all stakeholders!",
          "Think about balancing different community needs!",
          "Consider the long-term impacts of policy decisions!"
        ]
      }
    },
    {
      id: "bill-of-rights-challenge",
      title: "Bill of Rights Challenge",
      description: "Navigate scenarios involving constitutional rights",
      difficulty: "hard",
      timeEstimate: "18 min",
      points: 180,
      questions: [
        {
          id: "first-amendment-case",
          type: "constitutional",
          question: "Does the school have the right to restrict this student expression?",
          context: "A high school student wants to wear a t-shirt with a political message that some students and parents find offensive, but the message is not threatening or disruptive.",
          scenario: "The school administration is concerned about maintaining a positive learning environment and avoiding conflicts between students with different political views.",
          options: [
            "The school can ban any political expression to avoid controversy",
            "The student has the right to wear the shirt unless it disrupts education",
            "Only positive political messages should be allowed in school",
            "Students should vote on which political expressions are acceptable"
          ],
          correctAnswer: "The student has the right to wear the shirt unless it disrupts education",
          explanation: "The Supreme Court has ruled that students don't lose their First Amendment rights at school, but schools can restrict speech that substantially disrupts the educational environment.",
          difficulty: "hard"
        },
        {
          id: "fourth-amendment-case",
          type: "constitutional",
          question: "When can police search someone's property without a warrant?",
          context: "Police officers suspect someone of having illegal items in their car during a traffic stop.",
          scenario: "The person was stopped for speeding, but officers think they smell something suspicious and want to search the vehicle.",
          options: [
            "Police can always search any vehicle they stop",
            "Police need a warrant to search unless there are emergency circumstances or clear evidence",
            "Police can search if they ask nicely and the person agrees",
            "Police can search any car parked on a public street"
          ],
          correctAnswer: "Police need a warrant to search unless there are emergency circumstances or clear evidence",
          explanation: "The Fourth Amendment protects against unreasonable searches. Police generally need warrants, but there are specific exceptions for vehicles when there's probable cause.",
          difficulty: "hard"
        },
        {
          id: "eighth-amendment-case",
          type: "constitutional",
          question: "Which punishment would violate the Eighth Amendment?",
          context: "A person has been convicted of stealing a candy bar from a store.",
          scenario: "The judge is deciding on an appropriate punishment for this minor theft.",
          options: [
            "Community service and a small fine",
            "30 days in jail",
            "10 years in prison and a $50,000 fine",
            "Apologizing to the store owner"
          ],
          correctAnswer: "10 years in prison and a $50,000 fine",
          explanation: "The Eighth Amendment prohibits cruel and unusual punishment. The punishment must fit the crime - 10 years for candy theft would be excessive.",
          difficulty: "medium"
        }
      ],
      feedback: {
        correct: [
          "You understand constitutional principles!",
          "Excellent knowledge of the Bill of Rights!",
          "Great constitutional reasoning!"
        ],
        incorrect: [
          "Constitutional law is complex - keep studying!",
          "Think about the balance between rights and responsibilities!",
          "Consider the historical context of these amendments!"
        ]
      }
    },
    {
      id: "civic-debate",
      title: "Civic Debate Arena",
      description: "Argue different sides of important issues",
      difficulty: "hard",
      timeEstimate: "25 min",
      points: 250,
      questions: [
        {
          id: "voting-age-debate",
          type: "debate",
          question: "Should the voting age be lowered from 18 to 16?",
          context: "Some countries and cities have experimented with lowering the voting age for local elections. Supporters argue that 16-year-olds are affected by government decisions and should have a voice. Critics worry about maturity and knowledge levels.",
          sides: [
            "Yes - 16-year-olds work, pay taxes, and are affected by government decisions, so they should be able to vote",
            "No - 18 is the right age because it coincides with full legal adulthood and civic responsibilities"
          ]
        },
        {
          id: "social-media-regulation",
          type: "debate",
          question: "Should social media companies be required to fact-check and remove false information?",
          context: "The spread of misinformation on social media has become a major concern, affecting everything from elections to public health. However, there are also concerns about free speech and who decides what is 'true.'",
          sides: [
            "Yes - Social media companies have a responsibility to prevent the spread of harmful misinformation",
            "No - This could lead to censorship and violate free speech principles"
          ]
        },
        {
          id: "climate-policy-debate",
          type: "debate",
          question: "Should the government prioritize economic growth or environmental protection when they conflict?",
          context: "Many environmental policies can be expensive and may cost jobs in certain industries. However, climate change poses long-term risks to society and the economy.",
          sides: [
            "Environmental protection should be the priority because we need a livable planet for future generations",
            "Economic growth should be the priority because people need jobs and prosperity to meet their basic needs"
          ]
        }
      ],
      feedback: {
        correct: [
          "Excellent argumentation skills!",
          "You presented your case thoughtfully!",
          "Great use of evidence and reasoning!"
        ],
        incorrect: [
          "Remember to support your arguments with evidence!",
          "Consider multiple perspectives on complex issues!",
          "Think about the strongest points for your position!"
        ]
      }
    }
  ]
};

export default gameContent;
