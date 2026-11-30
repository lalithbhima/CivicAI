import { lookupLocalOfficialsInBrowser } from "../shared/localOfficialsBrowser";
import { lookupLocalOfficialsByAddress } from "../shared/localOfficialsLookup";

const addr = process.argv[2] || "4607 Sparrow Drive, Folsom, CA 95630";
const mode = process.argv[3] || "browser";

const fn = mode === "server" ? lookupLocalOfficialsByAddress : lookupLocalOfficialsInBrowser;
const r = await fn(addr);
console.log("mode", mode);
console.log(
  "geo",
  r.geography.city,
  r.geography.county,
  r.geography.zip,
  r.geography.schoolDistricts?.map((s) => s.name),
);
for (const scope of ["city", "county", "state", "school-city", "school-county"]) {
  const n = r.officials.filter((o) => o.scope === scope);
  console.log(scope, n.length, n.slice(0, 5).map((o) => `${o.name} (${o.source})`));
}
