/**
 * Per-user accessibility preferences + documentElement class toggles.
 */

import { scopedKey, loadJson, saveJson } from "@/lib/userScopedStorage";

export interface AccessibilityPrefs {
  dyslexiaFont: boolean;
  simplifiedReading: boolean;
  highContrast: boolean;
  captionsForVoice: boolean;
  offlinePacksEnabled: boolean;
}

export const DEFAULT_ACCESSIBILITY_PREFS: AccessibilityPrefs = {
  dyslexiaFont: false,
  simplifiedReading: false,
  highContrast: false,
  captionsForVoice: false,
  offlinePacksEnabled: false,
};

const STORAGE_PREFIX = "civicai-a11y-prefs";

const CLASS_MAP: { pref: keyof AccessibilityPrefs; className: string }[] = [
  { pref: "dyslexiaFont", className: "a11y-dyslexia" },
  { pref: "simplifiedReading", className: "a11y-simplified" },
  { pref: "highContrast", className: "a11y-high-contrast" },
  { pref: "captionsForVoice", className: "a11y-captions" },
];

function key(uid?: string | null): string {
  return scopedKey(STORAGE_PREFIX, uid);
}

export function loadAccessibilityPrefs(userId?: string | null): AccessibilityPrefs {
  const raw = loadJson<Partial<AccessibilityPrefs> | null>(key(userId), null);
  return { ...DEFAULT_ACCESSIBILITY_PREFS, ...(raw || {}) };
}

export function saveAccessibilityPrefs(
  prefs: AccessibilityPrefs,
  userId?: string | null,
): void {
  saveJson(key(userId), prefs);
}

export function updateAccessibilityPrefs(
  patch: Partial<AccessibilityPrefs>,
  userId?: string | null,
): AccessibilityPrefs {
  const next = { ...loadAccessibilityPrefs(userId), ...patch };
  saveAccessibilityPrefs(next, userId);
  return next;
}

/** Toggle wire-ready classes on documentElement for CSS hooks. */
export function applyAccessibilityToDocument(prefs: AccessibilityPrefs): void {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  for (const { pref, className } of CLASS_MAP) {
    root.classList.toggle(className, Boolean(prefs[pref]));
  }
  root.dataset.a11yOfflinePacks = prefs.offlinePacksEnabled ? "true" : "false";
}

export function loadAndApplyAccessibilityPrefs(userId?: string | null): AccessibilityPrefs {
  const prefs = loadAccessibilityPrefs(userId);
  applyAccessibilityToDocument(prefs);
  return prefs;
}
