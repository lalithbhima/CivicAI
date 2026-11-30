import { doc, getDoc, setDoc } from "firebase/firestore";
import { db, isFirestoreConfigured } from "@/config/firebase";
import type { QRResource, QRResourceLink } from "@/lib/qrCode";

const PUBLIC_BASE =
  (import.meta.env.VITE_PUBLIC_APP_URL as string | undefined)?.replace(/\/$/, "") ||
  "https://civicai-31f76.web.app";

export function getPublicShareUrl(slug: string): string {
  return `${PUBLIC_BASE}/r/?id=${encodeURIComponent(slug)}`;
}

export function isPublicShareConfigured(): boolean {
  return isFirestoreConfigured;
}

interface CloudQRDoc {
  slug: string;
  title: string;
  description: string;
  prompt: string;
  content: string;
  links: QRResourceLink[];
  createdAt: string;
}

async function saveToFirestore(resource: CloudQRDoc): Promise<void> {
  if (!db) {
    throw new Error("Firestore is not configured.");
  }
  await setDoc(doc(db, "qrResources", resource.slug), resource, { merge: true });
}

function toCloudDoc(resource: Omit<QRResource, "createdAt"> & { createdAt?: string }): CloudQRDoc {
  return {
    slug: resource.slug,
    title: resource.title,
    description: resource.description || "",
    prompt: resource.prompt || "",
    content: resource.content,
    links: resource.links || [],
    createdAt: resource.createdAt || new Date().toISOString(),
  };
}

/** Re-publish a saved resource so its QR scan link stays active in Firestore */
export async function ensureResourcePublished(resource: QRResource): Promise<void> {
  if (!db || !resource.slug || !resource.content) return;
  try {
    await saveToFirestore(toCloudDoc(resource));
  } catch (err) {
    console.warn("Could not sync QR resource to cloud:", err);
  }
}

export async function publishResourceToCloud(
  resource: Omit<QRResource, "createdAt"> & { createdAt?: string }
): Promise<string> {
  if (!isFirestoreConfigured) {
    throw new Error("Firebase is not configured.");
  }

  const payload = toCloudDoc(resource);

  try {
    await saveToFirestore(payload);
    return getPublicShareUrl(resource.slug);
  } catch (err) {
    const hint =
      " Enable Firestore (free) in Firebase Console, then run: firebase deploy --only firestore:rules,hosting --project civicai-31f76";
    throw new Error((err instanceof Error ? err.message : "Could not publish resource") + hint);
  }
}

export async function fetchResourceFromCloud(slug: string): Promise<QRResource | null> {
  if (!db) return null;
  try {
    const snap = await getDoc(doc(db, "qrResources", slug));
    if (!snap.exists()) return null;
    const data = snap.data() as CloudQRDoc;
    return {
      slug: data.slug || slug,
      title: data.title,
      description: data.description || "",
      prompt: data.prompt || "",
      content: data.content,
      links: data.links || [],
      createdAt: data.createdAt || new Date().toISOString(),
    };
  } catch {
    return null;
  }
}
