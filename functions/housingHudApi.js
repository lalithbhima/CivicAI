/**
 * HUD housing search for Firebase Functions (mirrors shared/housingHudApi.ts).
 */

const LIHTC_QUERY =
  "https://services.arcgis.com/VTyQ9soqVukalItT/ArcGIS/rest/services/LIHTC/FeatureServer/0/query";
const ASSISTED_QUERY =
  "https://egis.hud.gov/arcgis/rest/services/hrl/HudResourceLocator/MapServer/2/query";
const ARCGIS_GEOCODE =
  "https://geocode.arcgis.com/arcgis/rest/services/World/GeocodeServer/findAddressCandidates";

const LIHTC_WHERE =
  "N_UNITS > 0 AND PROJ_ADD IS NOT NULL AND PROJ_ADD <> '' AND (DPV <> 'N' OR DPV IS NULL)";
const ASSISTED_WHERE =
  "HAS_ACTIVE_FINANCING_IND = 'Y' AND STD_ADDR IS NOT NULL AND STD_ADDR <> '' AND TOTAL_UNIT > 0";

const LIHTC_OUT_FIELDS =
  "OBJECTID,HUD_ID,PROJECT,PROJ_ADD,PROJ_CTY,PROJ_ST,PROJ_ZIP,STD_ADDR,STD_CITY,STD_ST,STD_ZIP5,DPV,N_UNITS,LI_UNITS,YR_PIS,CONTACT,CO_TEL,LAT,LON";
const ASSISTED_OUT_FIELDS =
  "OBJECTID,PROPERTY_NAME_TEXT,HAS_ACTIVE_FINANCING_IND,STD_ADDR,STD_CITY,STD_ST,STD_ZIP5,TOTAL_UNIT,ASSISTED_UNITS,MGMT_AGENT_NAME,OWNER_AGENT_NAME,MGMT_CONTACT_PHONE_NUM";

function trim(v) {
  return v != null ? String(v).trim() : "";
}

function num(v) {
  if (typeof v === "number" && Number.isFinite(v)) return v;
  if (v != null && String(v).trim() !== "") {
    const n = Number(v);
    return Number.isFinite(n) ? n : null;
  }
  return null;
}

function normalizeZip(zip) {
  return String(zip).replace(/\D/g, "").slice(0, 5);
}

function hasStreetNumber(address) {
  return /^\d{1,6}\s+\S/.test(String(address).trim());
}

function isDeliverableDpv(dpv) {
  return trim(dpv).toUpperCase() !== "N";
}

function haversineMiles(lat1, lng1, lat2, lng2) {
  const r = 3958.8;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) ** 2;
  return r * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

const STATE_NAME_TO_CODE = {
  california: "CA",
  texas: "TX",
  florida: "FL",
  "new york": "NY",
};

function stateToCode(raw) {
  const t = raw.trim();
  if (/^[A-Z]{2}$/i.test(t)) return t.toUpperCase();
  return STATE_NAME_TO_CODE[t.toLowerCase()] || t.slice(0, 2).toUpperCase();
}

function extractZip(query) {
  const m = query.match(/\b(\d{5})(?:-\d{4})?\b/);
  return m ? m[1] : null;
}

async function geocodeViaArcGis(query) {
  const variants = [query.trim(), `${query.trim()}, USA`];
  for (const q of variants) {
    const params = new URLSearchParams({
      f: "json",
      singleLine: q,
      maxLocations: "1",
      outFields: "City,Region,Postal,Subregion",
      countryCode: "USA",
    });
    const res = await fetch(`${ARCGIS_GEOCODE}?${params.toString()}`);
    if (!res.ok) continue;
    const data = await res.json();
    const hit = data.candidates?.[0];
    const loc = hit?.location;
    if (!loc) continue;
    const attrs = hit.attributes || {};
    return {
      lat: loc.y,
      lng: loc.x,
      city: trim(attrs.City) || trim(attrs.Subregion) || "Your area",
      state: stateToCode(trim(attrs.Region) || "US"),
      zip: trim(attrs.Postal).replace(/\D/g, "").slice(0, 5) || extractZip(q) || "",
      label: trim(hit.address) || q,
    };
  }
  return null;
}

async function geocodeViaCensus(query) {
  const url =
    `https://geocoding.geo.census.gov/geocoder/locations/onelineaddress` +
    `?address=${encodeURIComponent(query)}` +
    `&benchmark=Public_AR_Current&format=json`;
  const res = await fetch(url);
  if (!res.ok) return null;
  const data = await res.json();
  const match = data.result?.addressMatches?.[0];
  const coords = match?.coordinates;
  if (!coords) return null;
  const comps = match.addressComponents || {};
  return {
    lat: coords.y,
    lng: coords.x,
    city: trim(comps.city) || "Your area",
    state: stateToCode(trim(comps.state) || "US"),
    zip: trim(comps.zip).replace(/\D/g, "").slice(0, 5) || "",
    label: trim(match.matchedAddress) || query,
  };
}

async function geocodeUsAddress(query) {
  return (await geocodeViaArcGis(query)) || (await geocodeViaCensus(query));
}

async function queryHudLayer(endpoint, outFields, opts) {
  const params = new URLSearchParams({
    outFields,
    returnGeometry: "true",
    outSR: "4326",
    f: "json",
  });
  if (opts.mode === "spatial") {
    params.set("where", opts.where || "1=1");
    params.set("geometry", `${opts.lng},${opts.lat}`);
    params.set("geometryType", "esriGeometryPoint");
    params.set("inSR", "4326");
    params.set("spatialRel", "esriSpatialRelIntersects");
    params.set("distance", String(opts.radiusMiles));
    params.set("units", "esriSRUnit_StatuteMile");
    params.set("resultRecordCount", String(opts.limit));
  } else {
    const zipClause = `PROJ_ZIP='${opts.zip.replace(/'/g, "''")}'`;
    const extra = opts.where && opts.where !== "1=1" ? ` AND (${opts.where})` : "";
    params.set("where", `${zipClause}${extra}`);
    params.set("resultRecordCount", String(opts.limit));
  }
  const res = await fetch(`${endpoint}?${params.toString()}`);
  if (!res.ok) throw new Error(`HUD request failed (${res.status})`);
  const data = await res.json();
  if (data.error?.message) throw new Error(data.error.message);
  return data.features || [];
}

function mapLihtc(f, index, origin) {
  const a = f.attributes || {};
  const name = trim(a.PROJECT);
  if (!name) return null;
  const dpv = trim(a.DPV);
  if (dpv && !isDeliverableDpv(dpv)) return null;

  const address = trim(a.STD_ADDR) || trim(a.PROJ_ADD);
  if (!hasStreetNumber(address)) return null;

  const city = trim(a.STD_CITY) || trim(a.PROJ_CTY);
  const state = trim(a.STD_ST) || trim(a.PROJ_ST);
  const zip = normalizeZip(trim(a.STD_ZIP5) || trim(a.PROJ_ZIP));
  if (!city || !state || zip.length !== 5) return null;

  const totalUnits = num(a.N_UNITS);
  if (totalUnits != null && totalUnits <= 0) return null;

  const lat = typeof f.geometry?.y === "number" ? f.geometry.y : num(a.LAT);
  const lng = typeof f.geometry?.x === "number" ? f.geometry.x : num(a.LON);
  if (lat == null || lng == null) return null;

  return {
    id: `lihtc-${a.OBJECTID ?? index}`,
    name,
    address,
    city,
    state,
    zip,
    totalUnits,
    lowIncomeUnits: num(a.LI_UNITS),
    yearPlaced: trim(a.YR_PIS) || null,
    contact: trim(a.CONTACT) || null,
    phone: trim(a.CO_TEL) || null,
    lat,
    lng,
    source: "HUD LIHTC",
    availability: "active-rental",
    distanceMiles:
      origin && lat != null && lng != null ? haversineMiles(origin.lat, origin.lng, lat, lng) : null,
  };
}

function mapAssisted(f, index, origin) {
  const a = f.attributes || {};
  const name = trim(a.PROPERTY_NAME_TEXT);
  if (!name) return null;
  if (trim(a.HAS_ACTIVE_FINANCING_IND).toUpperCase() !== "Y") return null;

  const address = trim(a.STD_ADDR);
  if (!hasStreetNumber(address)) return null;

  const city = trim(a.STD_CITY);
  const state = trim(a.STD_ST);
  const zip = normalizeZip(trim(a.STD_ZIP5));
  if (!city || !state || zip.length !== 5) return null;

  const totalUnits = num(a.TOTAL_UNIT);
  if (totalUnits != null && totalUnits <= 0) return null;

  const lat = typeof f.geometry?.y === "number" ? f.geometry.y : null;
  const lng = typeof f.geometry?.x === "number" ? f.geometry.x : null;
  if (lat == null || lng == null) return null;

  return {
    id: `assisted-${a.OBJECTID ?? index}`,
    name,
    address,
    city,
    state,
    zip,
    totalUnits,
    lowIncomeUnits: num(a.ASSISTED_UNITS),
    yearPlaced: null,
    contact: trim(a.MGMT_AGENT_NAME) || trim(a.OWNER_AGENT_NAME) || null,
    phone: trim(a.MGMT_CONTACT_PHONE_NUM) || null,
    lat,
    lng,
    source: "HUD Assisted Housing",
    availability: "active-rental",
    distanceMiles:
      origin && lat != null && lng != null ? haversineMiles(origin.lat, origin.lng, lat, lng) : null,
  };
}

function isVerifiedActiveListing(listing) {
  return (
    listing.availability === "active-rental" &&
    hasStreetNumber(listing.address) &&
    listing.city &&
    listing.state &&
    normalizeZip(listing.zip).length === 5 &&
    listing.lat != null &&
    listing.lng != null &&
    !(listing.totalUnits != null && listing.totalUnits <= 0)
  );
}

async function searchHudHousingNearAddress(addressQuery, options = {}) {
  const radiusMiles = options.radiusMiles ?? 50;
  const displayLimit = options.limitPerSource ?? 25;
  const fetchLimit = Math.max(displayLimit, 40);
  const geo = await geocodeUsAddress(addressQuery.trim());
  if (!geo) throw new Error("Could not find that U.S. address.");

  const origin = { lat: geo.lat, lng: geo.lng };
  const areaLabel = geo.label.includes(geo.city) ? geo.label : `${geo.city}, ${geo.state}`;

  const [lihtcSpatial, lihtcZip, assisted] = await Promise.all([
    queryHudLayer(LIHTC_QUERY, LIHTC_OUT_FIELDS, {
      mode: "spatial",
      lat: geo.lat,
      lng: geo.lng,
      radiusMiles,
      limit: fetchLimit,
      where: LIHTC_WHERE,
    }).catch(() => []),
    geo.zip.length === 5
      ? queryHudLayer(LIHTC_QUERY, LIHTC_OUT_FIELDS, {
          mode: "zip",
          zip: geo.zip,
          limit: fetchLimit,
          where: LIHTC_WHERE,
        }).catch(() => [])
      : Promise.resolve([]),
    queryHudLayer(ASSISTED_QUERY, ASSISTED_OUT_FIELDS, {
      mode: "spatial",
      lat: geo.lat,
      lng: geo.lng,
      radiusMiles,
      limit: fetchLimit,
      where: ASSISTED_WHERE,
    }).catch(() => []),
  ]);

  const seen = new Set();
  const listings = [];
  for (const f of [...lihtcSpatial, ...lihtcZip, ...assisted]) {
    const mapped =
      f.attributes?.PROJECT != null
        ? mapLihtc(f, listings.length, origin)
        : mapAssisted(f, listings.length, origin);
    if (!mapped || !isVerifiedActiveListing(mapped)) continue;
    const key = `${mapped.name}|${mapped.address}|${mapped.city}`.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    listings.push(mapped);
  }
  listings.sort((a, b) => (a.distanceMiles ?? 999) - (b.distanceMiles ?? 999));
  const capped = listings.slice(0, displayLimit);

  return {
    listings: capped,
    areaLabel,
    radiusMiles,
    live: true,
    note:
      capped.length === 0
        ? `No active HUD affordable rental properties with verified addresses found within ${radiusMiles} miles of ${areaLabel}.`
        : `Showing ${capped.length} active HUD affordable rental propert${capped.length === 1 ? "y" : "ies"} with verified street addresses within ${radiusMiles} miles of ${areaLabel}. Contact each property for current unit availability.`,
  };
}

module.exports = { searchHudHousingNearAddress };
