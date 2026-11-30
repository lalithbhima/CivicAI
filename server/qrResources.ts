import { readFileSync, writeFileSync, existsSync, mkdirSync } from "fs";
import { join } from "path";
import type { QRResourceLink } from "@shared/qrParse";

export interface StoredQRResource {
  slug: string;
  title: string;
  description: string;
  prompt: string;
  content: string;
  links: QRResourceLink[];
  createdAt: string;
}

const DATA_DIR = join(process.cwd(), "data");
const DATA_FILE = join(DATA_DIR, "qr-resources.json");

const store = new Map<string, StoredQRResource>();

function persist() {
  try {
    if (!existsSync(DATA_DIR)) mkdirSync(DATA_DIR, { recursive: true });
    writeFileSync(DATA_FILE, JSON.stringify(Array.from(store.values()), null, 2));
  } catch (err) {
    console.error("Could not persist QR resources:", err);
  }
}

function load() {
  try {
    if (!existsSync(DATA_FILE)) return;
    const raw = readFileSync(DATA_FILE, "utf-8");
    const items: StoredQRResource[] = JSON.parse(raw);
    for (const item of items) {
      store.set(item.slug, { ...item, links: item.links || [] });
    }
  } catch (err) {
    console.error("Could not load QR resources:", err);
  }
}

load();

export function saveQRResource(
  data: Omit<StoredQRResource, "slug" | "createdAt"> & { slug?: string }
): StoredQRResource {
  const slug = data.slug || `qr-${Date.now().toString(36)}`;
  const resource: StoredQRResource = {
    slug,
    title: data.title,
    description: data.description,
    prompt: data.prompt,
    content: data.content,
    links: data.links || [],
    createdAt: new Date().toISOString(),
  };
  store.set(slug, resource);
  persist();
  return resource;
}

export function getQRResource(slug: string): StoredQRResource | undefined {
  return store.get(slug);
}

export function listQRResources(): StoredQRResource[] {
  return Array.from(store.values()).sort((a, b) =>
    b.createdAt.localeCompare(a.createdAt)
  );
}
