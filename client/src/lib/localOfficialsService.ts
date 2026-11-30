/**
 * Client wrapper for local / school-board officials.
 *
 * Production Firebase hosting is static (no Blaze Cloud Functions on this project),
 * so the browser path is primary: CA Officials Pack JSON + live Wikipedia / Ballotpedia /
 * Census / OpenStates. Never uses Gemini for officials (no API credit burn).
 */

import {
  officialsForScope,
  type LocalOfficial,
  type LocalOfficialScope,
  type LocalOfficialsResult,
} from "@shared/localOfficialsLookup";
import type { Official } from "@/data/regionData";

export type { LocalOfficial, LocalOfficialScope, LocalOfficialsResult };

const CLOUD_LOCAL_OFFICIALS_URL =
  "https://us-central1-civicai-31f76.cloudfunctions.net/localOfficials";

export function toOfficialCard(o: LocalOfficial & { verifiedAt?: string; sourceUrl?: string }): Official {
  const verified = o.verifiedAt;
  const sourceBit = o.source ? `Source: ${o.source}` : "";
  const verifiedBit = verified
    ? `Verified ${new Date(verified).toLocaleDateString()}`
    : "";
  const meta = [verifiedBit, sourceBit].filter(Boolean).join(" · ");

  return {
    id: o.id,
    name: o.name,
    title: o.title,
    office: o.office,
    level: o.level,
    phone: o.phone || "See website",
    email: o.email,
    address: o.address,
    party: o.party,
    termEnd: meta || o.termEnd || "Current term",
    photo: o.photo,
    website: o.website || o.sourceUrl,
    imageUrl: o.imageUrl,
    regionLabel: o.regionLabel,
  };
}

async function tryProxy(url: string, timeoutMs = 2500): Promise<LocalOfficialsResult | null> {
  try {
    const res = await fetch(url, {
      signal: AbortSignal.timeout(timeoutMs),
      cache: "no-store",
    });
    const ct = res.headers.get("content-type") || "";
    if (!res.ok || !ct.includes("application/json")) return null;
    const data = (await res.json()) as LocalOfficialsResult & { error?: string };
    if (!data?.officials?.length || data.error) return null;
    return data;
  } catch {
    return null;
  }
}

export async function fetchLocalOfficialsBundle(addressQuery: string): Promise<LocalOfficialsResult> {
  const q = addressQuery.trim();
  if (q.length < 3) throw new Error("Enter a city or street address first.");

  const qs = `address=${encodeURIComponent(q)}`;

  // Optional accelerators — fail fast on static hosting (no /api, no Blaze function).
  if (typeof window !== "undefined" && window.location?.origin) {
    const origin = window.location.origin;
    const isStaticHost = /web\.app|firebaseapp\.com/i.test(origin);
    if (!isStaticHost) {
      const sameOrigin = await tryProxy(`${origin}/api/local-officials?${qs}`, 4000);
      if (sameOrigin) return sameOrigin;
    }
  }
  // Cloud Function often missing without Blaze — don't burn 25s waiting.
  const cloud = await tryProxy(`${CLOUD_LOCAL_OFFICIALS_URL}?${qs}`, 2000);
  if (cloud) return cloud;

  const { lookupLocalOfficialsInBrowser } = await import("@shared/localOfficialsBrowser");
  return lookupLocalOfficialsInBrowser(q);
}

export function pickOfficials(
  bundle: LocalOfficialsResult | null,
  scope: LocalOfficialScope,
): Official[] {
  return officialsForScope(bundle, scope).map(toOfficialCard);
}
