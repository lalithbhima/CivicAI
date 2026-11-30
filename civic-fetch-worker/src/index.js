/**
 * CIVICAI civic fetch proxy — bypass browser CORS for official .gov roster pages.
 * Deploy: npm run deploy:civic-fetch-worker
 */
const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

const UA =
  "Mozilla/5.0 (compatible; CivicAI/1.0; +https://civicai-31f76.web.app; civic-education)";

const BLOCKED_HOSTS = /^(localhost|127\.|10\.|192\.168\.|169\.254\.|0\.0\.0\.0)/i;

export default {
  async fetch(request) {
    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: CORS });
    }
    if (request.method !== "GET") {
      return new Response("GET only", { status: 405, headers: CORS });
    }

    const url = new URL(request.url);
    const target = url.searchParams.get("url");
    if (!target) {
      return new Response(JSON.stringify({ error: "url query param required" }), {
        status: 400,
        headers: { ...CORS, "Content-Type": "application/json" },
      });
    }

    let parsed;
    try {
      parsed = new URL(target);
    } catch {
      return new Response(JSON.stringify({ error: "invalid url" }), {
        status: 400,
        headers: { ...CORS, "Content-Type": "application/json" },
      });
    }

    if (!/^https?:$/i.test(parsed.protocol)) {
      return new Response(JSON.stringify({ error: "http(s) only" }), {
        status: 403,
        headers: { ...CORS, "Content-Type": "application/json" },
      });
    }

    if (BLOCKED_HOSTS.test(parsed.hostname)) {
      return new Response(JSON.stringify({ error: "host blocked" }), {
        status: 403,
        headers: { ...CORS, "Content-Type": "application/json" },
      });
    }

    try {
      const upstream = await fetch(parsed.toString(), {
        headers: {
          "User-Agent": UA,
          Accept: "text/html,application/xhtml+xml,application/json,*/*",
        },
        redirect: "follow",
      });
      const body = await upstream.text();
      const contentType = upstream.headers.get("content-type") || "text/plain; charset=utf-8";
      return new Response(body, {
        status: upstream.status,
        headers: { ...CORS, "Content-Type": contentType },
      });
    } catch (err) {
      return new Response(JSON.stringify({ error: String(err?.message || err) }), {
        status: 502,
        headers: { ...CORS, "Content-Type": "application/json" },
      });
    }
  },
};
