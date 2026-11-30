import QRCode from "qrcode";
import { parseAIResourceResponse, readJsonResponse, sanitizeQRContent } from "@shared/qrParse";
import { enrichQRLinks, enrichAndValidateQRLinks } from "@shared/qrLinkEnrich";
import { generateQrResourceText } from "@/lib/aiClient";
import { getPublicShareUrl, publishResourceToCloud, fetchResourceFromCloud, ensureResourcePublished } from "@/lib/qrCloud";
import { loadQRHistory, saveQRToHistory, mergeQRLists, getQRFromHistory } from "@/lib/qrHistory";
import { apiFetch } from "@/lib/api";

export { getPublicShareUrl };

/** QR code images via QR Server API — encodes the public CIVICAI share URL */
export const QR_SERVER_API = "https://api.qrserver.com/v1/create-qr-code/";

export interface QRResourceLink {
  label: string;
  url: string;
}

export interface QRResource {
  slug: string;
  title: string;
  description: string;
  prompt: string;
  content: string;
  links: QRResourceLink[];
  createdAt: string;
}

export interface QROptions {
  size?: number;
  format?: "png" | "svg";
  color?: string;
  bgcolor?: string;
  ec?: "L" | "M" | "Q" | "H";
  margin?: number;
}

const DEFAULT_OPTIONS: Required<QROptions> = {
  size: 280,
  format: "png",
  color: "1e3a5f",
  bgcolor: "ffffff",
  ec: "M",
  margin: 2,
};

function makeSlug(): string {
  return `qr-${Date.now().toString(36)}`;
}

export function getResourceUrl(slug: string): string {
  return getPublicShareUrl(slug);
}

/** Build QR Server image URL — `data` should be the public share link for AI content + links */
export function buildQrServerImageUrl(data: string, options?: QROptions): string {
  const opts = { ...DEFAULT_OPTIONS, ...options };
  const params = new URLSearchParams({
    size: `${opts.size}x${opts.size}`,
    data,
    color: opts.color.replace("#", ""),
    bgcolor: opts.bgcolor.replace("#", ""),
    margin: String(opts.margin),
    format: opts.format,
  });
  return `${QR_SERVER_API}?${params.toString()}`;
}

async function saveToLocalServer(resource: QRResource): Promise<void> {
  try {
    await apiFetch("/api/qr-resources", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(resource),
    });
  } catch {
    // optional — cloud copy is what matters for sharing
  }
}

export async function getQRImageUrl(data: string, options?: QROptions): Promise<string> {
  return buildQrServerImageUrl(data, options);
}

async function fallbackDataUrl(data: string, options?: QROptions): Promise<string> {
  const opts = { ...DEFAULT_OPTIONS, ...options };
  return QRCode.toDataURL(data, {
    width: opts.size,
    margin: opts.margin,
    errorCorrectionLevel: opts.ec,
    color: {
      dark: `#${opts.color.replace("#", "")}`,
      light: `#${opts.bgcolor.replace("#", "")}`,
    },
  });
}

export async function downloadQRCode(data: string, filename: string, options?: QROptions): Promise<void> {
  const opts = { ...options, size: options?.size ?? 512 };
  let blob: Blob;
  try {
    const res = await fetch(buildQrServerImageUrl(data, opts));
    if (!res.ok) throw new Error("QR Server fetch failed");
    blob = await res.blob();
  } catch {
    const dataUrl = await fallbackDataUrl(data, opts);
    blob = await (await fetch(dataUrl)).blob();
  }
  const blobUrl = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.download = filename.endsWith(".png") ? filename : `${filename}.png`;
  link.href = blobUrl;
  link.click();
  URL.revokeObjectURL(blobUrl);
}

async function resolveLinks(prompt: string, aiLinks: QRResourceLink[]): Promise<QRResourceLink[]> {
  try {
    const res = await apiFetch("/api/qr/validate-links", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prompt, links: aiLinks }),
    });
    if (res.ok) {
      const data = await readJsonResponse<{ links: QRResourceLink[] }>(res);
      if (data.links?.length) return data.links;
    }
  } catch {
    // deployed static site — enrich locally only
  }
  return enrichQRLinks(prompt, aiLinks);
}

export async function generateQRResource(prompt: string): Promise<{ resource: QRResource; scanUrl: string }> {
  const aiText = await generateQrResourceText(prompt);
  const parsed = parseAIResourceResponse(aiText, prompt);
  const links = await resolveLinks(prompt.trim(), parsed.links);
  const resource: QRResource = {
    slug: makeSlug(),
    title: parsed.title,
    description: parsed.description,
    prompt: parsed.prompt,
    content: sanitizeQRContent(parsed.content),
    links,
    createdAt: new Date().toISOString(),
  };

  const scanUrl = await publishResourceToCloud(resource);
  void saveToLocalServer(resource);
  saveQRToHistory(resource);

  return { resource, scanUrl };
}

export async function hydrateQRResource(resource: QRResource): Promise<QRResource> {
  const local = getQRFromHistory(resource.slug);
  const merged: QRResource = {
    ...(local || resource),
    content: sanitizeQRContent((local || resource).content || ""),
    links: enrichQRLinks(
      (local || resource).prompt || (local || resource).title,
      (local?.links || resource.links) || []
    ),
  };

  if (merged.content && merged.title) {
    void ensureResourcePublished(merged);
    return merged;
  }

  const cloud = await fetchResourceFromCloud(resource.slug);
  if (cloud) {
    saveQRToHistory(cloud);
    return cloud;
  }

  return merged;
}

export async function fetchQRResource(slug: string): Promise<QRResource | null> {
  const polish = (r: QRResource): QRResource => ({
    ...r,
    content: sanitizeQRContent(r.content || ""),
    links: enrichQRLinks(r.prompt || r.title, r.links || []),
  });

  const cloud = await fetchResourceFromCloud(slug);
  if (cloud) return polish(cloud);

  try {
    const res = await apiFetch(`/api/qr-resources/${slug}`);
    if (!res.ok) return null;
    const data = await readJsonResponse<{ resource: QRResource }>(res);
    return polish(data.resource);
  } catch {
    return null;
  }
}

export async function fetchAllQRResources(): Promise<QRResource[]> {
  const local = loadQRHistory();

  try {
    const res = await apiFetch("/api/qr-resources");
    if (res.ok) {
      const data = await readJsonResponse<{ resources: QRResource[] }>(res);
      return mergeQRLists(local, data.resources || []);
    }
  } catch {
    // use local history only (works on deployed site)
  }

  return local.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export const QR_API_PROVIDER = "QR Server (api.qrserver.com)";
