/**
 * Live (non-LLM-memory) elected-official rosters.
 *
 * Google Civic Representatives API was retired Apr 30, 2025. These free live sources
 * replace stale model knowledge:
 *  - Official .gov/.us pages (direct, then Internet Archive Wayback)
 *  - Wikipedia infoboxes (mayor, county board, governor)
 *  - Ballotpedia elections tables (school boards)
 *  - DuckDuckGo HTML (discover official roster URLs)
 */

import {
  coeBoardUrlsForCounty,
  loadCaEducationRosters,
  type CaEducationPack,
} from "./californiaEducation";
import { fetchTextWithCors } from "./corsFetch";
import { stateNameFromCode } from "./usStates";
import type { LocalGeography } from "./localGeography";

export interface LiveRosterPerson {
  name: string;
  title: string;
  office: string;
  phone?: string;
  email?: string;
  website?: string;
  party?: string;
  source: string;
}

const UA =
  "Mozilla/5.0 (compatible; CivicAI/1.0; +https://civicai-31f76.web.app; civic-education)";

function decodeHtml(s: string): string {
  return s
    .replace(/&amp;/g, "&")
    .replace(/&#x27;/g, "'")
    .replace(/&#39;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&nbsp;/g, " ")
    .replace(/&mdash;/g, "—")
    .replace(/&bull;/g, "•")
    .replace(/&#\d+;/g, " ");
}

function stripTags(html: string): string {
  return decodeHtml(html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ")).trim();
}

function wikiTitleCity(city: string, stateCode: string): string {
  return `${city.replace(/\s+/g, "_")},_${stateNameFromCode(stateCode).replace(/\s+/g, "_")}`;
}

function wikiTitleCounty(county: string, stateCode: string): string {
  const base = /county$/i.test(county) ? county : `${county} County`;
  return `${base.replace(/\s+/g, "_")},_${stateNameFromCode(stateCode).replace(/\s+/g, "_")}`;
}

function ballotpediaSchoolElections(districtName: string, stateCode: string): string {
  const state = stateNameFromCode(stateCode).replace(/\s+/g, "_");
  const dist = districtName
    .replace(/,/g, "")
    .replace(/\s+/g, "_")
    .replace(/_+/g, "_");
  return `https://ballotpedia.org/${dist},_${state},_elections`;
}

function ballotpediaSchoolUrls(districtName: string, stateCode: string): string[] {
  const base = districtName.replace(/\s+School District$/i, "").trim();
  const variants = [districtName, base, `${base} School District`, `${base} Unified School District`];
  const seen = new Set<string>();
  const urls: string[] = [];
  for (const v of variants) {
    const u = ballotpediaSchoolElections(v, stateCode);
    if (seen.has(u)) continue;
    seen.add(u);
    urls.push(u);
  }
  return urls;
}

async function fetchText(url: string, timeoutMs = 18000): Promise<string | null> {
  return fetchTextWithCors(url, { timeoutMs });
}

async function fetchViaWayback(url: string): Promise<{ html: string; sourceUrl: string } | null> {
  try {
    const avail = await fetchText(
      `https://archive.org/wayback/available?url=${encodeURIComponent(url)}`,
      12000,
    );
    if (!avail) return null;
    const parsed = JSON.parse(avail) as {
      archived_snapshots?: { closest?: { available?: boolean; url?: string; timestamp?: string } };
    };
    const snap = parsed.archived_snapshots?.closest;
    if (!snap?.available || !snap.url) return null;
    const html = await fetchText(snap.url.replace(/^http:/, "https:"), 25000);
    if (!html) return null;
    return { html, sourceUrl: snap.url };
  } catch {
    return null;
  }
}

/** Prefer live official page; fall back to newest Wayback snapshot when sites block bots. */
export async function fetchOfficialHtml(
  url: string,
): Promise<{ html: string; sourceUrl: string; via: "live" | "wayback" } | null> {
  const live = await fetchText(url);
  if (live && live.length > 500) {
    return { html: live, sourceUrl: url, via: "live" };
  }
  // Skip Wayback in browser — availability API + snapshot doubles hang time.
  if (typeof window !== "undefined") return null;
  const wb = await fetchViaWayback(url);
  if (wb) return { ...wb, via: "wayback" };
  return null;
}

async function duckDuckGoHtml(query: string): Promise<string> {
  try {
    const body = new URLSearchParams({ q: query });
    const res = await fetch("https://html.duckduckgo.com/html/", {
      method: "POST",
      headers: {
        "User-Agent": UA,
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body,
      signal: AbortSignal.timeout(15000),
    });
    if (!res.ok) return "";
    return await res.text();
  } catch {
    return "";
  }
}

function extractResultUrls(ddgHtml: string): string[] {
  const urls: string[] = [];
  const seen = new Set<string>();
  for (const m of ddgHtml.matchAll(/uddg=([^&"]+)/g)) {
    try {
      const u = decodeURIComponent(m[1]);
      if (!/^https?:/i.test(u) || seen.has(u)) continue;
      seen.add(u);
      urls.push(u);
    } catch {
      /* skip */
    }
  }
  for (const m of ddgHtml.matchAll(/href="(https?:\/\/[^"]+)"/g)) {
    const u = m[1].split("&")[0];
    if (seen.has(u) || /duckduckgo\.com/i.test(u)) continue;
    seen.add(u);
    urls.push(u);
  }
  return urls;
}

function looksLikeCouncilRosterUrl(url: string): boolean {
  return /council|mayor|supervisor|commissioner|board.?of.?education|school.?board|trustee|staffdirectory|elected/i.test(
    url,
  );
}

/** Discover an official city-council roster page for this place. */
export async function discoverCityCouncilUrl(city: string, stateCode: string): Promise<string | null> {
  const state = stateNameFromCode(stateCode);
  const queries = [
    `${city} ${state} city councilmembers site:.gov OR site:.us`,
    `${city} ${state} "City Councilmembers"`,
    `${city} ${state} city council members official`,
  ];
  for (const q of queries) {
    const html = await duckDuckGoHtml(q);
    const urls = extractResultUrls(html);
    const preferred = urls.find(
      (u) =>
        looksLikeCouncilRosterUrl(u) &&
        (/\.(gov|us)(\/|$)/i.test(u) || /city|town|village/i.test(u)),
    );
    if (preferred) return preferred.split("?")[0];
    const anyGov = urls.find((u) => /\.(gov|us)(\/|$)/i.test(u) && /council|mayor|government/i.test(u));
    if (anyGov) return anyGov.split("?")[0];
  }
  return null;
}

export function parseCityCouncilRoster(
  html: string,
  opts: { city: string; state: string; website?: string; source: string },
): LiveRosterPerson[] {
  const people: LiveRosterPerson[] = [];
  const seen = new Set<string>();
  const plain = stripTags(html.replace(/<br\s*\/?>/gi, "\n").replace(/<\/(?:p|div|tr|li|h\d)>/gi, "\n"));

  const push = (name: string, title: string, extra?: Partial<LiveRosterPerson>) => {
    const n = name.replace(/\s+/g, " ").trim();
    if (n.length < 4 || n.split(" ").length < 2) return;
    if (/district|council|county|click|home|email|phone|current term/i.test(n)) return;
    const key = n.toLowerCase();
    if (seen.has(key)) return;
    seen.add(key);
    people.push({
      name: n,
      title,
      office: `${opts.city} City Council`,
      website: opts.website,
      source: opts.source,
      ...extra,
    });
  };

  // "District N - Mayor Name" / "District N - Councilmember Name"
  const districtRe =
    /District\s+(\d+)\s*[-–:]\s*(Mayor|Vice Mayor|Councilmember|Council Member|Councilman|Councilwoman)?\s*([A-Z][a-zA-Z.'-]+(?:\s+[A-Z][a-zA-Z.'-]+)+)/g;
  let m: RegExpExecArray | null;
  while ((m = districtRe.exec(plain))) {
    const role = (m[2] || "Councilmember").trim();
    push(m[3], `${role} — District ${m[1]}`);
  }

  // Table-ish: "Last, First" near role words
  const lastFirst =
    /([A-Z][a-zA-Z'-]+),\s+([A-Z][a-zA-Z'-]+)[\s\S]{0,120}?(Mayor|Vice Mayor|Councilmember)/gi;
  while ((m = lastFirst.exec(plain))) {
    push(`${m[2]} ${m[1]}`, m[3]);
  }

  // mailto enrichment from raw HTML
  for (const em of html.matchAll(/mailto:([^"'>\s]+)/gi)) {
    const email = em[1].trim();
    const ctx = stripTags(html.slice(Math.max(0, em.index! - 400), em.index! + 40));
    const phoneMatch = ctx.match(/(\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4})/);
    const lf = ctx.match(/([A-Z][a-zA-Z'-]+),\s+([A-Z][a-zA-Z'-]+)/);
    const titled = ctx.match(
      /(?:Mayor|Vice Mayor|Councilmember|Council Member)\s+([A-Z][a-zA-Z.'-]+(?:\s+[A-Z][a-zA-Z.'-]+)+)/,
    );
    const resolved = lf ? `${lf[2]} ${lf[1]}` : titled?.[1];
    if (!resolved) continue;
    const existing = people.find((p) => p.name.toLowerCase() === resolved.toLowerCase());
    if (existing) {
      existing.email = existing.email || email;
      if (phoneMatch) existing.phone = existing.phone || phoneMatch[1];
    }
  }

  people.sort((a, b) => {
    const rank = (t: string) => (/^mayor/i.test(t) ? 0 : /vice mayor/i.test(t) ? 1 : 2);
    return rank(a.title) - rank(b.title) || a.name.localeCompare(b.name);
  });

  return people;
}

export async function fetchCityOfficialsLive(geo: LocalGeography): Promise<LiveRosterPerson[]> {
  const city = geo.placeName || geo.city;
  const websiteGuess = undefined;
  // DuckDuckGo discovery is slow/unreliable in browser — skip and use known URL patterns.
  let pageUrl: string | null = null;
  if (typeof window === "undefined") {
    pageUrl = await discoverCityCouncilUrl(city, geo.state);
  }
  const slug = city.toLowerCase().replace(/\s+/g, "");
  const candidates = [
    pageUrl,
    `https://www.${slug}.ca.us/government/city-council-and-commissions/city-councilmembers`,
    `https://www.${slug}.gov/government/city-council`,
    `https://www.${slug}.org/city-council`,
  ].filter(Boolean) as string[];

  const tryUrls = typeof window !== "undefined" ? candidates.slice(0, 2) : candidates;
  for (const url of tryUrls) {
    const page = await fetchOfficialHtml(url);
    if (!page) continue;
    const people = parseCityCouncilRoster(page.html, {
      city,
      state: geo.state,
      website: url.replace(/\/web\/\d+\//, "").replace(/^https?:\/\/web\.archive\.org\/web\/\d+\//, ""),
      source:
        page.via === "wayback"
          ? `Official city roster (Internet Archive ${page.sourceUrl.match(/\/web\/(\d{8})/)?.[1] || "snapshot"})`
          : "Official city website",
    });
    if (people.length >= 2) {
      const cleanSite = url.includes("web.archive.org")
        ? url.replace(/^https?:\/\/web\.archive\.org\/web\/\d+\//, "")
        : url;
      const root = cleanSite.match(/^(https?:\/\/[^/]+)/i)?.[1];
      return people.map((p) => ({
        ...p,
        website: root || p.website || websiteGuess,
        office: p.office || `${city} City Council`,
      }));
    }
  }

  const mayor = await fetchWikipediaMayor(city, geo.state);
  return mayor ? [mayor] : [];
}

export async function fetchWikipediaMayor(
  city: string,
  stateCode: string,
): Promise<LiveRosterPerson | null> {
  const title = wikiTitleCity(city, stateCode);
  const html = await fetchText(
    `https://en.wikipedia.org/api/rest_v1/page/html/${encodeURIComponent(title)}`,
  );
  if (!html) return null;
  const m =
    html.match(/<th[^>]*>\s*Mayor\s*<\/th>\s*<td[^>]*>([\s\S]*?)<\/td>/i) ||
    html.match(/>\s*Mayor\s*<\/[^>]+>\s*<[^>]+>([\s\S]*?)<\//i);
  if (!m) return null;
  const name = stripTags(m[1])
    .replace(/\[\d+\]/g, "")
    .replace(/\s+/g, " ")
    .trim();
  if (name.length < 4) return null;
  const siteMatch = html.match(/https?:\/\/(?:www\.)?[a-z0-9.-]+\.(?:gov|us|org)[^"'\s]*/i);
  return {
    name,
    title: "Mayor",
    office: `${city} City Government`,
    website: siteMatch?.[0],
    source: "Wikipedia (live)",
  };
}

export async function fetchCountyOfficialsLive(geo: LocalGeography): Promise<LiveRosterPerson[]> {
  const county = geo.county;
  if (!county) return [];
  const title = wikiTitleCounty(county, geo.state);
  const wtJson = await fetchText(
    `https://en.wikipedia.org/w/api.php?action=parse&page=${encodeURIComponent(title)}&prop=wikitext&format=json&formatversion=2`,
  );
  const people: LiveRosterPerson[] = [];
  const countyLabel = geo.countyName || `${county} County`;
  const office = `${countyLabel} Board of Supervisors`;

  if (wtJson) {
    try {
      const parsed = JSON.parse(wtJson) as { parse?: { wikitext?: string } };
      const wt = parsed.parse?.wikitext || "";
      const list = wt.match(/Collapsible list[\s\S]*?title\s*=\s*Supervisors([\s\S]*?)\}\}/i);
      if (list) {
        for (const row of list[1].matchAll(/\|\s*\d+\s*=\s*([^\n|{]+)/g)) {
          const name = row[1].replace(/\[\[([^|\]]+\|)?([^\]]+)\]\]/g, "$2").trim();
          if (name.length > 3) {
            people.push({
              name,
              title: "Supervisor",
              office,
              source: "Wikipedia (live)",
            });
          }
        }
      }
    } catch {
      /* ignore */
    }
  }

  const html = await fetchText(
    `https://en.wikipedia.org/api/rest_v1/page/html/${encodeURIComponent(title)}`,
  );
  if (html) {
    const grab = (label: string, titleOut: string) => {
      const re = new RegExp(`${label}</th>\\s*<td[^>]*>([\\s\\S]*?)</td>`, "i");
      const m = html.match(re);
      if (!m) return;
      const name = stripTags(m[1]).replace(/\[\d+\]/g, "").split(/[,•|]/)[0].trim();
      if (name.length < 4 || /supervisors/i.test(name)) return;
      if (people.some((p) => p.name.toLowerCase() === name.toLowerCase())) {
        const existing = people.find((p) => p.name.toLowerCase() === name.toLowerCase())!;
        if (/chair/i.test(titleOut)) existing.title = titleOut;
        return;
      }
      people.push({
        name,
        title: titleOut,
        office: /executive/i.test(titleOut) ? `${countyLabel} Executive Office` : office,
        source: "Wikipedia (live)",
      });
    };
    grab("Chair", "Chair, Board of Supervisors");
    grab("Vice Chair", "Vice Chair, Board of Supervisors");
    grab("County Executive", "County Executive");
    grab("County Manager", "County Manager");
  }

  // Prefer official county site when discoverable (server only — DDG hangs in browser)
  if (typeof window === "undefined") {
    const ddg = await duckDuckGoHtml(
      `${countyLabel} ${stateNameFromCode(geo.state)} board of supervisors official site`,
    );
    const govUrl = extractResultUrls(ddg).find(
      (u) => /\.(gov|us)\//i.test(u) && /supervisor|board|county/i.test(u),
    );
    const site = govUrl?.match(/^(https?:\/\/[^/]+)/i)?.[1] || govUrl;
    if (site) {
      for (const p of people) {
        if (!p.website) p.website = site;
      }
    }
  }

  return people;
}

const DISTRICT_BOARD_PATHS = [
  "/about-us/board-of-education",
  "/about/board-of-education",
  "/board-of-education",
  "/governing-board",
  "/school-board",
  "/board",
];

function districtBoardCandidates(distName: string): string[] {
  const slug = distName
    .replace(/\s+Unified\s+School\s+District$/i, "")
    .replace(/\s+School\s+District$/i, "")
    .replace(/\s+/g, "")
    .toLowerCase();
  const hyphen = distName
    .replace(/\s+Unified\s+School\s+District$/i, "")
    .replace(/\s+School\s+District$/i, "")
    .replace(/\s+/g, "-")
    .toLowerCase();
  const bases = [
    `https://www.${slug}.org`,
    `https://www.${hyphen}.org`,
    `https://www.${slug}.k12.ca.us`,
    `https://www.${hyphen}.k12.ca.us`,
    `https://${slug}.org`,
    `https://${hyphen}.org`,
  ];
  const urls: string[] = [];
  for (const base of bases) {
    for (const path of DISTRICT_BOARD_PATHS) urls.push(`${base}${path}`);
  }
  return [...new Set(urls)];
}

function parseSchoolBoardHtml(
  html: string,
  distName: string,
  website: string,
  source: string,
): LiveRosterPerson[] {
  const people: LiveRosterPerson[] = [];
  const seen = new Set<string>();
  const tables = html.match(/<table[^>]*>([\s\S]*?)<\/table>/gi) || [];
  for (const table of tables) {
    if (!/assumed office|term ends|seat|trustee|member|president/i.test(table)) continue;
    const rows = table.match(/<tr[\s\S]*?<\/tr>/gi) || [];
    for (const row of rows) {
      const cells = [...row.matchAll(/<t[dh][^>]*>([\s\S]*?)<\/t[dh]>/gi)].map((c) =>
        stripTags(c[1]),
      );
      if (cells.length < 2) continue;
      if (/^name$/i.test(cells[0])) continue;
      const name = cells[0];
      const seat = cells[1] || "";
      if (name.split(" ").length < 2) continue;
      if (/list of|school board|click|president's message/i.test(name)) continue;
      const key = name.toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);
      people.push({
        name,
        title: seat ? `School Board Trustee — ${seat}` : "School Board Trustee",
        office: distName,
        website,
        source,
      });
    }
    if (people.length >= 3) return people;
  }

  const plain = stripTags(html.replace(/<br\s*\/?>/gi, "\n").replace(/<\/(?:p|div|li|h\d)>/gi, "\n"));
  for (const m of plain.matchAll(
    /(?:Trustee|Board Member|Member)\s*(?:—|-|:)?\s*(?:Area|District|Zone)?\s*(\d+)?[^\n]{0,40}?\n([A-Z][a-zA-Z.'-]+(?:\s+[A-Z][a-zA-Z.'-]+)+)/g,
  )) {
    const name = m[2].trim();
    if (name.split(" ").length < 2 || seen.has(name.toLowerCase())) continue;
    seen.add(name.toLowerCase());
    people.push({
      name,
      title: m[1] ? `School Board Trustee — Area ${m[1]}` : "School Board Trustee",
      office: distName,
      website,
      source,
    });
  }
  return people;
}

function cachedDistrictBoard(rosters: Awaited<ReturnType<typeof loadCaEducationRosters>>, distName: string) {
  if (!rosters) return null;
  const key = distName.replace(/\s+School District$/i, "").trim();
  return (
    rosters.districtBoards?.[key] ||
    rosters.districtBoards?.[distName] ||
    Object.entries(rosters.districtBoards || {}).find(
      ([k]) =>
        key.toLowerCase().includes(k.toLowerCase()) || k.toLowerCase().includes(key.toLowerCase()),
    )?.[1] ||
    null
  );
}

export async function fetchSchoolBoardLive(geo: LocalGeography): Promise<LiveRosterPerson[]> {
  // Browser: prefer bundled CA cache first (instant) — live .gov scraping hangs on CORS.
  if (typeof window !== "undefined" && geo.state === "CA") {
    const { loadCaOfficialsPack, officialsFromCaPack } = await import("./caOfficialsPack");
    const pack = await loadCaOfficialsPack();
    if (pack) {
      const fromPack = officialsFromCaPack(pack, geo);
      if (fromPack.schoolCity.length >= 3) return fromPack.schoolCity;
    }
    const rosters = await loadCaEducationRosters();
    for (const dist of geo.schoolDistricts.slice(0, 2)) {
      const cached = cachedDistrictBoard(rosters, dist.name);
      if (cached?.officials?.length) {
        return cached.officials.map((p) => ({
          name: p.name,
          title: p.title,
          office: p.office,
          website: p.website,
          source: `${p.source} (verified cache ${new Date(cached.fetchedAt).toLocaleDateString()})`,
        }));
      }
    }
  }

  const people: LiveRosterPerson[] = [];
  // Ballotpedia first (fast/reliable for bulk CA pack generation); official sites second.
  for (const dist of geo.schoolDistricts.slice(0, 2)) {
    for (const url of ballotpediaSchoolUrls(dist.name, geo.state)) {
      const html = await fetchText(url);
      if (!html) continue;
      const parsed = parseSchoolBoardHtml(
        html,
        dist.name,
        url.replace(/,_elections$/, "").replace("https://ballotpedia.org/", "https://ballotpedia.org/"),
        "Ballotpedia (live elections table)",
      );
      if (parsed.length >= 3) {
        people.push(...parsed);
        break;
      }
    }

    if (people.length >= 3) break;

    const maxOfficialPages = typeof window !== "undefined" ? 1 : 3;
    for (const boardUrl of districtBoardCandidates(dist.name).slice(0, maxOfficialPages)) {
      const page = await fetchOfficialHtml(boardUrl);
      if (!page) continue;
      const parsed = parseSchoolBoardHtml(
        page.html,
        dist.name,
        boardUrl.match(/^(https?:\/\/[^/]+)/i)?.[1] || boardUrl,
        page.via === "wayback"
          ? `Official district board (Internet Archive ${page.sourceUrl.match(/\/web\/(\d{8})/)?.[1] || "snapshot"})`
          : "Official district website",
      );
      if (parsed.length >= 3) {
        people.push(...parsed);
        break;
      }
    }
  }

  if (people.length >= 3) return people;

  const rosters = await loadCaEducationRosters();
  for (const dist of geo.schoolDistricts.slice(0, 2)) {
    const cached = cachedDistrictBoard(rosters, dist.name);
    if (cached?.officials?.length) {
      return cached.officials.map((p) => ({
        name: p.name,
        title: p.title,
        office: p.office,
        website: p.website,
        source: `${p.source} (verified cache ${new Date(cached.fetchedAt).toLocaleDateString()})`,
      }));
    }
  }

  return people;
}

export async function fetchCountyEducationBoardLive(
  geo: LocalGeography,
  caPack?: CaEducationPack | null,
): Promise<LiveRosterPerson[]> {
  const countyLabel = geo.countyName || (geo.county ? `${geo.county} County` : "");
  if (!countyLabel) return [];
  const state = stateNameFromCode(geo.state);
  const countyKey = geo.county?.replace(/\s+County$/i, "").trim();

  // Browser: CA verified cache first (avoids multi-minute CORS hangs on COE sites).
  if (typeof window !== "undefined" && geo.state === "CA" && countyKey) {
    const { loadCaOfficialsPack, officialsFromCaPack } = await import("./caOfficialsPack");
    const pack = await loadCaOfficialsPack();
    if (pack) {
      const fromPack = officialsFromCaPack(pack, geo);
      if (fromPack.schoolCounty.length >= 3) return fromPack.schoolCounty;
    }
    const rosters = await loadCaEducationRosters();
    const cached = rosters?.countyBoards?.[countyKey];
    if (cached?.officials?.length) {
      return cached.officials.map((p) => ({
        name: p.name,
        title: p.title,
        office: p.office,
        website: p.website,
        source: `${p.source} (verified cache ${new Date(cached.fetchedAt).toLocaleDateString()})`,
      }));
    }
  }

  const urls: string[] = [];
  const pack = caPack ?? (geo.state === "CA" ? (await import("./californiaEducation")).loadCaEducationPack() : null);
  const resolvedPack = pack instanceof Promise ? await pack : pack;
  const coe = resolvedPack && geo.county ? coeBoardUrlsForCounty(resolvedPack, geo.county) : null;
  if (coe?.boardUrls?.length) urls.push(...coe.boardUrls);

  // Ballotpedia county board of education elections (works well for many CA counties)
  if (geo.state === "CA") {
    const countyBase = countyLabel.replace(/\s+County$/i, "").trim();
    const bpUrl =
      `https://ballotpedia.org/${countyBase.replace(/\s+/g, "_")}_County_Board_of_Education,_California,_elections`;
    urls.unshift(bpUrl);
  }

  if (!coe?.boardUrls?.length && typeof window === "undefined") {
    const ddg = await duckDuckGoHtml(
      `"${countyLabel} Board of Education" OR "${countyLabel} Office of Education" trustees members ${state}`,
    );
    urls.push(
      ...extractResultUrls(ddg).filter((u) => {
        if (/facebook|youtube|twitter|instagram|ballotpedia\.org\/.*Unified/i.test(u)) return false;
        if (/unified|elementary.?school.?district|high.?school.?district/i.test(u) && !/county/i.test(u)) {
          return false;
        }
        return /board.?of.?education|office.?of.?education|county.?board|\/scoe|trustee.?area/i.test(u);
      }),
    );
  }

  const uniqueUrls = [...new Set(urls)];
  uniqueUrls.sort((a, b) => {
    const score = (u: string) =>
      (/board.?of.?education/i.test(u) ? 5 : 0) +
      (/office.?of.?education/i.test(u) ? 4 : 0) +
      (/county/i.test(u) ? 2 : 0) +
      (/\.(gov|us|net|org)\//i.test(u) ? 1 : 0);
    return score(b) - score(a);
  });

  const parseBoardHtml = (
    html: string,
    website: string,
    source: string,
  ): LiveRosterPerson[] => {
    const lines = html
      .replace(/<br\s*\/?>/gi, "\n")
      .replace(/<\/(?:p|div|li|h\d|tr|td)>/gi, "\n")
      .split("\n")
      .map((l) => stripTags(l))
      .map((l) => l.replace(/\s+/g, " ").trim())
      .filter(Boolean);

    const people: LiveRosterPerson[] = [];
    const seen = new Set<string>();
    const nameLine =
      /^([A-Z][a-zA-Z.'-]+(?:\s+[A-Z]\.?)?(?:\s+[A-Z][a-zA-Z.'-]+){1,3})(?:\s*,\s*(?:[A-Z]{2,}(?:\s*[A-Z]\.?)?|MBA|Ed\.?D\.?|Ph\.?D\.?|Jr\.?|Sr\.?))*\s*(?:\((President|Vice President|Chair|Vice Chair)\))?$/;

    for (let i = 0; i < lines.length; i++) {
      const areaLine = lines[i].match(/^(?:Trustee|Board Member|Member),?\s+(?:Area|District)\s+(\d+)\b/i);
      if (!areaLine) continue;
      let name = "";
      let role = "";
      for (let j = i - 1; j >= Math.max(0, i - 3); j--) {
        const nm = lines[j].match(nameLine);
        if (!nm) continue;
        name = nm[1].trim();
        role = nm[2] || "";
        break;
      }
      if (!name || name.split(" ").length < 2) continue;
      if (
        /overview|newsletter|podcast|archived|election|unified|school|map|served|trustee|area|board|county|education/i.test(
          name,
        )
      ) {
        continue;
      }
      const key = name.toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);
      people.push({
        name,
        title: `${role ? `${role} · ` : ""}County Board of Education — Area ${areaLine[1]}`,
        office: `${countyLabel} Board of Education`,
        website,
        source,
      });
    }
    return people;
  };

  const urlLimit = typeof window !== "undefined" ? 2 : 8;
  for (const url of uniqueUrls.slice(0, urlLimit)) {
    const live = await fetchText(url);
    const candidates: Array<{ html: string; source: string; website: string }> = [];
    if (live) {
      candidates.push({
        html: live,
        source: /ballotpedia\.org/i.test(url)
          ? "Ballotpedia (live elections table)"
          : "County education board (live)",
        website: url.match(/^(https?:\/\/[^/]+)/i)?.[1] || url,
      });
    }
    // Wayback only on server / when live fails — availability API often 429s in browser.
    if (!candidates.length && typeof window === "undefined") {
      const wb = await fetchViaWayback(url);
      if (wb) {
        candidates.push({
          html: wb.html,
          source: `County education board (Internet Archive ${wb.sourceUrl.match(/\/web\/(\d{8})/)?.[1] || "snapshot"})`,
          website: url,
        });
      }
    }

    for (const c of candidates) {
      let people = parseBoardHtml(c.html, c.website, c.source);
      if (people.length < 3 && /ballotpedia|assumed office|term ends/i.test(c.html)) {
        people = parseSchoolBoardHtml(c.html, `${countyLabel} Board of Education`, c.website, c.source).map(
          (p) => ({
            ...p,
            title: p.title.replace(/^School Board Trustee/i, "County Board of Education Trustee"),
            office: `${countyLabel} Board of Education`,
          }),
        );
      }
      if (people.length >= 3) return people;
    }
  }

  const rosters = await loadCaEducationRosters();
  const cached = countyKey ? rosters?.countyBoards?.[countyKey] : null;
  if (cached?.officials?.length) {
    return cached.officials.map((p) => ({
      name: p.name,
      title: p.title,
      office: p.office,
      website: p.website,
      source: `${p.source} (verified cache ${new Date(cached.fetchedAt).toLocaleDateString()})`,
    }));
  }

  return [];
}

export async function fetchGovernorLive(stateCode: string): Promise<LiveRosterPerson | null> {
  const state = stateNameFromCode(stateCode);
  const titles = [`Governor_of_${state.replace(/\s+/g, "_")}`, state.replace(/\s+/g, "_")];

  for (const title of titles) {
    const html = await fetchText(
      `https://en.wikipedia.org/api/rest_v1/page/html/${encodeURIComponent(title)}`,
    );
    if (!html) continue;

    // Infobox incumbent on "Governor of X" pages
    const incumbent = html.match(
      /incumbent[^}]{0,40}\[\[([^\]]+)\]\]|"incumbent"\s*:\s*\{[^}]*\[\[([^\]]+)\]\]/i,
    );
    if (incumbent) {
      const name = (incumbent[1] || incumbent[2] || "").split("|").pop()!.trim();
      if (name.length > 3) {
        return {
          name,
          title: "Governor",
          office: `Office of the Governor — ${state}`,
          website:
            stateCode === "CA" ? "https://www.gov.ca.gov" : `https://www.${stateCode.toLowerCase()}.gov`,
          party: undefined,
          source: "Wikipedia (live)",
        };
      }
    }

    // Visible "Governor Name (D)" near top of state page infobox
    const m = html.match(
      /(?:title="Governor[^"]*">\s*Governor\s*<\/a>\s*|Governor<\/th>\s*<td[^>]*>)[\s\S]{0,120}?([A-Z][a-zA-Z.'-]+(?:\s+[A-Z][a-zA-Z.'-]+)+)/,
    );
    if (m) {
      const name = stripTags(m[1]).replace(/\[\d+\]/g, "").trim();
      if (name.length > 3 && !/california|state|lieutenant/i.test(name)) {
        return {
          name,
          title: "Governor",
          office: `Office of the Governor — ${state}`,
          website:
            stateCode === "CA" ? "https://www.gov.ca.gov" : `https://www.${stateCode.toLowerCase()}.gov`,
          source: "Wikipedia (live)",
        };
      }
    }

    // wikitext parse for Governor_of_X
    if (title.startsWith("Governor_of_")) {
      const wtJson = await fetchText(
        `https://en.wikipedia.org/w/api.php?action=parse&page=${encodeURIComponent(title)}&prop=wikitext&format=json&formatversion=2`,
      );
      if (wtJson) {
        try {
          const wt = (JSON.parse(wtJson) as { parse?: { wikitext?: string } }).parse?.wikitext || "";
          const inc = wt.match(/\|\s*incumbent\s*=\s*\[\[([^\]|]+)(?:\|[^\]]+)?\]\]/);
          if (inc?.[1]) {
            return {
              name: inc[1].trim(),
              title: "Governor",
              office: `Office of the Governor — ${state}`,
              website:
                stateCode === "CA"
                  ? "https://www.gov.ca.gov"
                  : `https://www.${stateCode.toLowerCase()}.gov`,
              source: "Wikipedia (live)",
            };
          }
        } catch {
          /* ignore */
        }
      }
    }
  }
  return null;
}
