const { onRequest } = require("firebase-functions/v2/https");
const { searchHudHousingNearAddress } = require("./housingHudApi");

exports.housingSearch = onRequest(
  { cors: true, region: "us-central1", timeoutSeconds: 60, memory: "512MiB" },
  async (req, res) => {
    if (req.method === "OPTIONS") {
      res.status(204).send("");
      return;
    }
    if (req.method !== "GET") {
      res.status(405).json({ error: "GET only" });
      return;
    }

    try {
      const address = String(req.query.address || "").trim();
      const radius = Math.min(100, Math.max(10, Number(req.query.radius) || 50));

      if (address.length < 3) {
        res.status(400).json({ error: "address query parameter required" });
        return;
      }

      const result = await searchHudHousingNearAddress(address, { radiusMiles: radius });
      res.set("Cache-Control", "public, max-age=300");
      res.json(result);
    } catch (err) {
      res.status(500).json({ error: err.message || "Housing search failed" });
    }
  },
);
