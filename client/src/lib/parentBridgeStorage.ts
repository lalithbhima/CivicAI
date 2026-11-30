/**
 * Parent bridge — shareable codes with a full progress-report snapshot
 * (stored locally + Firestore so parents can open on another device).
 */

import { doc, getDoc, setDoc, deleteDoc, serverTimestamp } from "firebase/firestore";
import { db } from "@/config/firebase";
import { scopedKey, loadJson, saveJson } from "@/lib/userScopedStorage";
import {
  buildParentReportSnapshot,
  type ParentReportSnapshot,
} from "@/lib/parentReportSnapshot";
import { loadProfile } from "@/lib/userProfile";

export interface ParentShareLink {
  code: string;
  studentName: string;
  uid: string;
  createdAt: string;
  expiresAt: string;
  includeJournal: boolean;
  includeCurriculum: boolean;
  includeCredentials: boolean;
  includeActivity: boolean;
  /** Full report snapshot captured at share time */
  report?: ParentReportSnapshot;
}

export interface ParentViewPayload {
  valid: boolean;
  expired?: boolean;
  studentName?: string;
  gradeLevel?: string;
  createdAt?: string;
  expiresAt?: string;
  curriculum?: {
    percent: number;
    completed: number;
    completedLessons: number;
    total: number;
    summary?: string;
  };
  journal?: {
    count: number;
    entryCount: number;
    recentTitles: string[];
    latestPrompt?: string;
    highlights?: string[];
  };
  credentials?: {
    earned: { id: string; name: string; teacherVerified: boolean; earnedAt?: string }[];
    earnedCount: number;
    names: string[];
    pendingVerify: number;
  };
  portfolioHighlights?: { title: string; kind: string; summary: string }[];
  report?: ParentReportSnapshot;
  message?: string;
}

const USER_LINKS_PREFIX = "civicai-parent-links";
const GLOBAL_INDEX_KEY = "civicai-parent-share-index";

function userLinksKey(uid: string): string {
  return scopedKey(USER_LINKS_PREFIX, uid);
}

type GlobalIndex = Record<string, ParentShareLink>;

function loadIndex(): GlobalIndex {
  const idx = loadJson<GlobalIndex>(GLOBAL_INDEX_KEY, {});
  return idx && typeof idx === "object" ? idx : {};
}

function saveIndex(idx: GlobalIndex): void {
  saveJson(GLOBAL_INDEX_KEY, idx);
}

function makeCode(): string {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let out = "";
  for (let i = 0; i < 8; i++) {
    out += alphabet[Math.floor(Math.random() * alphabet.length)];
  }
  return out;
}

export function createShareLink(
  userId: string | null | undefined,
  opts: {
    studentName: string;
    gradeLevel?: string;
    email?: string;
    locationLabel?: string;
    expiresInDays?: number;
    includeJournal?: boolean;
    includeCurriculum?: boolean;
    includeCredentials?: boolean;
    includeActivity?: boolean;
  },
): ParentShareLink {
  const uid = (userId || "guest").trim() || "guest";
  const now = new Date();
  const expires = new Date(now);
  expires.setDate(expires.getDate() + (opts.expiresInDays ?? 30));

  const profile = loadProfile(uid);
  const gradeLevel = opts.gradeLevel || profile?.gradeLevel || "";

  const report = buildParentReportSnapshot({
    userId: uid,
    studentName: opts.studentName,
    gradeLevel,
    email: opts.email,
    locationLabel: opts.locationLabel,
  });

  // Honor include flags by trimming sections parents opted out of
  if (opts.includeJournal === false) {
    report.journalEntries = [];
    report.overview.journalCount = 0;
  }
  if (opts.includeCredentials === false) {
    report.credentials = [];
    report.overview.credentialCount = 0;
  }
  if (opts.includeActivity === false) {
    report.activities = [];
    report.gradedSeries = [];
    report.categoryCounts = [];
    report.overview.activityCount = 0;
  }
  if (opts.includeCurriculum === false) {
    report.overview.curriculumPercent = 0;
    report.overview.lessonsDone = 0;
    report.recentLessonIds = [];
  }

  const link: ParentShareLink = {
    code: makeCode(),
    studentName: opts.studentName.trim() || "Student",
    uid,
    createdAt: now.toISOString(),
    expiresAt: expires.toISOString(),
    includeJournal: opts.includeJournal ?? true,
    includeCurriculum: opts.includeCurriculum ?? true,
    includeCredentials: opts.includeCredentials ?? true,
    includeActivity: opts.includeActivity ?? true,
    report,
  };

  const userLinks = loadJson<ParentShareLink[]>(userLinksKey(uid), []);
  const nextUser = Array.isArray(userLinks) ? userLinks : [];
  nextUser.unshift(link);
  saveJson(userLinksKey(uid), nextUser);

  const idx = loadIndex();
  idx[link.code] = link;
  saveIndex(idx);

  // Best-effort cloud sync so parents on other devices can load the report
  void publishShareToCloud(link).catch((err) => {
    console.warn("[Parent Bridge] cloud publish failed (local share still works)", err);
  });

  return link;
}

async function publishShareToCloud(link: ParentShareLink): Promise<void> {
  if (!db) return;
  const ref = doc(db, "parentShares", link.code);
  await setDoc(ref, {
    ...link,
    // Firestore rejects undefined; strip via JSON round-trip
    report: JSON.parse(JSON.stringify(link.report || null)),
    updatedAt: serverTimestamp(),
  });
}

export function getShareByCode(code: string): ParentShareLink | null {
  const normalized = (code || "").trim().toUpperCase();
  if (!normalized) return null;
  const idx = loadIndex();
  return idx[normalized] || null;
}

export async function fetchShareByCode(code: string): Promise<ParentShareLink | null> {
  const normalized = (code || "").trim().toUpperCase();
  if (!normalized) return null;

  const local = getShareByCode(normalized);
  if (local?.report) return local;

  if (db) {
    try {
      const snap = await getDoc(doc(db, "parentShares", normalized));
      if (snap.exists()) {
        const data = snap.data() as ParentShareLink;
        // Cache locally for faster reloads
        const idx = loadIndex();
        idx[normalized] = data;
        saveIndex(idx);
        return data;
      }
    } catch (err) {
      console.warn("[Parent Bridge] cloud fetch failed", err);
    }
  }
  return local;
}

export function revokeLink(code: string, userId?: string | null): void {
  const normalized = (code || "").trim().toUpperCase();
  const idx = loadIndex();
  const link = idx[normalized];
  if (link) {
    delete idx[link.code];
    saveIndex(idx);
  }
  const uid = (userId || link?.uid || "guest").trim() || "guest";
  const userLinks = loadJson<ParentShareLink[]>(userLinksKey(uid), []);
  saveJson(
    userLinksKey(uid),
    (Array.isArray(userLinks) ? userLinks : []).filter((l) => l.code !== normalized),
  );
  if (db) {
    void deleteDoc(doc(db, "parentShares", normalized)).catch(() => undefined);
  }
}

export function getUserShareLinks(userId?: string | null): ParentShareLink[] {
  const uid = (userId || "guest").trim() || "guest";
  const list = loadJson<ParentShareLink[]>(userLinksKey(uid), []);
  return Array.isArray(list) ? list : [];
}

function payloadFromLink(link: ParentShareLink): ParentViewPayload {
  if (Date.parse(link.expiresAt) < Date.now()) {
    return {
      valid: false,
      expired: true,
      studentName: link.studentName,
      expiresAt: link.expiresAt,
      message: "This share link has expired.",
    };
  }

  const report = link.report;
  const payload: ParentViewPayload = {
    valid: true,
    studentName: link.studentName,
    gradeLevel: report?.gradeLevel,
    createdAt: link.createdAt,
    expiresAt: link.expiresAt,
    report,
  };

  if (link.includeCurriculum && report) {
    payload.curriculum = {
      percent: report.overview.curriculumPercent,
      completed: report.overview.lessonsDone,
      completedLessons: report.overview.lessonsDone,
      total: report.overview.lessonsTotal,
      summary: `${report.overview.lessonsDone} of ${report.overview.lessonsTotal} lessons complete (${report.overview.curriculumPercent}%).`,
    };
  }

  if (link.includeJournal && report) {
    const recent = report.journalEntries.slice(0, 5);
    payload.journal = {
      count: report.journalEntries.length,
      entryCount: report.journalEntries.length,
      recentTitles: recent.map((e) => (e.prompt || "Journal entry").slice(0, 80)),
      latestPrompt: recent[0]?.prompt,
      highlights: recent.map((e) => (e.content || e.prompt || "").slice(0, 120)).filter(Boolean),
    };
  }

  if (link.includeCredentials && report) {
    payload.credentials = {
      earned: report.credentials.map((c) => ({
        id: c.id,
        name: c.name,
        teacherVerified: c.teacherVerified,
        earnedAt: c.earnedAt,
      })),
      earnedCount: report.credentials.length,
      names: report.credentials.map((c) => c.name),
      pendingVerify: 0,
    };
  }

  if (report?.portfolio?.length) {
    payload.portfolioHighlights = report.portfolio.slice(0, 8).map((i) => ({
      title: i.title,
      kind: i.kind,
      summary: i.summary,
    }));
  }

  return payload;
}

/** Sync payload from local cache (same-device preview). */
export function getParentViewPayload(code: string): ParentViewPayload {
  const link = getShareByCode(code);
  if (!link) {
    return { valid: false, message: "Share link not found." };
  }
  return payloadFromLink(link);
}

/** Preferred loader — checks cloud so parents on other devices get the full report. */
export async function loadParentViewPayload(code: string): Promise<ParentViewPayload> {
  const link = await fetchShareByCode(code);
  if (!link) {
    return {
      valid: false,
      message:
        "Share link not found. Ask the student to create a new Parent Bridge link, then try again.",
    };
  }
  return payloadFromLink(link);
}
