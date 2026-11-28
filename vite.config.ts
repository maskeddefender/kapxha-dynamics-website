import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import vercel from "./vercel.json";

// Apply the same security headers locally (vite preview) as vercel.json sets in production,
// so a CSP regression shows up before deploy.
const previewHeaders = Object.fromEntries(
  (vercel.headers.find((h) => h.source === "/(.*)")?.headers ?? []).map((h) => [h.key, h.value]),
);

export default defineConfig({
  plugins: [react(), tailwindcss()],
  preview: { headers: previewHeaders },
  build: { target: "es2022" },
});
