import "dotenv/config";
import express, { type Request, Response, NextFunction } from "express";
import os from "os";
import { registerRoutes } from "./routes";
import { setupVite, serveStatic, log } from "./vite";
import axios from "axios";
import QRCode from "qrcode";
import { chatWithAI, AI_SYSTEM_PROMPTS } from "./ai";
import {
  saveQRResource,
  getQRResource,
  listQRResources,
} from "./qrResources";
import { parseAIResourceResponse, sanitizeQRContent } from "@shared/qrParse";
import { enrichAndValidateQRLinks } from "@shared/qrLinkEnrich";
import {
  getCurrentCongress,
  getMemberDetail,
  listMembers,
  listCommittees,
  fetchAllCurrentMembers,
} from "@shared/congressApi";
import { listElections, queryDivisionsByAddress, queryVoterInfo } from "@shared/civicApi";
import { fetchNearbyLegistarMeetings } from "@shared/legistarApi";
import { searchHudHousingNearAddress } from "@shared/housingHudApi";

const QR_API_UPSTREAM = "https://qrcode.fun/api/qr-image";

function getLanOrigin(port: number): string | undefined {
  const nets = os.networkInterfaces();
  for (const name of Object.keys(nets)) {
    for (const net of nets[name] || []) {
      if (net.family === "IPv4" && !net.internal) {
        return `http://${net.address}:${port}`;
      }
    }
  }
  return undefined;
}

function buildScanUrls(req: Request, slug?: string) {
  const port = parseInt(process.env.PORT || "5000", 10);
  const resourceSlug = slug || "";
  const path = resourceSlug ? `/resource/${resourceSlug}` : "";

  if (process.env.PUBLIC_APP_URL) {
    const base = process.env.PUBLIC_APP_URL.replace(/\/$/, "");
    return { scanUrl: `${base}${path}`, lanScanUrl: undefined };
  }

  const origin = req.headers.origin || `${req.protocol}://${req.get("host")}`;
  const scanUrl = `${origin}${path}`;
  const lanOrigin = getLanOrigin(port);
  const lanScanUrl =
    lanOrigin && (origin.includes("localhost") || origin.includes("127.0.0.1"))
      ? `${lanOrigin}${path}`
      : undefined;

  return { scanUrl, lanScanUrl };
}

const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

if (app.get("env") === "development") {
  app.use((req, res, next) => {
    const origin = req.headers.origin;
    if (origin && /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin)) {
      res.setHeader("Access-Control-Allow-Origin", origin);
      res.setHeader("Access-Control-Allow-Methods", "GET,POST,PUT,PATCH,DELETE,OPTIONS");
      res.setHeader("Access-Control-Allow-Headers", "Content-Type");
    }
    if (req.method === "OPTIONS") {
      return res.sendStatus(204);
    }
    next();
  });
}

app.use((req, res, next) => {
  const start = Date.now();
  const path = req.path;
  let capturedJsonResponse: Record<string, any> | undefined = undefined;

  const originalResJson = res.json;
  res.json = function (bodyJson, ...args) {
    capturedJsonResponse = bodyJson;
    return originalResJson.apply(res, [bodyJson, ...args]);
  };

  res.on("finish", () => {
    const duration = Date.now() - start;
    if (path.startsWith("/api")) {
      let logLine = `${req.method} ${path} ${res.statusCode} in ${duration}ms`;
      if (capturedJsonResponse) {
        logLine += ` :: ${JSON.stringify(capturedJsonResponse)}`;
      }

      if (logLine.length > 80) {
        logLine = logLine.slice(0, 79) + "…";
      }

      log(logLine);
    }
  });

  next();
});

app.get("/api/health", (_req: Request, res: Response) => {
  res.json({ ok: true, features: { qr: true, ai: true, tts: true } });
});

/** FreeTTS neural TTS (Jenny) — https://freetts.org/developers */
app.get("/api/tts", async (req: Request, res: Response) => {
  try {
    const text = String(req.query.text || "")
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, 1000);
    const voice = String(req.query.voice || "en-US-JennyNeural").slice(0, 80);
    if (!text) {
      res.status(400).json({ error: "text required" });
      return;
    }

    const { synthesizeFreeTts } = await import("./freetts");
    const buf = await synthesizeFreeTts(text, voice);

    res.setHeader("Content-Type", "audio/mpeg");
    res.setHeader("Cache-Control", "public, max-age=600");
    res.setHeader("X-CIVICAI-TTS", `freetts:${voice}`);
    res.status(200).send(buf);
  } catch (err) {
    const msg = err instanceof Error ? err.message : "TTS failed";
    console.error("[api/tts]", msg);
    res.status(500).json({ error: msg });
  }
});

app.post("/api/tts", async (req: Request, res: Response) => {
  try {
    const text = String(req.body?.text || "")
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, 1000);
    const voice = String(req.body?.voice || "en-US-JennyNeural").slice(0, 80);
    if (!text) {
      res.status(400).json({ error: "text required" });
      return;
    }
    const { synthesizeFreeTts } = await import("./freetts");
    const buf = await synthesizeFreeTts(text, voice);
    res.setHeader("Content-Type", "audio/mpeg");
    res.setHeader("Cache-Control", "public, max-age=600");
    res.setHeader("X-CIVICAI-TTS", `freetts:${voice}`);
    res.status(200).send(buf);
  } catch (err) {
    const msg = err instanceof Error ? err.message : "TTS failed";
    console.error("[api/tts]", msg);
    res.status(500).json({ error: msg });
  }
});

app.post("/api/ai-assistant", async (req: Request, res: Response) => {
  try {
    const userMessage = req.body.message || "Hello!";
    const tool = (req.body.tool as string) || "chat";
    const systemPrompt = AI_SYSTEM_PROMPTS[tool] || AI_SYSTEM_PROMPTS.chat;

    const reply = await chatWithAI(systemPrompt, userMessage);
    res.json({ reply });
  } catch (err: any) {
    console.error("AI ERROR:", err?.response?.data || err?.message || err);
    let message = "Sorry, there was an error getting a response from the AI.";
    if (err?.message?.includes("API key")) {
      message = "AI is not configured yet. Add your Gemini API key (GEMINI_API_KEY) in config.";
    } else if (err?.code === "ECONNABORTED" || err?.message?.includes("timeout")) {
      message = "The AI took too long to respond. Please try again with a shorter topic.";
    } else if (err?.message) {
      message = err.message;
    }
    res.status(500).json({ reply: message });
  }
});

app.post("/api/grants/search", async (req: Request, res: Response) => {
  try {
    const keyword = req.body.keyword || "youth civic engagement";
    const { data } = await axios.post(
      "https://api.grants.gov/v1/api/search2",
      {
        keyword,
        oppStatuses: "posted",
        rows: 10,
      },
      {
        headers: { "Content-Type": "application/json" },
        timeout: 15000,
      }
    );

    const opportunities = data?.data?.oppHits || data?.oppHits || [];
    const results = (Array.isArray(opportunities) ? opportunities : []).slice(0, 10).map((opp: Record<string, string>) => ({
      title: opp.oppTitle || opp.title || "Untitled Opportunity",
      agency: opp.agencyName || opp.agency || "Federal Agency",
      description: (opp.oppDescription || opp.description || "").slice(0, 300),
      url: opp.oppId
        ? `https://www.grants.gov/search-results-detail/${opp.oppId}`
        : "https://www.grants.gov",
      source: "Grants.gov",
    }));

    res.json({ results });
  } catch (error: any) {
    console.error("Grants.gov ERROR:", error?.response?.data || error?.message || error);
    res.status(500).json({ error: "Could not search Grants.gov. Try the curated listings instead.", results: [] });
  }
});

app.get("/api/qr-image", async (req: Request, res: Response) => {
  try {
    const data = req.query.data as string;
    if (!data || typeof data !== "string") {
      return res.status(400).send("Missing required query parameter: data");
    }

    const size = Math.min(Math.max(parseInt(String(req.query.size || "280"), 10) || 280, 50), 1000);
    const color = String(req.query.color || "1e3a5f").replace("#", "");
    const bgcolor = String(req.query.bgcolor || "ffffff").replace("#", "");

    const allowed = ["data", "size", "format", "ec", "margin", "color", "bgcolor"];
    const params = new URLSearchParams();
    for (const key of allowed) {
      const val = req.query[key];
      if (typeof val === "string") params.set(key, val);
    }
    if (!params.has("data")) params.set("data", data);

    try {
      const upstream = `${QR_API_UPSTREAM}?${params.toString()}`;
      const { data: imageBuffer, headers } = await axios.get<ArrayBuffer>(upstream, {
        responseType: "arraybuffer",
        timeout: 15000,
      });
      const format = (req.query.format as string) || "png";
      res.set("Content-Type", headers["content-type"] || (format === "svg" ? "image/svg+xml" : "image/png"));
      res.set("Cache-Control", "public, max-age=31536000, immutable");
      res.set("Access-Control-Allow-Origin", "*");
      return res.send(Buffer.from(imageBuffer));
    } catch (upstreamErr) {
      console.warn("QR upstream failed, using local generator:", upstreamErr);
      const png = await QRCode.toBuffer(data, {
        width: size,
        margin: 2,
        color: { dark: `#${color}`, light: `#${bgcolor}` },
      });
      res.set("Content-Type", "image/png");
      res.set("Cache-Control", "public, max-age=86400");
      res.set("Access-Control-Allow-Origin", "*");
      return res.send(png);
    }
  } catch (error: any) {
    console.error("QR API ERROR:", error?.message || error);
    res.status(502).send("Could not generate QR code.");
  }
});

app.post("/api/qr/validate-links", async (req: Request, res: Response) => {
  try {
    const prompt = (req.body.prompt as string)?.trim() || "";
    const links = Array.isArray(req.body.links) ? req.body.links : [];
    const enriched = await enrichAndValidateQRLinks(prompt, links, true);
    res.json({ links: enriched });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Could not validate links";
    res.status(500).json({ error: msg });
  }
});

app.post("/api/qr-generate", async (req: Request, res: Response) => {
  try {
    const prompt = (req.body.prompt as string)?.trim();
    if (!prompt) {
      return res.status(400).json({ error: "prompt is required" });
    }

    const aiText = await chatWithAI(AI_SYSTEM_PROMPTS["qr-resource"], prompt);

    const parsed = parseAIResourceResponse(aiText, prompt);
    const links = await enrichAndValidateQRLinks(prompt, parsed.links, true);
    const resource = saveQRResource({
      ...parsed,
      content: sanitizeQRContent(parsed.content),
      links,
    });

    const { scanUrl, lanScanUrl } = buildScanUrls(req, resource.slug);

    res.json({ resource, scanUrl, lanScanUrl });
  } catch (err: any) {
    console.error("QR GENERATE ERROR:", err?.message || err);
    res.status(500).json({ error: err?.message || "Could not generate QR resource" });
  }
});

app.post("/api/qr-resources", (req: Request, res: Response) => {
  try {
    const { title, description, prompt, content, links } = req.body;
    if (!title || !content || !prompt) {
      return res.status(400).json({ error: "title, prompt, and content are required" });
    }
    const resource = saveQRResource({
      title,
      description: description || "",
      prompt,
      content: sanitizeQRContent(content),
      links: links || [],
    });
    const { scanUrl, lanScanUrl } = buildScanUrls(req, resource.slug);
    res.json({ resource, scanUrl, lanScanUrl });
  } catch (err: any) {
    res.status(500).json({ error: err?.message || "Could not save resource" });
  }
});

app.get("/api/qr-resources", (_req: Request, res: Response) => {
  res.json({ resources: listQRResources() });
});

app.get("/api/qr-resources/:slug", (req: Request, res: Response) => {
  const resource = getQRResource(req.params.slug);
  if (!resource) return res.status(404).json({ error: "Resource not found" });
  res.json({ resource });
});

app.post("/api/officials", async (req: Request, res: Response) => {
  try {
    const zip = req.body.zip;
    const address = req.body.address || zip;
    if (!zip || String(zip).length !== 5) {
      return res.status(400).json({ error: "Invalid ZIP code" });
    }
    const apiKey = process.env.CIVIC_API_KEY;
    if (!apiKey) {
      return res.status(503).json({ error: "CIVIC_API_KEY not configured" });
    }
    const url = `https://www.googleapis.com/civicinfo/v2/divisionsByAddress?key=${apiKey}&address=${encodeURIComponent(String(address))}`;
    const { data } = await axios.get(url);
    res.json(data);
  } catch (error: any) {
    console.error("Google Civic API ERROR:", error?.response?.data || error?.message || error);
    res.status(500).json({ error: error?.response?.data || error.message || "API error" });
  }
});

app.get("/api/civic/elections", async (_req: Request, res: Response) => {
  try {
    const elections = await listElections(process.env.CIVIC_API_KEY);
    res.json({ elections });
  } catch (err: any) {
    res.status(500).json({ error: err.message || "Civic elections API error" });
  }
});

app.get("/api/civic/voterinfo", async (req: Request, res: Response) => {
  try {
    const address = req.query.address as string | undefined;
    const electionId = req.query.electionId as string | undefined;
    if (!address?.trim()) {
      return res.status(400).json({ error: "address query parameter required" });
    }
    const info = await queryVoterInfo(address, {
      electionId,
      apiKey: process.env.CIVIC_API_KEY,
    });
    res.json(info);
  } catch (err: any) {
    res.status(500).json({ error: err.message || "Civic voterinfo API error" });
  }
});

app.get("/api/civic/divisions", async (req: Request, res: Response) => {
  try {
    const address = req.query.address as string | undefined;
    if (!address?.trim()) {
      return res.status(400).json({ error: "address query parameter required" });
    }
    const data = await queryDivisionsByAddress(address, process.env.CIVIC_API_KEY);
    res.json(data);
  } catch (err: any) {
    res.status(500).json({ error: err.message || "Civic divisions API error" });
  }
});

app.get("/api/local-officials", async (req: Request, res: Response) => {
  try {
    const address = String(req.query.address || req.query.q || "").trim();
    if (address.length < 3) {
      return res.status(400).json({ error: "address required (city or street)" });
    }
    const { lookupLocalOfficialsByAddress } = await import("@shared/localOfficialsLookup");
    const result = await lookupLocalOfficialsByAddress(address);
    res.set("Cache-Control", "public, max-age=300");
    res.json({ ...result, live: true });
  } catch (err: any) {
    res.status(500).json({ error: err?.message || "Local officials lookup failed" });
  }
});

app.post("/api/local-officials", async (req: Request, res: Response) => {
  try {
    const address = String(req.body?.address || req.body?.query || "").trim();
    if (address.length < 3) {
      return res.status(400).json({ error: "address required (city or street)" });
    }
    const { lookupLocalOfficialsByAddress } = await import("@shared/localOfficialsLookup");
    const result = await lookupLocalOfficialsByAddress(address);
    res.set("Cache-Control", "public, max-age=300");
    res.json({ ...result, live: true });
  } catch (err: any) {
    res.status(500).json({ error: err?.message || "Local officials lookup failed" });
  }
});

app.get("/api/events/nearby", async (req: Request, res: Response) => {
  try {
    const zip = String(req.query.zip || "").replace(/\D/g, "").slice(0, 5);
    const state = String(req.query.state || "").toUpperCase().slice(0, 2);
    const city = String(req.query.city || "").trim();
    const radius = Math.min(200, Math.max(10, Number(req.query.radius) || 100));

    if (zip.length !== 5) {
      return res.status(400).json({ error: "Valid 5-digit ZIP required for nearby Legistar search" });
    }

    const { fetchNearbyLegistarMeetings } = await import("@shared/legistarApi");
    const result = await fetchNearbyLegistarMeetings({
      zip,
      city: city || undefined,
      state: state || undefined,
      radiusMiles: radius,
    });

    res.setHeader("Cache-Control", "public, max-age=300");
    res.json({
      events: result.events,
      jurisdiction: result.jurisdiction.label,
      regionalFallback: result.jurisdiction.regionalFallback ?? false,
      message: result.jurisdiction.regionalNote,
      sitesQueried: result.sitesQueried,
      sitesMatched: result.sitesMatched,
      radiusMiles: result.radiusMiles ?? radius,
      live: true,
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message || "Legistar API error" });
  }
});

app.get("/api/housing/search", async (req: Request, res: Response) => {
  try {
    const address = String(req.query.address || "").trim();
    const radius = Math.min(100, Math.max(10, Number(req.query.radius) || 50));

    if (address.length < 3) {
      return res.status(400).json({ error: "address query parameter required" });
    }

    const result = await searchHudHousingNearAddress(address, { radiusMiles: radius });
    res.setHeader("Cache-Control", "public, max-age=300");
    res.json(result);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Housing search failed";
    res.status(500).json({ error: message });
  }
});

/** Send a CIVICAI calendar reminder email immediately (used when due). */
app.post("/api/calendar/send-reminder", async (req: Request, res: Response) => {
  try {
    const { sendReminderEmail } = await import("./sendReminderEmail");
    const body = req.body || {};
    const emails = body.emails ?? body.email;
    const result = await sendReminderEmail(emails, {
      title: String(body.title || "Civic event").slice(0, 200),
      date: String(body.date || "").slice(0, 40),
      time: body.time ? String(body.time).slice(0, 40) : undefined,
      location: body.location ? String(body.location).slice(0, 200) : undefined,
      notes: body.notes ? String(body.notes).slice(0, 2000) : undefined,
      type: body.type ? String(body.type).slice(0, 40) : undefined,
      organizerName: body.organizerName ? String(body.organizerName).slice(0, 80) : undefined,
    }, process.env, "reminder");
    if (!result.ok) {
      return res.status(503).json(result);
    }
    res.json(result);
  } catch (err: any) {
    res.status(500).json({ ok: false, error: err.message || "Send failed" });
  }
});

/** Send CIVICAI calendar invitation emails to participants immediately. */
app.post("/api/calendar/send-invite", async (req: Request, res: Response) => {
  try {
    const { sendReminderEmail } = await import("./sendReminderEmail");
    const body = req.body || {};
    const emails = body.emails ?? body.email;
    const result = await sendReminderEmail(emails, {
      title: String(body.title || "Civic event").slice(0, 200),
      date: String(body.date || "").slice(0, 40),
      time: body.time ? String(body.time).slice(0, 40) : undefined,
      location: body.location ? String(body.location).slice(0, 200) : undefined,
      notes: body.notes ? String(body.notes).slice(0, 2000) : undefined,
      type: body.type ? String(body.type).slice(0, 40) : undefined,
      organizerName: body.organizerName ? String(body.organizerName).slice(0, 80) : undefined,
    }, process.env, "invite");
    if (!result.ok) {
      return res.status(503).json(result);
    }
    res.json(result);
  } catch (err: any) {
    res.status(500).json({ ok: false, error: err.message || "Send failed" });
  }
});

app.get("/api/congress/current", async (_req: Request, res: Response) => {
  try {
    const congress = await getCurrentCongress();
    res.json({ congress });
  } catch (err: any) {
    res.status(500).json({ error: err.message || "Congress API error" });
  }
});

app.get("/api/congress/members", async (req: Request, res: Response) => {
  try {
    const state = req.query.state as string | undefined;
    const district = req.query.district ? Number(req.query.district) : undefined;
    const limit = req.query.limit ? Number(req.query.limit) : 250;
    const offset = req.query.offset ? Number(req.query.offset) : 0;
    const all = req.query.all === "true";

    if (all) {
      const members = await fetchAllCurrentMembers();
      return res.json({ members });
    }

    const result = await listMembers({ state, district, currentMember: true, limit, offset });
    res.json(result);
  } catch (err: any) {
    res.status(500).json({ error: err.message || "Congress API error" });
  }
});

app.get("/api/congress/member/:bioguideId", async (req: Request, res: Response) => {
  try {
    const member = await getMemberDetail(req.params.bioguideId);
    if (!member) return res.status(404).json({ error: "Member not found" });
    res.json({ member });
  } catch (err: any) {
    res.status(500).json({ error: err.message || "Congress API error" });
  }
});

app.get("/api/congress/committees", async (req: Request, res: Response) => {
  try {
    const congress = req.query.congress ? Number(req.query.congress) : undefined;
    const chamber = req.query.chamber as "house" | "senate" | undefined;
    const result = await listCommittees({ congress, chamber, limit: 250 });
    res.json(result);
  } catch (err: any) {
    res.status(500).json({ error: err.message || "Congress API error" });
  }
});

(async () => {
  const server = await registerRoutes(app);

  app.use((err: any, _req: Request, res: Response, _next: NextFunction) => {
    const status = err.status || err.statusCode || 500;
    const message = err.message || "Internal Server Error";

    res.status(status).json({ message });
    throw err;
  });

  // importantly only setup vite in development and after
  // setting up all the other routes so the catch-all route
  // doesn't interfere with the other routes
  if (app.get("env") === "development") {
    await setupVite(app, server);
  } else {
    serveStatic(app);
  }

  // Never let unmatched API calls fall through to the SPA HTML handler.
  app.use("/api", (_req: Request, res: Response) => {
    res.status(404).json({
      error: "API route not found. Stop the dev server and run: npm run dev",
    });
  });

  // ALWAYS serve the app on the port specified in the environment variable PORT
  // Other ports are firewalled. Default to 5000 if not specified.
  // this serves both the API and the client.
  // It is the only port that is not firewalled.
  const port = parseInt(process.env.PORT || '5000', 10);
  server.listen(port, "0.0.0.0", () => {
    log(`serving on port ${port}`);
    const lan = getLanOrigin(port);
    if (lan) log(`on your network: ${lan}`);
  });
})();
