/**
 * Resolve ZIP → congressional district using Census Geocoder, then Gemini flash-lite fallback.
 */

import { callGemini } from "./geminiClient";
import { resolveGeminiApiKey } from "./geminiCredentials";

export interface ZipDistrictResult {
  stateCode: string;
  congressionalDistrict: number | null;
  regionLabel: string;
  source: "census" | "gemini" | "unknown";
}

function geminiKey(): string {
  const vite =
    typeof import.meta !== "undefined" && import.meta.env
      ? (import.meta.env.VITE_GEMINI_API_KEY as string | undefined)
      : undefined;
  return resolveGeminiApiKey(vite || (typeof process !== "undefined" ? process.env.GEMINI_API_KEY : undefined));
}

function parseDistrictFromGeographies(geographies: Record<string, unknown[]>): number | null {
  for (const [key, arr] of Object.entries(geographies)) {
    if (!key.toLowerCase().includes("congressional")) continue;
    const geo = arr?.[0] as { BASENAME?: string; CD119?: string; CD118?: string } | undefined;
    const raw = geo?.BASENAME || geo?.CD119 || geo?.CD118;
    if (raw) {
      const n = parseInt(String(raw).replace(/\D/g, ""), 10);
      if (!Number.isNaN(n)) return n;
    }
  }
  return null;
}

/** Census Bureau geocoder — free, no API key */
export async function lookupDistrictViaCensus(
  zip: string,
  city: string,
  stateCode: string
): Promise<ZipDistrictResult | null> {
  const attempts = [
    `https://geocoding.geo.census.gov/geocoder/geographies/onelineaddress?address=${encodeURIComponent(`${zip}, ${city}, ${stateCode}`)}&benchmark=Public_AR_Current&vintage=Current_Current&format=json`,
    `https://geocoding.geo.census.gov/geocoder/geographies/address?street=&city=${encodeURIComponent(city)}&state=${stateCode}&zip=${zip}&benchmark=Public_AR_Current&vintage=Current_Current&format=json`,
  ];

  for (const url of attempts) {
    try {
      const res = await fetch(url, { signal: AbortSignal.timeout(12000) });
      if (!res.ok) continue;
      const data = (await res.json()) as {
        result?: { addressMatches?: Array<{ geographies?: Record<string, unknown[]> }> };
      };
      const geographies = data.result?.addressMatches?.[0]?.geographies;
      if (!geographies) continue;
      const district = parseDistrictFromGeographies(geographies as Record<string, unknown[]>);
      if (district !== null) {
        const cdName = Object.values(geographies)
          .flat()
          .find((g) => (g as { NAME?: string }).NAME?.includes("Congressional")) as { NAME?: string } | undefined;
        return {
          stateCode,
          congressionalDistrict: district,
          regionLabel: cdName?.NAME || `${stateCode} Congressional District ${district}`,
          source: "census",
        };
      }
    } catch {
      continue;
    }
  }
  return null;
}

/** Gemini flash-lite — only when Census cannot resolve district */
export async function lookupDistrictViaGemini(
  zip: string,
  city: string,
  stateCode: string
): Promise<ZipDistrictResult | null> {
  const key = geminiKey();
  if (!key) return null;

  const prompt = `ZIP ${zip}, ${city}, ${stateCode}. For the 119th US Congress, which single House congressional district number serves this ZIP? Reply ONLY valid JSON, no markdown:
{"congressionalDistrict":3,"regionLabel":"short description of cities/counties in this district","confidence":"high|medium|low"}`;

  const raw = await callGemini({
    apiKey: key,
    systemPrompt:
      "You answer US civic geography questions accurately. Output only JSON. congressionalDistrict must be an integer.",
    userMessage: prompt,
  });

  if (!raw) return null;

  try {
    const jsonMatch = raw.match(/\{[\s\S]*\}/);
    if (!jsonMatch) return null;
    const parsed = JSON.parse(jsonMatch[0]) as {
      congressionalDistrict?: number;
      regionLabel?: string;
      confidence?: string;
    };
    const district = parsed.congressionalDistrict;
    if (typeof district !== "number" || district < 0) return null;
    return {
      stateCode,
      congressionalDistrict: district,
      regionLabel:
        (parsed.regionLabel || `${stateCode} District ${district}`) +
        (parsed.confidence === "low" ? " (estimated)" : ""),
      source: "gemini",
    };
  } catch {
    return null;
  }
}

export async function resolveZipDistrict(
  zip: string,
  city: string,
  stateCode: string
): Promise<ZipDistrictResult> {
  const census = await lookupDistrictViaCensus(zip, city, stateCode);
  if (census) return census;

  const gemini = await lookupDistrictViaGemini(zip, city, stateCode);
  if (gemini) return gemini;

  return {
    stateCode,
    congressionalDistrict: null,
    regionLabel: `${city}, ${stateCode} ${zip}`,
    source: "unknown",
  };
}
