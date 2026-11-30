/**
 * Pre-fetch Legistar meetings for all catalog sites (used as production
 * geo-fallback when Cloud Functions / Express proxy aren't available).
 * Runtime Events prefers LIVE /api/events/nearby.
 */

import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "..");

async function main() {
  const { fetchLegistarEvents, legistarEventToCivicEvent } = await import("../shared/legistarApi.ts");
  const { LEGISTAR_SITES, locationCacheKey } = await import("../shared/legistarClients.ts");

  const jurisdictions = {};
  const fetchedAt = new Date().toISOString();
  let ok = 0;
  let fail = 0;

  for (const site of LEGISTAR_SITES) {
    const cacheKey = locationCacheKey(site.city, site.state);
    try {
      const raw = await fetchLegistarEvents(site.client, { limit: 20 });
      const events = raw.map((e) =>
        legistarEventToCivicEvent(e, site.label, { cityLabel: site.city }),
      );
      if (!events.length) {
        console.warn(`  · ${cacheKey}: 0 upcoming`);
        continue;
      }
      jurisdictions[cacheKey] = {
        events,
        jurisdiction: site.label,
        regionalFallback: false,
        message: undefined,
        client: site.client,
        lat: site.lat,
        lng: site.lng,
        city: site.city,
        state: site.state,
      };
      ok += 1;
      console.log(`  ✓ ${cacheKey} (${events.length})`);
    } catch (err) {
      fail += 1;
      console.warn(`  ✗ ${cacheKey}: ${err instanceof Error ? err.message.slice(0, 80) : err}`);
    }
  }

  const outDir = path.join(root, "client", "public", "data");
  await mkdir(outDir, { recursive: true });
  const outPath = path.join(outDir, "legistar-cache.json");
  await writeFile(outPath, JSON.stringify({ fetchedAt, jurisdictions }, null, 2));
  console.log(`Wrote Legistar cache → ${outPath} (${ok} ok, ${fail} failed)`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
