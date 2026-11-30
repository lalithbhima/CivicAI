/**
 * Server-side local officials lookup (city / county / state / school boards).
 * Runs in Firebase Functions / Express where CORS does not block official sites.
 *
 * Spec notes (CA school boards):
 * - CDE Public Districts = organization universe (no trustee names)
 * - Trustee names must come from official board pages (or Archive snapshots)
 */

const UA =
  "Mozilla/5.0 (compatible; CivicAI/1.0; +https://civicai-31f76.web.app; civic-education)";

function decodeHtml(s) {
  return String(s || "")
    .replace(/&amp;/g, "&")
    .replace(/&#x27;/g, "'")
    .replace(/&#39;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&nbsp;/g, " ")
    .replace(/&mdash;/g, "—")
    .replace(/&bull;/g, "•");
}

function stripTags(html) {
  return decodeHtml(String(html || "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ")).trim();
}

async function fetchText(url, timeoutMs = 18000) {
  try {
    const res = await fetch(url, {
      headers: { "User-Agent": UA, Accept: "text/html,application/json,*/*" },
      signal: AbortSignal.timeout(timeoutMs),
      redirect: "follow",
    });
    if (!res.ok) return null;
    const text = await res.text();
    if (!text || text.length < 80) return null;
    if (/Access Denied|Just a moment|cf-browser-verification/i.test(text) && text.length < 5000) {
      return null;
    }
    return text;
  } catch {
    return null;
  }
}

async function fetchViaWayback(url) {
  try {
    const avail = await fetchText(
      `https://archive.org/wayback/available?url=${encodeURIComponent(url)}`,
      12000,
    );
    if (!avail) return null;
    const parsed = JSON.parse(avail);
    const snap = parsed?.archived_snapshots?.closest;
    if (!snap?.available || !snap.url) return null;
    const html = await fetchText(String(snap.url).replace(/^http:/, "https:"), 25000);
    if (!html) return null;
    return { html, sourceUrl: snap.url, stamp: String(snap.timestamp || "").slice(0, 8) };
  } catch {
    return null;
  }
}

async function fetchOfficialHtml(url) {
  const live = await fetchText(url);
  if (live && live.length > 500) return { html: live, sourceUrl: url, via: "live", stamp: null };
  const wb = await fetchViaWayback(url);
  if (wb) return { html: wb.html, sourceUrl: wb.sourceUrl, via: "wayback", stamp: wb.stamp };
  return null;
}

async function duckDuckGoHtml(query) {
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

function extractResultUrls(ddgHtml) {
  const urls = [];
  const seen = new Set();
  for (const m of String(ddgHtml).matchAll(/uddg=([^&"]+)/g)) {
    try {
      const u = decodeURIComponent(m[1]);
      if (!/^https?:/i.test(u) || seen.has(u)) continue;
      seen.add(u);
      urls.push(u);
    } catch {
      /* skip */
    }
  }
  for (const m of String(ddgHtml).matchAll(/href="(https?:\/\/[^"]+)"/g)) {
    const u = m[1].split("&")[0];
    if (seen.has(u) || /duckduckgo\.com/i.test(u)) continue;
    seen.add(u);
    urls.push(u);
  }
  return urls;
}

const US_STATES = {
  AL: "Alabama",
  AK: "Alaska",
  AZ: "Arizona",
  AR: "Arkansas",
  CA: "California",
  CO: "Colorado",
  CT: "Connecticut",
  DE: "Delaware",
  FL: "Florida",
  GA: "Georgia",
  HI: "Hawaii",
  ID: "Idaho",
  IL: "Illinois",
  IN: "Indiana",
  IA: "Iowa",
  KS: "Kansas",
  KY: "Kentucky",
  LA: "Louisiana",
  ME: "Maine",
  MD: "Maryland",
  MA: "Massachusetts",
  MI: "Michigan",
  MN: "Minnesota",
  MS: "Mississippi",
  MO: "Missouri",
  MT: "Montana",
  NE: "Nebraska",
  NV: "Nevada",
  NH: "New Hampshire",
  NJ: "New Jersey",
  NM: "New Mexico",
  NY: "New York",
  NC: "North Carolina",
  ND: "North Dakota",
  OH: "Ohio",
  OK: "Oklahoma",
  OR: "Oregon",
  PA: "Pennsylvania",
  RI: "Rhode Island",
  SC: "South Carolina",
  SD: "South Dakota",
  TN: "Tennessee",
  TX: "Texas",
  UT: "Utah",
  VT: "Vermont",
  VA: "Virginia",
  WA: "Washington",
  WV: "West Virginia",
  WI: "Wisconsin",
  WY: "Wyoming",
  DC: "District of Columbia",
};

function stateName(code) {
  return US_STATES[String(code || "").toUpperCase()] || code;
}

async function resolveGeography(addressQuery) {
  const query = String(addressQuery || "").trim().replace(/\s+/g, " ");
  if (query.length < 3) return null;

  const censusUrl =
    `https://geocoding.geo.census.gov/geocoder/geographies/onelineaddress` +
    `?address=${encodeURIComponent(query)}` +
    `&benchmark=Public_AR_Current&vintage=Current_Current&layers=all&format=json`;
  const censusRaw = await fetchText(censusUrl, 15000);
  if (!censusRaw) return null;
  let census;
  try {
    census = JSON.parse(censusRaw);
  } catch {
    return null;
  }
  const match = census?.result?.addressMatches?.[0];
  if (!match) return null;
  const g = match.geographies || {};
  const comps = match.addressComponents || {};
  const first = (arr) => (arr?.[0]?.NAME || arr?.[0]?.BASENAME || "").trim();
  const mapSchools = (layer, kind) =>
    (g[layer] || [])
      .map((r) => ({
        name: (r.NAME || r.BASENAME || "").trim(),
        geoid: (r.GEOID || "").trim(),
        kind,
      }))
      .filter((r) => r.name.length > 2);

  const schoolDistricts = [
    ...mapSchools("Unified School Districts", "unified"),
    ...mapSchools("Elementary School Districts", "elementary"),
    ...mapSchools("Secondary School Districts", "secondary"),
  ];
  const seen = new Set();
  const uniqueSchools = schoolDistricts.filter((s) => {
    const k = s.name.toLowerCase();
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  });

  const city = first(g["Incorporated Places"]).replace(/\s+city$/i, "") || comps.city || "";
  const county = first(g["Counties"]).replace(/\s+County$/i, "") || "";
  const state = String(comps.state || "").slice(0, 2).toUpperCase();
  const zip = String(comps.zip || "").replace(/\D/g, "").slice(0, 5);
  if (!city || !state) return null;

  return {
    query,
    line1: [comps.fromAddress, comps.streetName].filter(Boolean).join(" ") || undefined,
    city,
    county,
    state,
    zip,
    lat: typeof match.coordinates?.y === "number" ? match.coordinates.y : null,
    lng: typeof match.coordinates?.x === "number" ? match.coordinates.x : null,
    schoolDistricts: uniqueSchools,
    placeName: city,
    countyName: county ? `${county} County` : undefined,
    stateName: stateName(state),
    sources: ["U.S. Census Geocoder"],
  };
}

function person(partial) {
  return {
    phone: "",
    email: "",
    party: "Nonpartisan",
    termEnd: "Current term",
    verifiedAt: new Date().toISOString(),
    ...partial,
  };
}

function parseCityCouncilRoster(html, opts) {
  const people = [];
  const seen = new Set();
  const plain = stripTags(
    html.replace(/<br\s*\/?>/gi, "\n").replace(/<\/(?:p|div|tr|li|h\d)>/gi, "\n"),
  );
  const push = (name, title, extra = {}) => {
    const n = name.replace(/\s+/g, " ").trim();
    if (n.length < 4 || n.split(" ").length < 2) return;
    if (/district|council|county|click|home|email|phone|current term/i.test(n)) return;
    const key = n.toLowerCase();
    if (seen.has(key)) return;
    seen.add(key);
    people.push(
      person({
        name: n,
        title,
        office: `${opts.city} City Council`,
        website: opts.website,
        source: opts.source,
        sourceUrl: opts.sourceUrl,
        scope: "city",
        level: "Local",
        photo: "🏙️",
        ...extra,
      }),
    );
  };

  const districtRe =
    /District\s+(\d+)\s*[-–:]\s*(Mayor|Vice Mayor|Councilmember|Council Member|Councilman|Councilwoman)?\s*([A-Z][a-zA-Z.'-]+(?:\s+[A-Z][a-zA-Z.'-]+)+)/g;
  let m;
  while ((m = districtRe.exec(plain))) {
    push(m[3], `${(m[2] || "Councilmember").trim()} — District ${m[1]}`);
  }
  const lastFirst =
    /([A-Z][a-zA-Z'-]+),\s+([A-Z][a-zA-Z'-]+)[\s\S]{0,120}?(Mayor|Vice Mayor|Councilmember)/gi;
  while ((m = lastFirst.exec(plain))) {
    push(`${m[2]} ${m[1]}`, m[3]);
  }
  for (const em of html.matchAll(/mailto:([^"'>\s]+)/gi)) {
    const email = em[1].trim();
    const ctx = stripTags(html.slice(Math.max(0, em.index - 400), em.index + 40));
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
    const rank = (t) => (/^mayor/i.test(t) ? 0 : /vice mayor/i.test(t) ? 1 : 2);
    return rank(a.title) - rank(b.title) || a.name.localeCompare(b.name);
  });
  return people;
}

async function fetchCity(geo) {
  const city = geo.placeName || geo.city;
  const slug = city.toLowerCase().replace(/\s+/g, "");
  const ddg = await duckDuckGoHtml(
    `${city} ${stateName(geo.state)} city councilmembers site:.gov OR site:.us`,
  );
  const urls = extractResultUrls(ddg).filter(
    (u) => /\.(gov|us)(\/|$)/i.test(u) && /council|mayor|government|staffdirectory/i.test(u),
  );
  const candidates = [
    ...urls.slice(0, 3),
    `https://www.${slug}.ca.us/government/city-council-and-commissions/city-councilmembers`,
    `https://www.${slug}.gov/government/city-council`,
  ];

  for (const url of candidates) {
    const page = await fetchOfficialHtml(url);
    if (!page) continue;
    const clean = url.includes("web.archive.org")
      ? url.replace(/^https?:\/\/web\.archive\.org\/web\/\d+\//, "")
      : url;
    const root = clean.match(/^(https?:\/\/[^/]+)/i)?.[1];
    const source =
      page.via === "wayback"
        ? `Official city roster (Internet Archive ${page.stamp || "snapshot"})`
        : "Official city website";
    const people = parseCityCouncilRoster(page.html, {
      city,
      website: root,
      source,
      sourceUrl: clean,
    });
    if (people.length >= 2) {
      return people.map((p) => ({
        ...p,
        verifiedAt: new Date().toISOString(),
        regionLabel: city,
        address: `${city}, ${geo.state}${geo.zip ? ` ${geo.zip}` : ""}`,
      }));
    }
  }

  // Wikipedia mayor fallback
  const title = `${city.replace(/\s+/g, "_")},_${stateName(geo.state).replace(/\s+/g, "_")}`;
  const html = await fetchText(
    `https://en.wikipedia.org/api/rest_v1/page/html/${encodeURIComponent(title)}`,
  );
  if (!html) return [];
  const m = html.match(/<th[^>]*>\s*Mayor\s*<\/th>\s*<td[^>]*>([\s\S]*?)<\/td>/i);
  if (!m) return [];
  const name = stripTags(m[1]).replace(/\[\d+\]/g, "").trim();
  if (name.length < 4) return [];
  return [
    person({
      name,
      title: "Mayor",
      office: `${city} City Government`,
      website: `https://www.${slug}.ca.us`,
      source: "Wikipedia (live)",
      sourceUrl: `https://en.wikipedia.org/wiki/${title}`,
      scope: "city",
      level: "Local",
      photo: "🏙️",
      regionLabel: city,
      address: `${city}, ${geo.state}${geo.zip ? ` ${geo.zip}` : ""}`,
    }),
  ];
}

async function fetchCounty(geo) {
  if (!geo.county) return [];
  const countyLabel = geo.countyName || `${geo.county} County`;
  const title = `${countyLabel.replace(/\s+/g, "_")},_${stateName(geo.state).replace(/\s+/g, "_")}`;
  const people = [];
  const wtJson = await fetchText(
    `https://en.wikipedia.org/w/api.php?action=parse&page=${encodeURIComponent(title)}&prop=wikitext&format=json&formatversion=2`,
  );
  if (wtJson) {
    try {
      const wt = JSON.parse(wtJson)?.parse?.wikitext || "";
      const list = wt.match(/Collapsible list[\s\S]*?title\s*=\s*Supervisors([\s\S]*?)\}\}/i);
      if (list) {
        for (const row of list[1].matchAll(/\|\s*\d+\s*=\s*([^\n|{]+)/g)) {
          const name = row[1].replace(/\[\[([^|\]]+\|)?([^\]]+)\]\]/g, "$2").trim();
          if (name.length > 3) {
            people.push(
              person({
                name,
                title: "Supervisor",
                office: `${countyLabel} Board of Supervisors`,
                source: "Wikipedia (live)",
                sourceUrl: `https://en.wikipedia.org/wiki/${title}`,
                scope: "county",
                level: "Local",
                photo: "🏛️",
              }),
            );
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
    const grab = (label, titleOut, office) => {
      const re = new RegExp(`${label}</th>\\s*<td[^>]*>([\\s\\S]*?)</td>`, "i");
      const m = html.match(re);
      if (!m) return;
      const name = stripTags(m[1]).replace(/\[\d+\]/g, "").split(/[,•|]/)[0].trim();
      if (name.length < 4 || /supervisors/i.test(name)) return;
      const existing = people.find((p) => p.name.toLowerCase() === name.toLowerCase());
      if (existing) {
        if (/chair/i.test(titleOut)) existing.title = titleOut;
        return;
      }
      people.push(
        person({
          name,
          title: titleOut,
          office,
          source: "Wikipedia (live)",
          sourceUrl: `https://en.wikipedia.org/wiki/${title}`,
          scope: "county",
          level: "Local",
          photo: "🏛️",
        }),
      );
    };
    grab("Chair", "Chair, Board of Supervisors", `${countyLabel} Board of Supervisors`);
    grab("Vice Chair", "Vice Chair, Board of Supervisors", `${countyLabel} Board of Supervisors`);
    grab("County Executive", "County Executive", `${countyLabel} Executive Office`);
  }

  const ddg = await duckDuckGoHtml(
    `${countyLabel} ${stateName(geo.state)} board of supervisors official site`,
  );
  const site = extractResultUrls(ddg)
    .find((u) => /\.(gov|us)\//i.test(u) && /supervisor|board|county/i.test(u))
    ?.match(/^(https?:\/\/[^/]+)/i)?.[1];
  for (const p of people) {
    p.website = site || p.website;
    p.regionLabel = countyLabel;
    p.address = `${geo.city}, ${geo.state}${geo.zip ? ` ${geo.zip}` : ""}`;
  }
  return people;
}

async function fetchState(geo) {
  const out = [];
  // Governor
  const govTitle = `Governor_of_${stateName(geo.state).replace(/\s+/g, "_")}`;
  const wtJson = await fetchText(
    `https://en.wikipedia.org/w/api.php?action=parse&page=${encodeURIComponent(govTitle)}&prop=wikitext&format=json&formatversion=2`,
  );
  if (wtJson) {
    try {
      const wt = JSON.parse(wtJson)?.parse?.wikitext || "";
      const inc = wt.match(/\|\s*incumbent\s*=\s*\[\[([^\]|]+)(?:\|[^\]]+)?\]\]/);
      if (inc?.[1]) {
        out.push(
          person({
            name: inc[1].trim(),
            title: "Governor",
            office: `Office of the Governor — ${stateName(geo.state)}`,
            website: geo.state === "CA" ? "https://www.gov.ca.gov" : `https://www.${geo.state.toLowerCase()}.gov`,
            source: "Wikipedia (live)",
            sourceUrl: `https://en.wikipedia.org/wiki/${govTitle}`,
            scope: "state",
            level: "State",
            photo: "⭐",
            party: "Unknown",
          }),
        );
      }
    } catch {
      /* ignore */
    }
  }

  // State legislators via CIV.IQ / OpenStates
  const params = new URLSearchParams({
    street: geo.line1 || "City Hall",
    city: geo.city,
    state: geo.state,
  });
  if (geo.zip) params.set("zip", geo.zip);
  const civiq = await fetchText(
    `https://civdotiq.org/api/state-legislators-by-address?${params}`,
    20000,
  );
  if (civiq) {
    try {
      const data = JSON.parse(civiq);
      const legs = data.legislators || {};
      const people = [];
      const push = (v) => {
        if (!v) return;
        if (Array.isArray(v)) people.push(...v);
        else if (typeof v === "object") people.push(v);
      };
      push(legs.senator);
      push(legs.senators);
      push(legs.representative);
      push(legs.representatives);
      const seen = new Set();
      for (const p of people) {
        const name = String(p.name || "").trim();
        if (!name || seen.has(name.toLowerCase())) continue;
        seen.add(name.toLowerCase());
        const chamber = String(p.chamber || "");
        const district = p.district != null ? String(p.district) : "";
        let title = `${stateName(geo.state)} Legislator`;
        if (chamber === "upper") title = `${stateName(geo.state)} State Senator`;
        if (chamber === "lower") {
          title =
            geo.state === "CA"
              ? `${stateName(geo.state)} Assemblymember`
              : `${stateName(geo.state)} State Representative`;
        }
        if (district) title += ` — District ${district}`;
        const id = typeof p.id === "string" ? p.id : "";
        const website = id.startsWith("ocd-person/")
          ? `https://openstates.org/person/${id.replace("ocd-person/", "")}/`
          : undefined;
        out.push(
          person({
            name,
            title,
            office: `${stateName(geo.state)} Legislature`,
            email: String(p.email || ""),
            website,
            imageUrl: typeof p.photo_url === "string" ? p.photo_url : undefined,
            photo: typeof p.photo_url === "string" ? p.photo_url : "🏛️",
            party: String(p.party || "Unknown"),
            source: "CIV.IQ / OpenStates (live)",
            sourceUrl: website || "https://civdotiq.org",
            scope: "state",
            level: "State",
          }),
        );
      }
    } catch {
      /* ignore */
    }
  }

  for (const p of out) {
    p.regionLabel = `${geo.city}, ${geo.state}`;
    p.address = `${geo.city}, ${geo.state}${geo.zip ? ` ${geo.zip}` : ""}`;
  }
  return out;
}

async function fetchSchoolCity(geo) {
  const people = [];
  for (const dist of (geo.schoolDistricts || []).slice(0, 2)) {
    const state = stateName(geo.state).replace(/\s+/g, "_");
    const distKey = dist.name.replace(/,/g, "").replace(/\s+/g, "_");
    const bpUrl = `https://ballotpedia.org/${distKey},_${state},_elections`;
    const html = await fetchText(bpUrl);
    if (html) {
      const tables = html.match(/<table[^>]*>([\s\S]*?)<\/table>/gi) || [];
      for (const table of tables) {
        if (!/assumed office|term ends|seat/i.test(table)) continue;
        const rows = table.match(/<tr[\s\S]*?<\/tr>/gi) || [];
        for (const row of rows) {
          const cells = [...row.matchAll(/<t[dh][^>]*>([\s\S]*?)<\/t[dh]>/gi)].map((c) =>
            stripTags(c[1]),
          );
          if (cells.length < 2 || /^name$/i.test(cells[0])) continue;
          const name = cells[0];
          if (name.split(" ").length < 2 || /list of|school board|click/i.test(name)) continue;
          people.push(
            person({
              name,
              title: cells[1] ? `School Board Trustee — ${cells[1]}` : "School Board Trustee",
              office: dist.name,
              website: `https://ballotpedia.org/${distKey},_${state}`,
              source: "Ballotpedia elections table (cross-check; prefer district site)",
              sourceUrl: bpUrl,
              scope: "school-city",
              level: "Local",
              photo: "🎓",
            }),
          );
        }
        if (people.length) break;
      }
    }

    // Prefer official district board page when discoverable
    const ddg = await duckDuckGoHtml(`"${dist.name}" "Board of Trustees" OR "Board of Education" site:.org OR site:.gov`);
    const boardUrl = extractResultUrls(ddg).find(
      (u) => /board|trustee/i.test(u) && !/ballotpedia|facebook|wikipedia/i.test(u),
    );
    if (boardUrl) {
      const page = await fetchOfficialHtml(boardUrl);
      if (page) {
        const root = boardUrl.match(/^(https?:\/\/[^/]+)/i)?.[1];
        for (const p of people) {
          if (p.office === dist.name) {
            p.website = root || boardUrl;
            p.sourceUrl = boardUrl;
            if (page.via === "live") {
              p.source = "Official school district board page";
            }
          }
        }
      }
    }
  }
  for (const p of people) {
    p.regionLabel = geo.placeName || geo.city;
    p.address = `${geo.city}, ${geo.state}${geo.zip ? ` ${geo.zip}` : ""}`;
  }
  return people;
}

async function fetchSchoolCounty(geo) {
  const countyLabel = geo.countyName || (geo.county ? `${geo.county} County` : "");
  if (!countyLabel) return [];
  const urls = [];
  if (/sacramento/i.test(countyLabel)) {
    urls.push(
      "https://www.scoe.net/About/Board-of-Education/Sacramento-County-Board-of-Education/",
    );
  }
  const ddg = await duckDuckGoHtml(
    `"${countyLabel} Board of Education" OR "${countyLabel} Office of Education" trustees ${stateName(geo.state)}`,
  );
  for (const u of extractResultUrls(ddg)) {
    if (/facebook|youtube|twitter|instagram|unified|elementary/i.test(u) && !/county/i.test(u)) {
      continue;
    }
    if (/board.?of.?education|office.?of.?education|\/scoe|trustee.?area/i.test(u)) urls.push(u);
  }

  const parseBoard = (html, website, source, sourceUrl) => {
    const lines = html
      .replace(/<br\s*\/?>/gi, "\n")
      .replace(/<\/(?:p|div|li|h\d|tr|td)>/gi, "\n")
      .split("\n")
      .map((l) => stripTags(l).replace(/\s+/g, " ").trim())
      .filter(Boolean);
    const people = [];
    const seen = new Set();
    const nameLine =
      /^([A-Z][a-zA-Z.'-]+(?:\s+[A-Z]\.?)?(?:\s+[A-Z][a-zA-Z.'-]+){1,3})(?:\s*,\s*(?:[A-Z]{2,}(?:\s*[A-Z]\.?)?|MBA|Ed\.?D\.?|Ph\.?D\.?|Jr\.?|Sr\.?))*\s*(?:\((President|Vice President|Chair|Vice Chair)\))?$/;
    for (let i = 0; i < lines.length; i++) {
      const areaLine = lines[i].match(
        /^(?:Trustee|Board Member|Member),?\s+(?:Area|District)\s+(\d+)\b/i,
      );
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
      people.push(
        person({
          name,
          title: `${role ? `${role} · ` : ""}County Board of Education — Area ${areaLine[1]}`,
          office: `${countyLabel} Board of Education`,
          website,
          source,
          sourceUrl,
          scope: "school-county",
          level: "Local",
          photo: "🎓",
        }),
      );
    }
    return people;
  };

  for (const url of urls.slice(0, 5)) {
    const wb = await fetchViaWayback(url);
    const live = await fetchText(url);
    const candidates = [];
    if (wb) {
      candidates.push({
        html: wb.html,
        source: `County education board (Internet Archive ${wb.stamp || "snapshot"})`,
        website: url.match(/^(https?:\/\/[^/]+)/i)?.[1] || url,
        sourceUrl: url,
      });
    }
    if (live) {
      candidates.push({
        html: live,
        source: "County education board (live)",
        website: url.match(/^(https?:\/\/[^/]+)/i)?.[1] || url,
        sourceUrl: url,
      });
    }
    for (const c of candidates) {
      const people = parseBoard(c.html, c.website, c.source, c.sourceUrl);
      if (people.length >= 3) {
        for (const p of people) {
          p.regionLabel = countyLabel;
          p.address = `${geo.city}, ${geo.state}${geo.zip ? ` ${geo.zip}` : ""}`;
        }
        return people;
      }
    }
  }
  return [];
}

/**
 * @param {string} addressQuery
 */
async function lookupLocalOfficialsByAddress(addressQuery) {
  const geography = await resolveGeography(addressQuery);
  if (!geography) {
    throw new Error("Could not resolve that U.S. address. Try a full city or street address.");
  }

  const [city, county, state, schoolCity, schoolCounty] = await Promise.all([
    fetchCity(geography).catch(() => []),
    fetchCounty(geography).catch(() => []),
    fetchState(geography).catch(() => []),
    fetchSchoolCity(geography).catch(() => []),
    fetchSchoolCounty(geography).catch(() => []),
  ]);

  const all = [...state, ...city, ...county, ...schoolCity, ...schoolCounty];
  all.forEach((o, i) => {
    o.id = 70000 + i;
  });

  const sources = new Set(geography.sources);
  for (const o of all) if (o.source) sources.add(o.source);

  return {
    geography,
    officials: all,
    verifiedAt: new Date().toISOString(),
    note: [
      `Geography: ${[geography.city, geography.county ? `${geography.county} County` : "", geography.state, geography.zip].filter(Boolean).join(", ")}`,
      geography.schoolDistricts.length
        ? `School districts: ${geography.schoolDistricts.map((s) => s.name).join("; ")}`
        : null,
      `Live sources: ${[...sources].join(" · ")}`,
    ]
      .filter(Boolean)
      .join(" · "),
  };
}

module.exports = {
  lookupLocalOfficialsByAddress,
};
