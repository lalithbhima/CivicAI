import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { fetchCountyEducationBoardLive, fetchSchoolBoardLive } from "../shared/liveOfficialRosters";
import type { LocalGeography } from "../shared/localGeography";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const outDir = path.join(__dirname, "..", "client/public/data");

async function loadCoeCounties(): Promise<string[]> {
  const raw = await fs.readFile(path.join(outDir, "ca-coe-boards.json"), "utf8");
  const parsed = JSON.parse(raw) as { counties: Record<string, unknown> };
  return Object.keys(parsed.counties).sort();
}

async function countyBoard(county: string) {
  const geo: LocalGeography = {
    query: `${county} County, CA`,
    city: county,
    county,
    state: "CA",
    zip: "",
    lat: null,
    lng: null,
    schoolDistricts: [],
    placeName: county,
    countyName: `${county} County`,
    sources: ["CDE directory"],
    ocdIds: [],
  };
  const people = await fetchCountyEducationBoardLive(geo);
  if (people.length < 3) return null;
  return {
    officials: people.map((p) => ({
      name: p.name,
      title: p.title,
      office: p.office,
      website: p.website,
      source: p.source,
    })),
    sourceUrl: people[0]?.website || "",
    fetchedAt: new Date().toISOString(),
  };
}

const SAMPLE_DISTRICTS = [
  "Folsom-Cordova Unified",
  "Elk Grove Unified",
  "Los Angeles Unified",
  "San Francisco Unified",
  "San Diego Unified",
  "Long Beach Unified",
  "Fresno Unified",
  "Oakland Unified",
];

async function districtBoard(name: string) {
  const districtName = /school district/i.test(name) ? name : `${name} School District`;
  const geo: LocalGeography = {
    query: districtName,
    city: name.split(" ")[0] || "California",
    county: "",
    state: "CA",
    zip: "",
    lat: null,
    lng: null,
    schoolDistricts: [{ name: districtName, geoid: "", kind: "unified" }],
    placeName: districtName,
    sources: ["CDE directory"],
    ocdIds: [],
  };
  const people = await Promise.race([
    fetchSchoolBoardLive(geo),
    new Promise<never>((_, reject) => setTimeout(() => reject(new Error("timeout")), 45000)),
  ]).catch(() => [] as Awaited<ReturnType<typeof fetchSchoolBoardLive>>);
  if (people.length < 3) return null;
  return {
    officials: people.map((p) => ({
      name: p.name,
      title: p.title,
      office: p.office,
      website: p.website,
      source: p.source,
    })),
    sourceUrl: people[0]?.website || "",
    fetchedAt: new Date().toISOString(),
  };
}

const counties = await loadCoeCounties();
const countyBoards: Record<string, Awaited<ReturnType<typeof countyBoard>>> = {};
for (let i = 0; i < counties.length; i += 6) {
  const chunk = counties.slice(i, i + 6);
  const results = await Promise.all(
    chunk.map(async (county) => ({ county, data: await countyBoard(county) })),
  );
  for (const { county, data } of results) {
    if (data) countyBoards[county] = data;
  }
  console.log(`counties ${Math.min(i + 6, counties.length)}/${counties.length}`);
}

const districtBoards: Record<string, Awaited<ReturnType<typeof districtBoard>>> = {};
for (const name of SAMPLE_DISTRICTS) {
  const data = await districtBoard(name);
  if (data) districtBoards[name.replace(/\s+School District$/i, "").trim()] = data;
  console.log("district", name, data ? data.officials.length : 0);
}

const payload = {
  generatedAt: new Date().toISOString(),
  countyBoards,
  districtBoards,
};

await fs.writeFile(path.join(outDir, "ca-education-rosters.json"), JSON.stringify(payload, null, 2));
console.log(
  `Wrote ${Object.keys(countyBoards).length} county boards, ${Object.keys(districtBoards).length} district boards`,
);
