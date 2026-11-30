export interface Official {
  id: number;
  name: string;
  title: string;
  office: string;
  level: "Local" | "State" | "Federal";
  phone: string;
  email: string;
  address: string;
  party: string;
  termEnd: string;
  photo: string;
  website?: string;
  bioguideId?: string;
  imageUrl?: string;
  chamber?: "Senate" | "House" | "Other";
  district?: number;
  stateCode?: string;
  /** Human-readable area this official represents for ZIP lookup */
  regionLabel?: string;
}

export interface Election {
  id: number;
  title: string;
  date: string;
  type: "Local" | "State" | "Federal";
  description: string;
  status: "upcoming" | "major" | "recent";
  learnMoreUrl?: string;
}

export interface CivicEvent {
  id: number;
  title: string;
  description: string;
  date: string;
  time: string;
  location: string;
  category: string;
  ageAppropriate: boolean;
  attendees?: number;
  isVirtual: boolean;
  url?: string;
  featured?: boolean;
}

/** Elections accurate as of June 11, 2026 for the Sacramento region demo */
export const upcomingElections: Election[] = [
  {
    id: 1,
    title: "California General Election",
    date: "November 3, 2026",
    type: "Federal",
    description: "Vote for Governor, statewide offices, Congress, and ballot measures. Top-two primary winners from June 2 advance to this election.",
    status: "major",
    learnMoreUrl: "https://www.sos.ca.gov/elections",
  },
  {
    id: 2,
    title: "Sacramento City Council Runoffs (if needed)",
    date: "November 3, 2026",
    type: "Local",
    description: "Runoffs for Sacramento City Council Districts 1, 5, and 7 only if no candidate won more than 50% in the June 2 municipal election. District 3 had no runoff (unopposed incumbent).",
    status: "upcoming",
    learnMoreUrl: "https://www.cityofsacramento.gov/clerk/elections",
  },
  {
    id: 3,
    title: "California Primary Election (Results In)",
    date: "June 2, 2026 — completed",
    type: "State",
    description: "Statewide primary held June 2. Sacramento City Council races for Districts 1, 3, 5, and 7 were on the ballot. Results are being certified through July 2, 2026.",
    status: "recent",
    learnMoreUrl: "https://elections.saccounty.gov/content/vre/us/en/election-information/info-upcoming-elections.html",
  },
  {
    id: 4,
    title: "Governor & Statewide Offices — General Election",
    date: "November 3, 2026",
    type: "State",
    description: "California will elect a new Governor and other statewide leaders. Candidates advanced from the June 2, 2026 primary under California's top-two system.",
    status: "upcoming",
    learnMoreUrl: "https://www.sos.ca.gov/elections/upcoming-elections",
  },
];

/** Civic events in the Sacramento region — current as of June 11, 2026 */
export const civicEvents: CivicEvent[] = [
  {
    id: 1,
    title: "Sacramento City Council Meeting",
    description: "Regular public meeting of the Sacramento City Council. Residents can attend in person or watch online to learn how local laws and budgets are decided.",
    date: "June 17, 2026",
    time: "5:00 PM",
    location: "Sacramento City Hall, 915 I Street, Sacramento, CA 95814",
    category: "Community",
    ageAppropriate: true,
    isVirtual: false,
    featured: true,
    url: "https://sacramento.granicus.com/ViewPublisher.php?view_id=22",
  },
  {
    id: 2,
    title: "Folsom City Council Meeting",
    description: "Regular Folsom City Council meeting held on the 2nd and 4th Tuesday of each month. Open to the public at Folsom City Hall.",
    date: "June 24, 2026",
    time: "6:30 PM",
    location: "Folsom City Council Chambers, 50 Natoma Street, Folsom, CA 95630",
    category: "Community",
    ageAppropriate: true,
    isVirtual: false,
    url: "https://www.folsom.ca.us/government/city-clerk-s-office/council-meetings-agendas-and-minutes",
  },
  {
    id: 3,
    title: "Afghan Community Listening Session",
    description: "Community conversation hosted by the California Commission on APIA Affairs where Sacramento residents share what government tools and resources they want to see.",
    date: "June 13, 2026",
    time: "3:30 PM - 5:30 PM",
    location: "1616 Del Paso Blvd, Sacramento, CA",
    category: "Community",
    ageAppropriate: true,
    isVirtual: false,
    url: "https://allevents.in/sacramento/afghan-community-listening-session/100001988939672100",
  },
  {
    id: 4,
    title: "Sacramento Pride Festival",
    description: "Annual civic and community festival on Capitol Mall with nonprofits, public service providers, and family-friendly activities celebrating LGBTQ+ community engagement.",
    date: "June 13 - 14, 2026",
    time: "Sat 1:00 PM - 7:00 PM / Sun 12:00 PM - 5:00 PM",
    location: "Capitol Mall (7th to 3rd Street), Sacramento, CA",
    category: "Community",
    ageAppropriate: true,
    isVirtual: false,
    url: "https://sacramentopride.org/pride-festival-info/",
  },
  {
    id: 5,
    title: "Downtown Riverfront Streetcar Public Workshop",
    description: "SacRT public workshop seeking community feedback on the 1.8-mile streetcar project connecting West Sacramento and downtown Sacramento.",
    date: "June 10, 2026",
    time: "6:00 PM - 7:00 PM",
    location: "West Sacramento Community Center, 1075 West Capitol Avenue, West Sacramento, CA",
    category: "Community",
    ageAppropriate: true,
    isVirtual: false,
    url: "https://www.kcra.com/article/tower-bridge-streetcar-public-feedback-downtown-riverfront-streetcar-project/71409795",
  },
  {
    id: 6,
    title: "California State Capitol Juneteenth Holiday",
    description: "Free community event on the West Steps of the State Capitol celebrating Juneteenth with exhibits, music, spoken word, and civic history.",
    date: "June 19, 2026",
    time: "All day",
    location: "California State Capitol West Steps, Capitol Mall & 10th Street, Sacramento, CA 95814",
    category: "Celebration",
    ageAppropriate: true,
    isVirtual: false,
    url: "https://www.eventbrite.com/e/2026-california-state-capitol-juneteenth-holiday-dia-de-los-negros-tickets-1425064509309",
  },
  {
    id: 7,
    title: "23rd Annual Sacramento Juneteenth Festival",
    description: "Two-day community festival at William Land Park with parade, live entertainment, health and wellness row, and educational activities.",
    date: "June 19 - 20, 2026",
    time: "Fri 6:00 PM - 9:00 PM / Sat all day",
    location: "William Land Park, Sacramento, CA",
    category: "Celebration",
    ageAppropriate: true,
    isVirtual: false,
    url: "https://sacramentojuneteenthinc.org/calendar-of-events/",
  },
  {
    id: 8,
    title: "Arden Arcade Transportation Listening Session",
    description: "Sacramento Transportation Authority listening session for residents to share priorities for roads, transit, and pedestrian improvements.",
    date: "June 8, 2026",
    time: "5:30 PM - 6:30 PM",
    location: "Swanston Community Center, 2350 Northrop Avenue, Sacramento, CA",
    category: "Community",
    ageAppropriate: true,
    isVirtual: false,
    url: "https://stayhappening.com/e/arden-arcade-community-listening-session-transportation-priorities-E2ISYLV7MM6",
  },
  {
    id: 9,
    title: "North Area Neighborhood Alliance Public Safety Summit",
    description: "Community summit for North Sacramento, Rio Linda, and Foothill Farms residents to discuss public safety and county budget priorities.",
    date: "June 4, 2026",
    time: "6:00 PM",
    location: "Family Community Church, 6331 Watt Ave, North Highlands, CA",
    category: "Community",
    ageAppropriate: true,
    isVirtual: false,
    url: "https://www.riolindaonlinenews.com/2026/06/01/north-area-communities-form-alliance-to-fight-proposed-sheriffs-budget-cuts/",
  },
  {
    id: 10,
    title: "Sacramento Juneteenth Festival Kick-off Reception",
    description: "Kick-off reception at the California State Library with Black history exhibits, community awards, and remarks from local leaders.",
    date: "June 17, 2026",
    time: "Evening reception",
    location: "California State Library, Sacramento, CA",
    category: "Celebration",
    ageAppropriate: true,
    isVirtual: false,
    url: "https://sacramentojuneteenthinc.org/calendar-of-events/",
  },
];

export function getFeaturedEvent(): CivicEvent {
  return civicEvents.find((e) => e.featured) ?? civicEvents[0];
}

export function getOtherEvents(): CivicEvent[] {
  return civicEvents.filter((e) => !e.featured);
}

export function getEventStats(referenceDate = new Date("2026-06-11")) {
  const parseDate = (dateStr: string) => {
    const firstPart = dateStr.split("—")[0].split("-")[0].trim();
    return new Date(firstPart);
  };

  const upcoming = civicEvents.filter((e) => parseDate(e.date) >= referenceDate);
  const weekEnd = new Date(referenceDate);
  weekEnd.setDate(weekEnd.getDate() + 7);
  const thisWeek = civicEvents.filter((e) => {
    const d = parseDate(e.date);
    return d >= referenceDate && d <= weekEnd;
  });
  const virtual = civicEvents.filter((e) => e.isVirtual);

  return {
    upcoming: upcoming.length,
    thisWeek: thisWeek.length,
    virtual: virtual.length,
  };
}
