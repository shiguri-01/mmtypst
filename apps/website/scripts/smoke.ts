// Smoke check for the built site, run by `vp run test` (and so by `ready`).
//
// The site is built in development mode on purpose: Solid's dev build warns
// in the console when hydration goes wrong (e.g. "Hydration key miss" for
// nodes that never become interactive), while a production build stays
// silent. Loading the page and failing on console warnings/errors catches
// that class of breakage, and clicking through the Playground examples
// covers the rest.
import { spawnSync } from "node:child_process";
import { readFile } from "node:fs/promises";
import { createServer } from "node:http";
import { createRequire } from "node:module";
import { dirname, extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";

import { chromium } from "playwright";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const dist = join(root, "dist");

const require = createRequire(import.meta.url);
const astroBin = join(dirname(require.resolve("astro/package.json")), "bin", "astro.mjs");
const build = spawnSync(process.execPath, [astroBin, "build", "--mode", "development"], {
  cwd: root,
  env: { ...process.env, NODE_ENV: "development" },
  stdio: "inherit",
});
if (build.status !== 0) process.exit(build.status ?? 1);

const mimeTypes: Record<string, string> = {
  ".css": "text/css",
  ".html": "text/html",
  ".js": "text/javascript",
  ".json": "application/json",
  ".svg": "image/svg+xml",
  ".woff2": "font/woff2",
};

const server = createServer(async (req, res) => {
  const pathname = decodeURIComponent(new URL(req.url ?? "/", "http://localhost").pathname);
  const file = join(dist, normalize(pathname === "/" ? "index.html" : pathname));
  try {
    const body = await readFile(file);
    res.writeHead(200, { "content-type": mimeTypes[extname(file)] ?? "application/octet-stream" });
    res.end(body);
  } catch {
    res.writeHead(404);
    res.end();
  }
});
await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", () => resolve()));
const address = server.address();
if (!address || typeof address === "string") throw new Error("smoke server did not start");
const { port } = address;

const problems: string[] = [];
const browser = await chromium.launch();
try {
  const page = await browser.newPage();
  page.on("console", (message) => {
    if (message.type() === "warning" || message.type() === "error") {
      problems.push(`console.${message.type()}: ${message.text()}`);
    }
  });
  page.on("pageerror", (error) => problems.push(`pageerror: ${error.message}`));

  await page.goto(`http://127.0.0.1:${port}/`);
  // Wait until the Playground island has hydrated.
  await page.waitForFunction(() => !document.querySelector("astro-island")?.hasAttribute("ssr"));

  const textarea = page.getByLabel("Typst expression");
  const preview = page.locator("math");

  await page.getByRole("button", { name: "Integral" }).click();
  if ((await textarea.inputValue()) !== "integral_0^infinity e^(-x) dif x = 1") {
    problems.push("Integral example did not fill the textarea");
  }
  if (!(await preview.textContent())?.includes("∫")) {
    problems.push("Integral example did not update the preview");
  }

  await page.getByRole("button", { name: "Matrix" }).click();
  if ((await textarea.inputValue()) !== "A = mat(1, 2; 3, 4)") {
    problems.push("Matrix example did not fill the textarea");
  }
  if (!(await preview.textContent())?.includes("A")) {
    problems.push("Matrix example did not update the preview");
  }

  await textarea.fill("a^2 + b^2 = c^2");
  if (!(await preview.textContent())?.includes("a")) {
    problems.push("Typing did not update the preview");
  }
} finally {
  await browser.close();
  server.close();
}

if (problems.length > 0) {
  console.error("Smoke check failed:");
  for (const problem of problems) console.error(`- ${problem}`);
  process.exit(1);
}
console.log("Smoke check passed.");
