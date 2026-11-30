/**
 * Shared fetch helper — always talks to the CIVICAI Express API.
 */

import { readJsonResponse } from "@shared/qrParse";

const API_PORTS = [5001, 5000, 5002, 5173];

let resolvedApiBase: string | null = null;

function sameOriginBase(): string {
  if (typeof window === "undefined") return "";
  return window.location.origin;
}

function configuredBase(): string | null {
  const envBase = import.meta.env.VITE_API_URL;
  if (typeof envBase === "string" && envBase.trim()) {
    return envBase.replace(/\/$/, "");
  }
  return null;
}

async function probeApiBase(base: string): Promise<boolean> {
  try {
    const health = await fetch(`${base}/api/health`, { signal: AbortSignal.timeout(2000) });
    if (health.ok) {
      const ct = health.headers.get("content-type") || "";
      if (ct.includes("application/json")) {
        const data = (await health.json()) as { ok?: boolean; features?: { qr?: boolean } };
        return Boolean(data.ok && data.features?.qr);
      }
    }
  } catch {
    // try fallback probe below
  }

  try {
    const res = await fetch(`${base}/api/qr-resources`, { signal: AbortSignal.timeout(2000) });
    const ct = res.headers.get("content-type") || "";
    return res.ok && ct.includes("application/json");
  } catch {
    return false;
  }
}

export async function resolveApiBase(): Promise<string> {
  if (resolvedApiBase) return resolvedApiBase;

  const configured = configuredBase();
  if (configured && (await probeApiBase(configured))) {
    resolvedApiBase = configured;
    return configured;
  }

  const origin = sameOriginBase();
  if (origin && (await probeApiBase(origin))) {
    resolvedApiBase = origin;
    return origin;
  }

  const host = typeof window !== "undefined" ? window.location.hostname || "localhost" : "localhost";
  for (const port of API_PORTS) {
    const candidate = `http://${host}:${port}`;
    if (candidate === origin) continue;
    if (await probeApiBase(candidate)) {
      resolvedApiBase = candidate;
      return candidate;
    }
  }

  return origin;
}

export async function apiFetch(path: string, init?: RequestInit): Promise<Response> {
  const base = await resolveApiBase();
  return fetch(`${base}${path}`, init);
}

export function resetApiBaseCache() {
  resolvedApiBase = null;
}
