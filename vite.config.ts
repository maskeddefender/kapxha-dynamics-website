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
  // the three.js hero is a single lazy chunk, loaded only on the home page
  build: { target: "es2022", chunkSizeWarningLimit: 600 },
});
