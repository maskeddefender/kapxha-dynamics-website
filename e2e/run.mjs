// Serves the production build with `vite preview` (in this process, so nothing is left behind),
// runs every e2e script against it, then shuts down.
// Usage: npm run test:e2e   (builds first). Needs: npx playwright install chromium
import { spawn } from "node:child_process";
import { preview } from "vite";

// takes the next free port if 4173 is busy
const server = await preview({ preview: { host: "127.0.0.1", port: 4173 } });
const base = server.resolvedUrls.local[0].replace(/\/$/, "");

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
server.httpServer.close();
process.exit(failed ? 1 : 0);
