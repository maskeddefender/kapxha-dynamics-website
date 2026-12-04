import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import vercel from "./vercel.json" with { type: "json" };

// Apply the same security headers locally (vite preview) as vercel.json sets in production,
// so a CSP regression shows up before deploy.
const previewHeaders = Object.fromEntries(
  (vercel.headers.find((h) => h.source === "/(.*)")?.headers ?? []).map((h) => [h.key, h.value]),
);

export default defineConfig({
  plugins: [react(), tailwindcss()],
  preview: { headers: previewHeaders },
  build: {
    target: "es2022",
    // the three.js hero is its own lazy chunk, loaded only on the home page
    chunkSizeWarningLimit: 700,
    rolldownOptions: {
      output: {
        // libraries change far less often than the app, so they get their own long-cached chunks
        codeSplitting: {
          groups: [
            { name: "react", test: /node_modules[\\/](react|react-dom|react-router|scheduler)[\\/]/ },
            { name: "motion", test: /node_modules[\\/](motion|framer-motion|motion-dom|motion-utils)[\\/]/ },
          ],
        },
      },
    },
  },
});
