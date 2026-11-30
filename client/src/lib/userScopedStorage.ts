/** Shared localStorage helpers keyed by userId (fallback "guest"). */

export function scopedKey(prefix: string, userId?: string | null): string {
  const uid = (userId || "guest").trim() || "guest";
  return `${prefix}-${uid}`;
}

export function loadJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function saveJson(key: string, value: unknown): void {
  localStorage.setItem(key, JSON.stringify(value));
}
