/**
 * Default California / youth civic calendar dates for 2026.
 * Seeded into civicCalendarStorage and merged with user events.
 */

export type CivicEventType =
  | "election"
  | "registration"
  | "meeting"
  | "volunteer"
  | "hearing"
  | "deadline"
  | "other";

export interface CivicCalendarSeedEvent {
  id: string;
  title: string;
  date: string;
  time?: string;
  type: CivicEventType;
  location?: string;
  notes?: string;
}

/** Realistic 2026 CA / youth civic dates (examples + common meeting patterns). */
export const civicCalendarSeed: CivicCalendarSeedEvent[] = [
  {
    id: "seed-ca-voter-reg-primary",
    title: "California voter registration deadline (primary)",
    date: "2026-05-18",
    type: "registration",
    location: "California — online or county office",
    notes: "Register or update at vote.ca.gov at least 15 days before the primary. Conditional registration may be available later at your county elections office.",
  },
  {
    id: "seed-ca-primary-2026",
    title: "California Statewide Primary Election",
    date: "2026-06-02",
    type: "election",
    location: "California polling places / vote-by-mail",
    notes: "Statewide primary. Check your county sample ballot and Vote Center hours.",
  },
  {
    id: "seed-ca-voter-reg-general",
    title: "California voter registration deadline (general)",
    date: "2026-10-19",
    type: "registration",
    location: "California — online or county office",
    notes: "Last day to register for the November general election (15 days before Election Day).",
  },
  {
    id: "seed-ca-general-2026",
    title: "California General Election Day",
    date: "2026-11-03",
    type: "election",
    location: "California polling places / vote-by-mail",
    notes: "Federal and statewide general election. Ballots must be postmarked by Election Day if mailing.",
  },
  {
    id: "seed-national-voter-reg-day",
    title: "National Voter Registration Day",
    date: "2026-09-22",
    type: "registration",
    location: "Nationwide",
    notes: "Peer registration drives and school civic clubs often host booths — great day to help classmates register.",
  },
  {
    id: "seed-sac-city-council-jan",
    title: "Sacramento City Council (example meeting)",
    date: "2026-01-13",
    time: "18:00",
    type: "meeting",
    location: "City Hall, Sacramento, CA",
    notes: "Typical Tuesday evening pattern — confirm agenda on the city clerk / Legistar portal before attending.",
  },
  {
    id: "seed-sac-city-council-feb",
    title: "Sacramento City Council (example meeting)",
    date: "2026-02-10",
    time: "18:00",
    type: "meeting",
    location: "City Hall, Sacramento, CA",
    notes: "Public comment usually opens early in the meeting. Prepare a 1–2 minute statement.",
  },
  {
    id: "seed-sac-youth-commission",
    title: "Sacramento Youth Commission (example hearing)",
    date: "2026-03-12",
    time: "17:30",
    type: "hearing",
    location: "Sacramento City Hall / hybrid",
    notes: "Youth commissions often meet monthly. Check application windows for open seats.",
  },
  {
    id: "seed-lcap-hearing-spring",
    title: "School district LCAP public hearing (spring example)",
    date: "2026-05-06",
    time: "18:30",
    type: "hearing",
    location: "Local school district board room",
    notes: "Local Control and Accountability Plan hearings are required before board adoption. Ask your district for the exact date.",
  },
  {
    id: "seed-volunteer-mlk",
    title: "MLK Day of Service — youth volunteer projects",
    date: "2026-01-19",
    type: "volunteer",
    location: "Sacramento region nonprofits",
    notes: "Many civic orgs (including PRO Youth and Families partners) host service days. Sign up early.",
  },
  {
    id: "seed-volunteer-earth-day",
    title: "Earth Day community cleanup (example)",
    date: "2026-04-22",
    type: "volunteer",
    location: "Local parks / watershed groups",
    notes: "Pair environmental service with a short reflection for your Civic Academy portfolio.",
  },
  {
    id: "seed-fafsa-priority",
    title: "FAFSA / financial aid priority reminder",
    date: "2026-03-02",
    type: "deadline",
    location: "Online — studentaid.gov",
    notes: "California and many colleges use early spring priority dates. Confirm your campus deadline.",
  },
  {
    id: "seed-constitution-day",
    title: "Constitution Day & Citizenship Day",
    date: "2026-09-17",
    type: "other",
    location: "Schools & civic centers nationwide",
    notes: "Great day for classroom debates, Constitution archives.gov reading, or a public-comment practice session.",
  },
  {
    id: "seed-ca-youth-day-capitol",
    title: "California Youth Day at the Capitol (example)",
    date: "2026-04-15",
    time: "09:00",
    type: "meeting",
    location: "California State Capitol, Sacramento",
    notes: "Illustrative date — check Assembly / youth advocacy coalition calendars for the official 2026 schedule.",
  },
];
