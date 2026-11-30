export type CivicEventCategory = "Community" | "Education" | "Celebration" | "Volunteer";

export interface FilteredCivicEvent {
  id: string;
  title: string;
  description: string;
  date: string;
  /** YYYY-MM-DD when known (for calendar / reminders) */
  dateIso?: string;
  time: string;
  location: string;
  category: CivicEventCategory;
  url?: string;
  isVirtual: boolean;
  ageAppropriate: boolean;
  source: "legistar" | "civiq";
}
