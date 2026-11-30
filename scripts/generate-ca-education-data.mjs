#!/usr/bin/env node
/**
 * Build CA county office of education sites + district index for browser officials fallback.
 * Refresh bundled rosters separately: npm run refresh:ca-education-rosters
 */
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "..");
const outDir = path.join(root, "client/public/data");

const UA =
  "Mozilla/5.0 (compatible; CivicAI/1.0; +https://civicai-31f76.web.app; civic-education)";

const MANUAL_COE = {
  Madera: "https://www.mcsos.org",
  Orange: "https://www.ocde.us",
  Tehama: "https://www.tehamaschools.org",
  Tuolumne: "https://www.tcsos.us",
};

const BOARD_PATHS = [
  "/About/Board-of-Education",
  "/about/board-of-education",
  "/governing-board",
  "/board-of-education",
  "/county-board-of-education",
  "/about-us/board-of-education",
  "/about/board",
];

function normalizeSite(url) {
  if (!url) return "";
  return url.replace(/^https:\/\/https:\/\//i, "https://").replace(/\/$/, "");
}

async function fetchText(url, timeoutMs = 20000) {
  const res = await fetch(url, {
    headers: { "User-Agent": UA, Accept: "text/html,application/json" },
    signal: AbortSignal.timeout(timeoutMs),
    redirect: "follow",
  });
  if (!res.ok) return null;
  const text = await res.text();
  if (!text || text.length < 80) return null;
  return text;
}

async function scrapeCoeSites() {
  const html = await fetchText("https://www.cde.ca.gov/schooldirectory/county-offices-of-education");
  const coes = { ...MANUAL_COE };
  if (!html) return coes;
  const rows = [...html.matchAll(/<tr[^>]*>([\s\S]*?)<\/tr>/gi)];
  for (const row of rows) {
    const cells = [...row[1].matchAll(/<t[dh][^>]*>([\s\S]*?)<\/t[dh]>/gi)].map((c) =>
      c[1].replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim(),
    );
    if (!cells[0]?.includes("County Office of Education")) continue;
    const county = cells[0].replace(/ County Office of Education/i, "").trim();
    const link = row[1].match(/href="(https?:\/\/[^"]+)"/i)?.[1];
    if (link) coes[county] = normalizeSite(link);
  }
  for (const [k, v] of Object.entries(coes)) coes[k] = normalizeSite(v);
  return coes;
}

async function loadDistrictsByCounty() {
  const raw = await fetchText(
    "https://www.cde.ca.gov/schooldirectory/report?rid=dl2&tp=txt",
    35000,
  );
  if (!raw) throw new Error("Could not download CDE pubdistricts");
  const lines = raw.split(/\r?\n/).slice(1);
  const byCounty = {};
  for (const line of lines) {
    const p = line.split("\t");
    if (p.length < 21) continue;
    const countyCode = p[1]?.trim();
    const countyName = p[2]?.trim();
    const name = p[2]?.trim();
    const adminCity = p[4]?.trim();
    const dtype = p[19]?.trim();
    const status = p[20]?.trim();
    if (!countyCode || status !== "Active") continue;
    if (/County Office of Education/i.test(name)) continue;
    if (!/(Unified|Elementary|High School|Secondary)/i.test(dtype)) continue;
    const county = countyName.replace(/ County Office of Education/i, "").replace(/ County$/i, "");
    if (!county) continue;
    byCounty[county] ||= [];
    byCounty[county].push({
      name,
      type: dtype.replace(/\s+School District$/i, " School District"),
      city: adminCity,
      cd: p[0]?.trim(),
    });
  }
  return byCounty;
}

function boardCandidates(site, county) {
  const base = normalizeSite(site);
  const slug = county.replace(/\s+/g, "-");
  const urls = [
    `${base}/About/Board-of-Education/${slug}-County-Board-of-Education/`,
    `${base}/About/Board-of-Education/${slug}-County-Board-of-Education`,
    ...BOARD_PATHS.map((p) => `${base}${p}`),
    `${base}/About/Board-of-Education/`,
  ];
  return [...new Set(urls)];
}

async function main() {
  await fs.mkdir(outDir, { recursive: true });
  const [coeSites, districtsByCounty] = await Promise.all([scrapeCoeSites(), loadDistrictsByCounty()]);

  const coeBoard = {};
  for (const [county, site] of Object.entries(coeSites)) {
    coeBoard[county] = { site, boardUrls: boardCandidates(site, county) };
  }

  await fs.writeFile(
    path.join(outDir, "ca-coe-boards.json"),
    JSON.stringify({ generatedAt: new Date().toISOString(), counties: coeBoard }, null, 2),
  );
  await fs.writeFile(
    path.join(outDir, "ca-districts-by-county.json"),
    JSON.stringify({ generatedAt: new Date().toISOString(), districtsByCounty }, null, 2),
  );

  console.log(
    `Wrote ca-coe-boards.json (${Object.keys(coeBoard).length} counties) and ca-districts-by-county.json`,
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
