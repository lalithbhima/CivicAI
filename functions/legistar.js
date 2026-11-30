/**
 * Live Legistar nearby search for Firebase Cloud Functions.
 * Mirrors shared/legistarApi nearby radius logic (CommonJS for Functions runtime).
 */

const LEGISTAR_API_BASE = "https://webapi.legistar.com/v1";
const DEFAULT_RADIUS = 100;

const LEGISTAR_SITES = [{ client: "sacramento", label: "City of Sacramento", city: "Sacramento", state: "CA", lat: 38.5816, lng: -121.4944 },
  { client: "westsacramento", label: "City of West Sacramento", city: "West Sacramento", state: "CA", lat: 38.5805, lng: -121.5302 },
  { client: "stockton", label: "City of Stockton", city: "Stockton", state: "CA", lat: 37.9577, lng: -121.2908 },
  { client: "napa", label: "City of Napa", city: "Napa", state: "CA", lat: 38.2975, lng: -122.2869 },
  { client: "oakland", label: "City of Oakland", city: "Oakland", state: "CA", lat: 37.8044, lng: -122.2712 },
  { client: "hayward", label: "City of Hayward", city: "Hayward", state: "CA", lat: 37.6688, lng: -122.0808 },
  { client: "alameda", label: "City of Alameda", city: "Alameda", state: "CA", lat: 37.7652, lng: -122.2416 },
  { client: "emeryville", label: "City of Emeryville", city: "Emeryville", state: "CA", lat: 37.8313, lng: -122.2852 },
  { client: "santaclara", label: "City of Santa Clara", city: "Santa Clara", state: "CA", lat: 37.3541, lng: -121.9552 },
  { client: "sanjose", label: "City of San Jose", city: "San Jose", state: "CA", lat: 37.3382, lng: -121.8863 },
  { client: "mountainview", label: "City of Mountain View", city: "Mountain View", state: "CA", lat: 37.3861, lng: -122.0839 },
  { client: "cupertino", label: "City of Cupertino", city: "Cupertino", state: "CA", lat: 37.323, lng: -122.0322 },
  { client: "sanmateocounty", label: "San Mateo County", city: "Redwood City", state: "CA", lat: 37.4852, lng: -122.2364 },
  { client: "eldorado", label: "El Dorado County", city: "Placerville", state: "CA", lat: 38.7296, lng: -120.7985 },
  { client: "solano", label: "Solano County", city: "Fairfield", state: "CA", lat: 38.2494, lng: -122.04 },
  { client: "fresno", label: "City of Fresno", city: "Fresno", state: "CA", lat: 36.7378, lng: -119.7871 },
  { client: "visalia", label: "City of Visalia", city: "Visalia", state: "CA", lat: 36.3302, lng: -119.2921 },
  { client: "salinas", label: "City of Salinas", city: "Salinas", state: "CA", lat: 36.6777, lng: -121.6555 },
  { client: "monterey", label: "City of Monterey", city: "Monterey", state: "CA", lat: 36.6002, lng: -121.8947 },
  { client: "goleta", label: "City of Goleta", city: "Goleta", state: "CA", lat: 34.4358, lng: -119.8276 },
  { client: "santabarbara", label: "City of Santa Barbara", city: "Santa Barbara", state: "CA", lat: 34.4208, lng: -119.6982 },

  
  { client: "longbeach", label: "City of Long Beach", city: "Long Beach", state: "CA", lat: 33.7701, lng: -118.1937 },
  { client: "lacounty", label: "Los Angeles County", city: "Los Angeles", state: "CA", lat: 34.0522, lng: -118.2437 },
  { client: "chulavista", label: "City of Chula Vista", city: "Chula Vista", state: "CA", lat: 32.6401, lng: -117.0842 },
  { client: "sanbernardino", label: "City of San Bernardino", city: "San Bernardino", state: "CA", lat: 34.1083, lng: -117.2898 },
  { client: "fontana", label: "City of Fontana", city: "Fontana", state: "CA", lat: 34.0922, lng: -117.435 },
  { client: "corona", label: "City of Corona", city: "Corona", state: "CA", lat: 33.8753, lng: -117.5664 },
  { client: "chino", label: "City of Chino", city: "Chino", state: "CA", lat: 34.0122, lng: -117.6889 },
  { client: "pomona", label: "City of Pomona", city: "Pomona", state: "CA", lat: 34.0551, lng: -117.75 },
  { client: "fullerton", label: "City of Fullerton", city: "Fullerton", state: "CA", lat: 33.8704, lng: -117.9242 },
  { client: "costamesa", label: "City of Costa Mesa", city: "Costa Mesa", state: "CA", lat: 33.6411, lng: -117.9187 },
  { client: "huntingtonbeach", label: "City of Huntington Beach", city: "Huntington Beach", state: "CA", lat: 33.6595, lng: -117.9988 },
  { client: "newportbeach", label: "City of Newport Beach", city: "Newport Beach", state: "CA", lat: 33.6189, lng: -117.9289 },
  { client: "westminsterca", label: "City of Westminster", city: "Westminster", state: "CA", lat: 33.7592, lng: -117.9897 },
  { client: "murrieta", label: "City of Murrieta", city: "Murrieta", state: "CA", lat: 33.5539, lng: -117.2139 },
  { client: "palmsprings", label: "City of Palm Springs", city: "Palm Springs", state: "CA", lat: 33.8303, lng: -116.5453 },
  { client: "cathedralcity", label: "City of Cathedral City", city: "Cathedral City", state: "CA", lat: 33.7797, lng: -116.4653 },

  
  { client: "chicago", label: "City of Chicago", city: "Chicago", state: "IL", lat: 41.8781, lng: -87.6298 },
  { client: "seattle", label: "City of Seattle", city: "Seattle", state: "WA", lat: 47.6062, lng: -122.3321 },
  { client: "kingcounty", label: "King County", city: "King County", state: "WA", lat: 47.548, lng: -122.25 },
  { client: "bellevue", label: "City of Bellevue", city: "Bellevue", state: "WA", lat: 47.6101, lng: -122.2015 },
  { client: "redmond", label: "City of Redmond", city: "Redmond", state: "WA", lat: 47.674, lng: -122.1215 },
  { client: "olympia", label: "City of Olympia", city: "Olympia", state: "WA", lat: 47.0379, lng: -122.9007 },
  { client: "salem", label: "City of Salem", city: "Salem", state: "OR", lat: 44.9429, lng: -123.0351 },
  { client: "denver", label: "City and County of Denver", city: "Denver", state: "CO", lat: 39.7392, lng: -104.9903 },
  { client: "phoenix", label: "City of Phoenix", city: "Phoenix", state: "AZ", lat: 33.4484, lng: -112.074 },
  { client: "mesa", label: "City of Mesa", city: "Mesa", state: "AZ", lat: 33.4152, lng: -111.8315 },
  { client: "boston", label: "City of Boston", city: "Boston", state: "MA", lat: 42.3601, lng: -71.0589 },
  { client: "detroit", label: "City of Detroit", city: "Detroit", state: "MI", lat: 42.3314, lng: -83.0458 },
  { client: "madison", label: "City of Madison", city: "Madison", state: "WI", lat: 43.0731, lng: -89.4012 },
  { client: "milwaukee", label: "City of Milwaukee", city: "Milwaukee", state: "WI", lat: 43.0389, lng: -87.9065 },
  { client: "stpaul", label: "City of Saint Paul", city: "Saint Paul", state: "MN", lat: 44.9537, lng: -93.09 },
  { client: "pittsburgh", label: "City of Pittsburgh", city: "Pittsburgh", state: "PA", lat: 40.4406, lng: -79.9959 },
  { client: "erie", label: "City of Erie", city: "Erie", state: "PA", lat: 42.1292, lng: -80.0851 },
  { client: "baltimore", label: "City of Baltimore", city: "Baltimore", state: "MD", lat: 39.2904, lng: -76.6122 },
  { client: "wilmington", label: "City of Wilmington", city: "Wilmington", state: "DE", lat: 39.7391, lng: -75.5398 },
  { client: "alexandria", label: "City of Alexandria", city: "Alexandria", state: "VA", lat: 38.8048, lng: -77.0469 },
  { client: "richmondva", label: "City of Richmond", city: "Richmond", state: "VA", lat: 37.5407, lng: -77.436 },
  { client: "hampton", label: "City of Hampton", city: "Hampton", state: "VA", lat: 37.0299, lng: -76.3452 },
  { client: "columbus", label: "City of Columbus", city: "Columbus", state: "OH", lat: 39.9612, lng: -82.9988 },
  { client: "louisville", label: "Louisville Metro", city: "Louisville", state: "KY", lat: 38.2527, lng: -85.7585 },
  { client: "nashville", label: "Metro Nashville", city: "Nashville", state: "TN", lat: 36.1627, lng: -86.7816 },
  { client: "greensboro", label: "City of Greensboro", city: "Greensboro", state: "NC", lat: 36.0726, lng: -79.792 },
  { client: "chapelhill", label: "Town of Chapel Hill", city: "Chapel Hill", state: "NC", lat: 35.9132, lng: -79.0558 },
  { client: "miamidade", label: "Miami-Dade County", city: "Miami", state: "FL", lat: 25.7617, lng: -80.1918 },
  { client: "broward", label: "Broward County", city: "Fort Lauderdale", state: "FL", lat: 26.1224, lng: -80.1373 },
  { client: "cityofdallas", label: "City of Dallas", city: "Dallas", state: "TX", lat: 32.7767, lng: -96.797 },
  { client: "plano", label: "City of Plano", city: "Plano", state: "TX", lat: 33.0198, lng: -96.6989 },
  { client: "mckinney", label: "City of McKinney", city: "McKinney", state: "TX", lat: 33.1972, lng: -96.6397 },
  { client: "corpuschristi", label: "City of Corpus Christi", city: "Corpus Christi", state: "TX", lat: 27.8006, lng: -97.3964 },
  { client: "kansascity", label: "City of Kansas City", city: "Kansas City", state: "MO", lat: 39.0997, lng: -94.5786 },];

function toRad(deg) {
  return (deg * Math.PI) / 180;
}

function milesBetween(a, b) {
  const R = 3958.8;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const lat1 = toRad(a.lat);
  const lat2 = toRad(b.lat);
  const h =
    Math.sin(dLat / 2) ** 2 + Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(h)));
}

function todayFilterDate() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function formatDate(iso) {
  if (!iso) return "Date TBD";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return String(iso).slice(0, 10);
  return d.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", year: "numeric" });
}

function isPlaceholder(event) {
  return String(event.EventComment || "")
    .toLowerCase()
    .includes("no meeting");
}

async function geocodeZip(zip) {
  const res = await fetch(`https://api.zippopotam.us/us/${zip}`);
  if (!res.ok) return null;
  const data = await res.json();
  const place = data.places && data.places[0];
  if (!place) return null;
  return {
    lat: Number(place.latitude),
    lng: Number(place.longitude),
    city: place["place name"],
    state: place["state abbreviation"],
  };
}

async function fetchClientEvents(client, limit = 12) {
  const start = todayFilterDate();
  const endDate = new Date();
  endDate.setDate(endDate.getDate() + 90);
  const end = endDate.toISOString().slice(0, 10);
  const params = new URLSearchParams({
    $top: String(Math.min(limit * 2, 80)),
    $orderby: "EventDate asc",
    $filter: `EventDate ge datetime'${start}' and EventDate le datetime'${end}'`,
  });
  const res = await fetch(`${LEGISTAR_API_BASE}/${encodeURIComponent(client)}/events?${params}`);
  if (!res.ok) throw new Error(`Legistar ${res.status}`);
  const raw = await res.json();
  if (!Array.isArray(raw)) return [];
  return raw.filter((e) => !isPlaceholder(e)).slice(0, limit);
}

function toDisplay(event, site) {
  const body = event.EventBodyName || "Public Meeting";
  const comment = (event.EventComment || "").trim();
  let description = `Official ${site.label} ${body} — open to the public.`;
  if (comment && !comment.toLowerCase().includes("no meeting")) {
    description = comment.length <= 220 ? comment : `${comment.slice(0, 217)}…`;
  }
  description += ` · ${site.distanceMiles.toFixed(0)} mi away`;
  return {
    id: `legistar-${event.EventId}-${site.client}`,
    title: `${body} (${site.city})`,
    description,
    date: formatDate(event.EventDate),
    time: (event.EventTime || "").trim() || "See agenda",
    location: (event.EventLocation || "").trim() || site.city,
    category: "Community",
    url: event.EventInSiteURL,
    isVirtual: false,
    ageAppropriate: true,
    source: "legistar",
  };
}

async function fetchNearby(zip, radiusMiles = DEFAULT_RADIUS) {
  const geo = await geocodeZip(zip);
  if (!geo) throw new Error(`Could not geocode ZIP ${zip}`);

  const nearby = LEGISTAR_SITES.map((site) => ({
    ...site,
    distanceMiles: milesBetween(geo, site),
  }))
    .filter((s) => s.distanceMiles <= radiusMiles)
    .sort((a, b) => a.distanceMiles - b.distanceMiles)
    .slice(0, 20);

  if (!nearby.length) {
    throw new Error(`No Legistar cities within ${radiusMiles} miles of ZIP ${zip}`);
  }

  const batches = await Promise.all(
    nearby.map(async (site) => {
      try {
        const raw = await fetchClientEvents(site.client, 12);
        return raw.map((e) => ({ sortKey: e.EventDate || "", event: toDisplay(e, site) }));
      } catch {
        return [];
      }
    }),
  );

  const events = batches
    .flat()
    .sort((a, b) => a.sortKey.localeCompare(b.sortKey))
    .map((x) => x.event)
    .slice(0, 48);

  const matched = nearby.filter((_, i) => batches[i].length > 0);
  const primary = matched[0] || nearby[0];

  return {
    events,
    jurisdiction: {
      label:
        matched.length > 1
          ? `${matched.length} cities within ${radiusMiles} mi`
          : primary.label,
      regionalFallback: true,
      regionalNote: `Live Legistar meetings within ${radiusMiles} miles of ZIP ${zip} (${geo.city}, ${geo.state}).`,
    },
    sitesQueried: nearby.map((s) => s.client),
    sitesMatched: matched.map((s) => s.client),
    radiusMiles,
  };
}

module.exports = { fetchNearby, DEFAULT_RADIUS };
