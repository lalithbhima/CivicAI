import type { QRResource } from "@/lib/qrCode";

const STORAGE_KEY = "civicai-qr-codes";
const MAX_SAVED = 100;

export function loadQRHistory(): QRResource[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as QRResource[];
    return Array.isArray(parsed)
      ? parsed.map((r) => ({ ...r, links: r.links || [] }))
      : [];
  } catch {
    return [];
  }
}

export function saveQRToHistory(resource: QRResource): QRResource[] {
  const list = loadQRHistory().filter((r) => r.slug !== resource.slug);
  list.unshift({ ...resource, links: resource.links || [] });
  const trimmed = list.slice(0, MAX_SAVED);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(trimmed));
  return trimmed;
}

export function deleteQRFromHistory(slug: string): QRResource[] {
  const list = loadQRHistory().filter((r) => r.slug !== slug);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  return list;
}

export function getQRFromHistory(slug: string): QRResource | undefined {
  return loadQRHistory().find((r) => r.slug === slug);
}

export function mergeQRLists(...lists: QRResource[][]): QRResource[] {
  const map = new Map<string, QRResource>();
  for (const list of lists) {
    for (const r of list) {
      map.set(r.slug, { ...r, links: r.links || [] });
    }
  }
  return Array.from(map.values()).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}
