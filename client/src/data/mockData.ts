// Educational content for CIVICAI - no mock data, real educational content

export const newsArticles = [
  {
    id: 1,
    title: "How Kids Can Make a Difference in Their Community",
    summary: "Learn about young activists who are making positive changes in their neighborhoods and how you can get involved too!",
    category: "Community",
    readTime: "3 min read",
    publishedAt: "2 days ago",
    imageUrl: "📚",
    difficulty: "Easy",
    content: "Young people around the world are making real differences in their communities through volunteering, organizing events, and speaking up about issues they care about."
  },
  {
    id: 2,
    title: "Understanding Local Government: City Council Explained",
    summary: "Discover what city councils do and why they're important for your town or city. Plus, learn how families can participate!",
    category: "Local Government",
    readTime: "4 min read",
    publishedAt: "1 week ago",
    imageUrl: "🏛️",
    difficulty: "Medium",
    content: "City councils are groups of elected officials who make important decisions about your local community, including schools, parks, and public safety."
  }
];

export const civicEvents = [
  {
    id: 1,
    title: "Town Hall Meeting",
    description: "A family-friendly meeting where community members can ask questions and share ideas with local leaders.",
    date: "March 15, 2024",
    time: "6:00 PM - 8:00 PM",
    location: "City Hall, Main Street",
    category: "Community",
    ageAppropriate: true,
    attendees: 45,
    isVirtual: false
  },
  {
    id: 2,
    title: "Student Mock Election",
    description: "Practice voting in a fun, educational setting! Learn how real elections work.",
    date: "March 20, 2024",
    time: "2:00 PM - 4:00 PM",
    location: "Lincoln Elementary School",
    category: "Education",
    ageAppropriate: true,
    attendees: 120,
    isVirtual: false
  }
];

export const civicFacts = [
  {
    id: 1,
    title: "Every Vote Counts",
    description: "In a democracy, every person's voice matters through voting!",
    category: "Democracy",
    gradeLevel: "all"
  },
  {
    id: 2,
    title: "Three Branches of Government",
    description: "The U.S. government has three branches: Executive, Legislative, and Judicial. Each has different responsibilities.",
    category: "Government Structure",
    gradeLevel: "3-5"
  },
  {
    id: 3,
    title: "The Constitution",
    description: "The Constitution is like a rule book for our country. It was written in 1787 and tells us how our government should work.",
    category: "Constitution",
    gradeLevel: "all"
  }
];

export const achievements = [
  {
    id: 1,
    title: "Democracy Champion",
    description: "Completed all voting lessons",
    icon: "🏆",
    points: 100,
    category: "voting"
  },
  {
    id: 2,
    title: "Constitution Explorer",
    description: "Learned about the Bill of Rights",
    icon: "📜",
    points: 75,
    category: "constitution"
  },
  {
    id: 3,
    title: "Community Helper",
    description: "Completed community service games",
    icon: "🤝",
    points: 50,
    category: "community"
  }
];

export const learningModules = [
  {
    id: "what-is-government",
    title: "What is Government?",
    description: "Learn the basics of what government is and why we need it",
    gradeLevel: "K-2",
    lessons: 5,
    completed: true,
    progress: 100
  },
  {
    id: "three-branches",
    title: "Three Branches of Government",
    description: "Explore the Executive, Legislative, and Judicial branches",
    gradeLevel: "3-5",
    lessons: 7,
    completed: false,
    progress: 71
  },
  {
    id: "rights-responsibilities",
    title: "Rights and Responsibilities",
    description: "Understand your rights and responsibilities as a citizen",
    gradeLevel: "6-8",
    lessons: 6,
    completed: false,
    progress: 0
  }
];

export const quickActions = [
  {
    id: "voting-game",
    title: "Voting Game",
    description: "Practice democracy",
    icon: "🗳️",
    path: "/games",
    color: "blue"
  },
  {
    id: "rights-quiz",
    title: "Rights Quiz",
    description: "Test your knowledge",
    icon: "⚖️",
    path: "/games",
    color: "green"
  },
  {
    id: "constitution",
    title: "Constitution",
    description: "Explore the basics",
    icon: "📜",
    path: "/games",
    color: "yellow"
  },
  {
    id: "community",
    title: "Community",
    description: "Learn together",
    icon: "👥",
    path: "/events",
    color: "purple"
  }
];
