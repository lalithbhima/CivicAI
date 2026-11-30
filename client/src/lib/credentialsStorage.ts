/**
 * Credential badge progress — evidence + AI verification.
 */

import {
  CREDENTIAL_BADGES,
  buildBadgeReviewPrompt,
  type CredentialBadgeDef,
} from "@/data/credentialsData";
import { runAiTool } from "@/lib/aiClient";
import { buildAutoPortfolio } from "@/lib/portfolioStorage";
import { getActivityLog } from "@/lib/activityLog";
import { loadCurriculumProgress } from "@/lib/curriculumProgress";
import { scopedKey, loadJson, saveJson } from "@/lib/userScopedStorage";

export type CredentialVerifyStatus = "none" | "pending" | "verified" | "rejected";

export interface BadgeProgress {
  badgeId: string;
  evidence: string;
  evidenceNote: string;
  evidenceNotes: string[];
  completed: boolean;
  earned: boolean;
  earnedAt?: string;
  /** @deprecated teacher flow removed — kept for stored data compat */
  teacherVerified: boolean;
  pendingVerify: boolean;
  verifyStatus: CredentialVerifyStatus;
  aiVerified: boolean;
  aiFeedback?: string;
  aiScore?: number;
  aiReviewedAt?: string;
}

export interface CredentialsState {
  earned: Record<string, BadgeProgress>;
  badges: Record<string, BadgeProgress>;
  progress: Record<string, BadgeProgress>;
}

export interface AiBadgeReviewResult {
  earned: boolean;
  score: number;
  feedback: string;
  raw: string;
  state: CredentialsState;
}

const STORAGE_PREFIX = "civicai-credentials";

function key(uid?: string | null): string {
  return scopedKey(STORAGE_PREFIX, uid);
}

function emptyProgress(badgeId: string): BadgeProgress {
  return {
    badgeId,
    evidence: "",
    evidenceNote: "",
    evidenceNotes: [],
    completed: false,
    earned: false,
    teacherVerified: false,
    pendingVerify: false,
    verifyStatus: "none",
    aiVerified: false,
  };
}

function normalize(raw: Partial<BadgeProgress> | undefined, badgeId: string): BadgeProgress {
  const base = emptyProgress(badgeId);
  if (!raw) return base;
  const notes = raw.evidenceNotes || [];
  const evidence = raw.evidence || raw.evidenceNote || notes[notes.length - 1] || "";
  const aiVerified = Boolean(raw.aiVerified || (raw.verifyStatus === "verified" && raw.aiFeedback));
  const teacherVerified = Boolean(raw.teacherVerified);
  const verified = aiVerified || teacherVerified || raw.verifyStatus === "verified";
  return {
    ...base,
    ...raw,
    badgeId,
    evidence,
    evidenceNote: raw.evidenceNote || evidence,
    evidenceNotes: notes.length ? notes : evidence ? [evidence] : [],
    completed: Boolean(raw.completed || raw.earned || raw.earnedAt || verified),
    earned: Boolean(raw.earned || raw.completed || raw.earnedAt || verified),
    pendingVerify: Boolean(raw.pendingVerify || raw.verifyStatus === "pending"),
    aiVerified: verified && (aiVerified || teacherVerified),
    verifyStatus:
      raw.verifyStatus ||
      (verified ? "verified" : raw.pendingVerify ? "pending" : "none"),
  };
}

function wrap(map: Record<string, BadgeProgress>): CredentialsState {
  return { earned: map, badges: map, progress: map };
}

function defaultState(): CredentialsState {
  const map: Record<string, BadgeProgress> = {};
  for (const b of CREDENTIAL_BADGES) {
    map[b.id] = emptyProgress(b.id);
  }
  return wrap(map);
}

export function getCredentialsState(userId?: string | null): CredentialsState {
  const raw = loadJson<{
    earned?: Record<string, Partial<BadgeProgress>>;
    badges?: Record<string, Partial<BadgeProgress>>;
    progress?: Record<string, Partial<BadgeProgress>>;
  } | null>(key(userId), null);

  const base = defaultState();
  const source = raw?.earned || raw?.badges || raw?.progress;
  if (!source) return base;

  const map: Record<string, BadgeProgress> = { ...base.earned };
  for (const b of CREDENTIAL_BADGES) {
    if (source[b.id]) map[b.id] = normalize(source[b.id], b.id);
  }
  // Keep any legacy badge ids still in storage
  for (const [id, prog] of Object.entries(source)) {
    if (!map[id]) map[id] = normalize(prog, id);
  }
  return wrap(map);
}

function persist(userId: string | null | undefined, state: CredentialsState): void {
  saveJson(key(userId), { earned: state.earned, badges: state.earned, progress: state.earned });
}

export function getBadgeDefs(): CredentialBadgeDef[] {
  return CREDENTIAL_BADGES;
}

export function markEvidence(
  userId: string | null | undefined,
  badgeId: string,
  note: string,
  completed = false,
): CredentialsState {
  const state = getCredentialsState(userId);
  const cur = state.earned[badgeId] || emptyProgress(badgeId);
  const trimmed = note.trim();
  const notes = trimmed
    ? [...cur.evidenceNotes.filter((n) => n !== trimmed), trimmed]
    : cur.evidenceNotes;
  state.earned[badgeId] = normalize(
    {
      ...cur,
      evidence: trimmed || cur.evidence,
      evidenceNote: trimmed || cur.evidenceNote,
      evidenceNotes: notes,
      completed: completed ? true : cur.completed,
      earned: completed ? cur.earned : cur.earned,
    },
    badgeId,
  );
  const next = wrap(state.earned);
  persist(userId, next);
  return next;
}

function isMinimalEffort(text: string): boolean {
  const t = text.trim();
  if (!t) return true;
  const words = t.split(/\s+/).filter(Boolean);
  if (words.length <= 1) return true;
  if (t.length < 12) return true;
  if (words.length <= 2 && t.length < 25) return true;
  return false;
}

function cleanBadgeFeedback(feedback: string): string {
  return feedback
    .replace(/^(STATUS|VERDICT|SCORE)\s*:\s*.+$/gim, "")
    .replace(/\b\d{1,3}\s*\/\s*100\b/g, "")
    .replace(/\bscore\s*:\s*\d{1,3}\b/gi, "")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function parseAiVerdict(raw: string, evidence: string): { earned: boolean; score: number; feedback: string } {
  const text = raw || "";
  const minimal = isMinimalEffort(evidence);

  const scoreMatch = text.match(/SCORE\s*:\s*(\d{1,3})/i);
  const score = scoreMatch ? Math.min(100, Math.max(0, Number(scoreMatch[1]))) : minimal ? 30 : 100;

  const feedbackMatch = text.match(/FEEDBACK\s*:\s*([\s\S]+)/i);
  let feedback = cleanBadgeFeedback((feedbackMatch?.[1] || text).trim()).slice(0, 1200);

  if (minimal) {
    feedback =
      feedback ||
      "Add a few more sentences about what you learned or did — include a specific example or source.";
    return { earned: false, score: Math.min(score, 40), feedback };
  }

  if (!feedback) {
    feedback = "Great civic work — your evidence shows you engaged with this topic.";
  }

  return { earned: true, score: 100, feedback };
}

export function applyAiVerdict(
  userId: string | null | undefined,
  badgeId: string,
  evidence: string,
  verdict: { earned: boolean; score: number; feedback: string },
): CredentialsState {
  const state = getCredentialsState(userId);
  const cur = state.earned[badgeId] || emptyProgress(badgeId);
  const trimmed = evidence.trim();
  const notes = trimmed
    ? [...cur.evidenceNotes.filter((n) => n !== trimmed), trimmed]
    : cur.evidenceNotes;
  const now = new Date().toISOString();
  state.earned[badgeId] = normalize(
    {
      ...cur,
      evidence: trimmed || cur.evidence,
      evidenceNote: trimmed || cur.evidenceNote,
      evidenceNotes: notes,
      pendingVerify: false,
      aiFeedback: verdict.feedback,
      aiScore: verdict.score,
      aiReviewedAt: now,
      aiVerified: verdict.earned,
      teacherVerified: false,
      verifyStatus: verdict.earned ? "verified" : "rejected",
      completed: verdict.earned ? true : cur.completed,
      earned: verdict.earned,
      earnedAt: verdict.earned ? cur.earnedAt || now : undefined,
    },
    badgeId,
  );
  const next = wrap(state.earned);
  persist(userId, next);
  return next;
}

/** Ask CIVICAI whether the evidence earns this knowledge badge. */
export async function reviewBadgeWithAi(
  userId: string | null | undefined,
  badgeId: string,
  evidence: string,
): Promise<AiBadgeReviewResult> {
  const def = CREDENTIAL_BADGES.find((b) => b.id === badgeId);
  if (!def) {
    throw new Error("Unknown badge");
  }
  const trimmed = evidence.trim();
  if (isMinimalEffort(trimmed)) {
    const feedback =
      "Add a few more sentences about what you learned or did — include a specific example or source.";
    const state = applyAiVerdict(userId, badgeId, trimmed, {
      earned: false,
      score: 30,
      feedback,
    });
    return { earned: false, score: 30, feedback, raw: feedback, state };
  }

  // Mark pending while reviewing
  const pending = getCredentialsState(userId);
  const cur = pending.earned[badgeId] || emptyProgress(badgeId);
  pending.earned[badgeId] = normalize(
    { ...cur, pendingVerify: true, verifyStatus: "pending", evidence: trimmed },
    badgeId,
  );
  persist(userId, wrap(pending.earned));

  const raw = await runAiTool("badge", buildBadgeReviewPrompt(def, trimmed));
  const verdict = parseAiVerdict(raw, trimmed);
  const state = applyAiVerdict(userId, badgeId, trimmed, verdict);
  return { ...verdict, raw, state };
}

/** @deprecated — teacher verify removed; kept as no-op compat */
export function requestVerify(
  userId: string | null | undefined,
  badgeId: string,
): CredentialsState {
  const state = getCredentialsState(userId);
  const cur = state.earned[badgeId] || emptyProgress(badgeId);
  state.earned[badgeId] = normalize(
    { ...cur, pendingVerify: true, verifyStatus: "pending" },
    badgeId,
  );
  const next = wrap(state.earned);
  persist(userId, next);
  return next;
}

/** @deprecated */
export function teacherVerify(
  userId: string | null | undefined,
  badgeId: string,
  verified = true,
): CredentialsState {
  return applyAiVerdict(userId, badgeId, "", {
    earned: verified,
    score: verified ? 100 : 0,
    feedback: verified ? "Legacy teacher verification." : "Not verified.",
  });
}

function markEarned(state: CredentialsState, badgeId: string): void {
  const cur = state.earned[badgeId] || emptyProgress(badgeId);
  if (cur.earned || cur.aiVerified) return;
  const now = new Date().toISOString();
  state.earned[badgeId] = normalize(
    {
      ...cur,
      earned: true,
      completed: true,
      earnedAt: now,
      aiVerified: true,
      verifyStatus: "verified",
      aiFeedback: cur.aiFeedback || "Passed — detected from your CIVICAI activity.",
      aiScore: cur.aiScore ?? 100,
    },
    badgeId,
  );
}

/** Soft hints from portfolio/activity — does not replace AI review for new badges. */
export function checkAutoEarn(userId?: string | null): CredentialsState {
  const state = getCredentialsState(userId);
  const portfolio = buildAutoPortfolio(userId);
  const activity = getActivityLog(userId);
  const curriculum = loadCurriculumProgress();
  const blob = [
    ...portfolio.map((p) => `${p.kind} ${p.title} ${p.summary} ${p.body || ""} ${p.tags.join(" ")}`),
    ...activity.map((a) => `${a.category} ${a.title} ${a.detail}`),
    ...Object.keys(curriculum.completedLessons || {}),
  ]
    .join("\n")
    .toLowerCase();

  if (
    portfolio.some((p) => p.kind === "public-comment") ||
    /public comment|public-comment/.test(blob)
  ) {
    markEarned(state, "public-comment");
  }
  if (/policy research|policy draft|stakeholders/.test(blob)) {
    markEarned(state, "policy-research");
  }
  if (/lcap|local control/.test(blob)) {
    markEarned(state, "lcap-literacy");
  }
  if (/community map|mapping|zip\s*\d{5}/.test(blob)) {
    markEarned(state, "community-mapping");
  }
  if (
    /youth commission|statement of interest/.test(blob) ||
    portfolio.some((p) => p.kind === "playbook")
  ) {
    markEarned(state, "youth-commission");
  }
  if (/media literacy|source confidence|\.gov|\.edu|fact.?check/.test(blob)) {
    markEarned(state, "media-literacy");
  }

  const next = wrap(state.earned);
  persist(userId, next);
  return next;
}

export function getEarnedCredentials(userId?: string | null): BadgeProgress[] {
  return Object.values(getCredentialsState(userId).earned).filter(
    (p) => p.earned || p.completed || p.aiVerified || p.teacherVerified,
  );
}
