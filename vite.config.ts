import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";
import runtimeErrorOverlay from "@replit/vite-plugin-runtime-error-modal";

const envDir = path.resolve(import.meta.dirname);
const env = loadEnv(process.env.NODE_ENV === "production" ? "production" : "development", envDir, "");
const geminiKey = env.VITE_GEMINI_API_KEY || env.GEMINI_API_KEY || "";
const dataGovKey = env.VITE_DATA_GOV_API_KEY || env.DATA_GOV_API_KEY || "";
const civicKey = env.VITE_CIVIC_API_KEY || env.CIVIC_API_KEY || "";
const ticketmasterKey = env.VITE_TICKETMASTER_API_KEY || env.TICKETMASTER_API_KEY || "";
const calendarAppsScriptUrl = env.VITE_CALENDAR_APPS_SCRIPT_URL || "";
const calendarWebhookSecret = env.VITE_CALENDAR_WEBHOOK_SECRET || "";
const civicFetchProxy = env.VITE_CIVIC_FETCH_PROXY || "";

export default defineConfig({
  plugins: [
    react(),
    runtimeErrorOverlay(),
    ...(process.env.NODE_ENV !== "production" &&
    process.env.REPL_ID !== undefined
      ? [
          await import("@replit/vite-plugin-cartographer").then((m) =>
            m.cartographer(),
          ),
        ]
      : []),
  ],
  define: {
    "import.meta.env.VITE_GEMINI_API_KEY": JSON.stringify(geminiKey),
    "import.meta.env.VITE_DATA_GOV_API_KEY": JSON.stringify(dataGovKey),
    "import.meta.env.VITE_CIVIC_API_KEY": JSON.stringify(civicKey),
    "import.meta.env.VITE_TICKETMASTER_API_KEY": JSON.stringify(ticketmasterKey),
    "import.meta.env.VITE_CALENDAR_APPS_SCRIPT_URL": JSON.stringify(calendarAppsScriptUrl),
    "import.meta.env.VITE_CALENDAR_WEBHOOK_SECRET": JSON.stringify(calendarWebhookSecret),
    "import.meta.env.VITE_CIVIC_FETCH_PROXY": JSON.stringify(civicFetchProxy),
  },
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "client", "src"),
      "@shared": path.resolve(import.meta.dirname, "shared"),
      "@assets": path.resolve(import.meta.dirname, "attached_assets"),
    },
  },
  root: path.resolve(import.meta.dirname, "client"),
  build: {
    outDir: path.resolve(import.meta.dirname, "dist/public"),
    emptyOutDir: true,
  },
  optimizeDeps: {
    exclude: ["kokoro-js", "@huggingface/transformers"],
  },
  server: {
    proxy: {
      "/api": {
        target: `http://localhost:${process.env.PORT || "5001"}`,
        changeOrigin: true,
      },
    },
    fs: {
      strict: true,
      deny: ["**/.*"],
    },
  },
});
