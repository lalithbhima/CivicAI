/**
 * CIV.IQ public API — free, no API key, MIT license.
 * Docs: https://civdotiq.org/docs/api
 */

import type { CivicEventCategory, FilteredCivicEvent } from "./civicEventsTypes";

export type { FilteredCivicEvent } from "./civicEventsTypes";
import { stateNameFromCode } from "./usStates";

export const CIVIQ_API_BASE = "https://civdotiq.org/api";

export interface CiviqStateBill {
  id: string;
  billNumber: string;
  title: string;
  summary?: string;
  chamber: string;
  status: string;
  sponsor?: { name: string; party?: string; district?: string };
  introducedDate?: string;
  lastActionDate?: string;
  lastAction?: string;
}

export interface CiviqStateBillsResponse {
  state: string;
  stateName: string;
  session?: string;
  bills: CiviqStateBill[];
  totalCount?: number;
  lastUpdated?: string;
}

export interface CiviqFederalBill {
  congress: number;
  number: string;
  type: string;
  title: string;
  originChamber?: string;
  updateDate?: string;
  latestAction?: { actionDate?: string; text?: string };
  url?: string;
}

export interface CiviqFederalBillsResponse {
  data: CiviqFederalBill[];
  pagination?: { total: number; limit: number; offset: number; hasMore: boolean };
}

function formatDisplayDate(iso?: string): string {
  if (!iso) return "Date TBD";
  const d = new Date(`${iso}T12:00:00`);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function chamberLabel(chamber: string, stateCode: string): string {
  const state = stateNameFromCode(stateCode);
  if (chamber === "upper") return `${state} State Senate`;
  if (chamber === "lower") return `${state} State Assembly`;
  return `${state} Legislature`;
}

function statusTime(status: string, lastAction?: string): string {
  const action = lastAction?.trim();
  if (action && action.length <= 80) return action;
  return status.replace(/_/g, " ");
}

function openStatesBillUrl(billId: string): string {
  return `https://openstates.org/bills/${billId}/`;
}

function federalBillId(bill: CiviqFederalBill): string {
  return `${bill.congress}-${bill.type.toLowerCase()}-${bill.number}`;
}

function sortKey(iso?: string): number {
  if (!iso) return 0;
  const t = new Date(`${iso}T12:00:00`).getTime();
  return Number.isNaN(t) ? 0 : t;
}

export function stateBillToCivicEvent(bill: CiviqStateBill, stateCode: string): FilteredCivicEvent {
  const dateIso = bill.lastActionDate || bill.introducedDate;
  const sponsor = bill.sponsor?.name ? `Sponsor: ${bill.sponsor.name}` : "";
  const description = [bill.summary || bill.title, bill.lastAction, sponsor].filter(Boolean).join(" · ");

  return {
    id: `state-${bill.id}`,
    title: `${stateCode} ${bill.billNumber}: ${bill.title}`,
    description,
    date: formatDisplayDate(dateIso),
    time: statusTime(bill.status, bill.lastAction),
    location: chamberLabel(bill.chamber, stateCode),
    category: "Education" satisfies CivicEventCategory,
    url: openStatesBillUrl(bill.id),
    isVirtual: true,
    ageAppropriate: true,
    source: "civiq",
  };
}

export function federalBillToCivicEvent(bill: CiviqFederalBill): FilteredCivicEvent {
  const type = bill.type.toUpperCase();
  const label = `${type} ${bill.number}`;
  const dateIso = bill.latestAction?.actionDate || bill.updateDate;
  const description = [bill.title, bill.latestAction?.text].filter(Boolean).join(" · ");

  return {
    id: `federal-${federalBillId(bill)}`,
    title: `${label}: ${bill.title}`,
    description,
    date: formatDisplayDate(dateIso),
    time: bill.latestAction?.text?.slice(0, 80) || "Congressional activity",
    location: bill.originChamber ? `U.S. ${bill.originChamber}` : "U.S. Congress",
    category: "Education",
    url: bill.url || `https://civdotiq.org/bill/${federalBillId(bill)}`,
    isVirtual: true,
    ageAppropriate: true,
    source: "civiq",
  };
}

export function mergeCivicActivityEvents(
  stateBills: CiviqStateBill[],
  federalBills: CiviqFederalBill[],
  stateCode: string,
  maxItems = 24,
): FilteredCivicEvent[] {
  const combined = [
    ...stateBills.map((b) => ({ event: stateBillToCivicEvent(b, stateCode), sort: sortKey(b.lastActionDate || b.introducedDate) })),
    ...federalBills.map((b) => ({
      event: federalBillToCivicEvent(b),
      sort: sortKey(b.latestAction?.actionDate || b.updateDate),
    })),
  ];
  combined.sort((a, b) => b.sort - a.sort);
  return combined.slice(0, maxItems).map((x) => x.event);
}

async function civiqFetch<T>(path: string): Promise<T> {
  const url = path.startsWith("http") ? path : `${CIVIQ_API_BASE}${path}`;
  const res = await fetch(url);
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`CIV.IQ ${res.status}: ${text.slice(0, 120) || res.statusText}`);
  }
  return res.json() as Promise<T>;
}

export async function fetchStateBills(stateCode: string, limit = 12): Promise<CiviqStateBillsResponse> {
  const state = stateCode.toUpperCase().slice(0, 2);
  return civiqFetch<CiviqStateBillsResponse>(`/state-bills/${state}?limit=${limit}`);
}

export async function fetchFederalBills(limit = 8): Promise<CiviqFederalBillsResponse> {
  return civiqFetch<CiviqFederalBillsResponse>(`/v1/bills?limit=${limit}&sort=updateDate+desc`);
}

export async function fetchCivicActivityNearLocation(
  stateCode: string,
  options?: { stateBillLimit?: number; federalBillLimit?: number; maxItems?: number },
): Promise<FilteredCivicEvent[]> {
  const state = stateCode.toUpperCase().slice(0, 2);
  const stateLimit = options?.stateBillLimit ?? 12;
  const federalLimit = options?.federalBillLimit ?? 8;

  const [stateRes, federalRes] = await Promise.all([
    fetchStateBills(state, stateLimit),
    fetchFederalBills(federalLimit),
  ]);

  return mergeCivicActivityEvents(
    stateRes.bills || [],
    federalRes.data || [],
    state,
    options?.maxItems ?? 24,
  );
}
