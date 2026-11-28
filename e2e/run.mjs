// Starts `vite preview` on a free local port, runs every e2e script, then shuts down.
// Usage: npm run test:e2e   (builds first). Needs: npx playwright install chromium
import { spawn } from "node:child_process";

const PORT = 4173;
const base = `http://127.0.0.1:${PORT}`;
const server = spawn("npx", ["vite", "preview", "--host", "127.0.0.1", "--port", String(PORT), "--strictPort"], {
  stdio: "ignore",
});
const stop = () => server.kill("SIGTERM");
process.on("exit", stop);
process.on("SIGINT", () => process.exit(130));

for (let i = 0; i < 60; i++) {
  try {
    if ((await fetch(base)).ok) break;
  } catch {
    /* not up yet */
  }
  await new Promise((r) => setTimeout(r, 500));
  if (i === 59) {
    console.error("preview server did not start");
    process.exit(1);
  }
}

const only = process.argv[2]; // optional: routes | theme | layout
let failed = false;
for (const name of ["routes", "theme", "layout"]) {
  if (only && only !== name) continue;
  console.log(`\n=== ${name} ===`);
  const code = await new Promise((res) =>
    spawn("node", [`e2e/${name}.mjs`], { stdio: "inherit", env: { ...process.env, E2E_BASE_URL: base } }).on("exit", res),
  );
  if (code !== 0) failed = true;
}
process.exit(failed ? 1 : 0);
