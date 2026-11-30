/**
 * Partner organization hub — verified nonprofit / civic partner posts.
 */

export interface PartnerPost {
  id: string;
  orgName: string;
  verified: true;
  title: string;
  description: string;
  deadline?: string;
  url: string;
  tags: string[];
  zip?: string;
  publishedAt: string;
}

export const partnerOrgPosts: PartnerPost[] = [
  {
    id: "pro-youth-civic-academy-cohort",
    orgName: "PRO Youth and Families",
    verified: true,
    title: "Civic Academy cohort — policy & wellness track",
    description:
      "Join PRO Youth and Families for mentorship, civic skill-building, and community advocacy projects across the Sacramento region.",
    deadline: "2026-09-15",
    url: "https://www.proyouthandfamilies.org",
    tags: ["civic engagement", "mentorship", "Sacramento", "youth"],
    zip: "95814",
    publishedAt: "2026-01-10T16:00:00.000Z",
  },
  {
    id: "pro-youth-volunteer-fair",
    orgName: "PRO Youth and Families",
    verified: true,
    title: "Youth volunteer fair & service matching",
    description:
      "Meet partner nonprofits, pick a service project, and log hours that can support Congressional Award or club requirements.",
    deadline: "2026-02-28",
    url: "https://www.proyouthandfamilies.org",
    tags: ["volunteer", "service", "community"],
    zip: "95817",
    publishedAt: "2026-01-20T18:00:00.000Z",
  },
  {
    id: "pro-youth-parent-night",
    orgName: "PRO Youth and Families",
    verified: true,
    title: "Parent & caregiver civic night",
    description:
      "Learn how families can support student public comments, youth commission applications, and college civic pathways.",
    url: "https://www.proyouthandfamilies.org",
    tags: ["parents", "family engagement", "civic"],
    zip: "95814",
    publishedAt: "2026-02-01T17:00:00.000Z",
  },
  {
    id: "habitat-youth-build-day",
    orgName: "Habitat for Humanity",
    verified: true,
    title: "Youth build / repair day (local affiliate)",
    description:
      "Hands-on volunteering with a local Habitat affiliate. Age minimums vary — ask about youth crew days.",
    deadline: "2026-04-22",
    url: "https://www.habitat.org/volunteer/near-you",
    tags: ["housing", "volunteer", "youth"],
    publishedAt: "2026-02-05T12:00:00.000Z",
  },
  {
    id: "youthbuild-open-house",
    orgName: "YouthBuild USA",
    verified: true,
    title: "YouthBuild open house — construction + education pathways",
    description:
      "Tour programs that combine GED/HS completion support with paid construction training and community housing projects.",
    url: "https://www.youthbuild.org",
    tags: ["housing", "career", "education", "ages 16-24"],
    publishedAt: "2026-01-28T15:00:00.000Z",
  },
  {
    id: "league-women-voters-reg",
    orgName: "League of Women Voters",
    verified: true,
    title: "Voter registration & ballot workshop for new voters",
    description:
      "Nonpartisan help registering to vote, understanding ballots, and finding your polling place or Vote Center.",
    deadline: "2026-05-18",
    url: "https://www.lwv.org",
    tags: ["voting", "registration", "civic education"],
    zip: "95814",
    publishedAt: "2026-03-01T14:00:00.000Z",
  },
  {
    id: "united-way-youth",
    orgName: "United Way",
    verified: true,
    title: "Youth summer opportunity & mentorship board",
    description:
      "Local United Way affiliates post summer internships, mentorship matches, and community grant micro-projects for teens.",
    url: "https://www.unitedway.org",
    tags: ["internship", "mentorship", "summer"],
    publishedAt: "2026-02-12T16:30:00.000Z",
  },
  {
    id: "boys-girls-club-leadership",
    orgName: "Boys & Girls Clubs",
    verified: true,
    title: "Keystone Club leadership & Youth of the Year prep",
    description:
      "Leadership clubs focused on academic success, career prep, and community service — ask your local club about scholarships.",
    url: "https://www.bgca.org",
    tags: ["leadership", "scholarship", "service"],
    zip: "95823",
    publishedAt: "2026-01-15T13:00:00.000Z",
  },
  {
    id: "california-endowment-youth",
    orgName: "The California Endowment",
    verified: true,
    title: "Youth voice & health equity learning resources",
    description:
      "Explore how youth advocacy connects to health equity campaigns and community power-building across California.",
    url: "https://www.calendow.org",
    tags: ["health equity", "advocacy", "California"],
    publishedAt: "2026-02-18T11:00:00.000Z",
  },
  {
    id: "mic-network-youth",
    orgName: "Mobilize / civic partner network",
    verified: true,
    title: "Find local civic events near your ZIP",
    description:
      "Discover town halls, volunteer days, and campaign-adjacent (nonpartisan education) civic events in your area.",
    url: "https://www.mobilize.us",
    tags: ["events", "volunteer", "local"],
    publishedAt: "2026-03-05T10:00:00.000Z",
  },
];

export function getPartnerPosts(): PartnerPost[] {
  return [...partnerOrgPosts].sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
}

export function getPartnerPostsByZip(zip: string): PartnerPost[] {
  const z = zip.trim();
  if (!z) return getPartnerPosts();
  return getPartnerPosts().filter((p) => !p.zip || p.zip === z || p.zip.startsWith(z.slice(0, 3)));
}

export function getPartnerPostsByTag(tag: string): PartnerPost[] {
  const t = tag.toLowerCase().trim();
  return getPartnerPosts().filter((p) => p.tags.some((x) => x.toLowerCase().includes(t)));
}
