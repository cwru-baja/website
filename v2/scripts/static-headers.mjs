// Runs after `next build` (npm run build): gives each content-hashed script and
// stylesheet in out/_next/static its own year-long, immutable cache rule in
// out/_headers.
//
// Why not one `/_next/static/*` rule: Cloudflare applies _headers by path, to
// 404s too. While a deploy rolls out (about a minute), a page from the new
// version can ask for a new file and reach the old version, which answers with
// the 404 page. Under a splat rule that 404 was cached as immutable for a year,
// by the browser and at the edge, and the page never worked again for that
// visitor (seen 2026-12-04 on /donate). With a rule per existing file, a
// missing one gets Cloudflare's default, `max-age=0, must-revalidate`, and the
// next load fetches it again.
//
// Media (images, fonts) would not fit: Cloudflare allows 100 rules. They keep
// a one-day splat in public/_headers, so the same race costs a day at most.
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";

const OUT = "out";
const STATIC = path.join(OUT, "_next", "static");
const HEADERS = path.join(OUT, "_headers");
const MAX_RULES = 100;

/** Every file under `dir`, as a URL path from the site root. */
function urlPaths(dir) {
  return readdirSync(dir, { withFileTypes: true, recursive: true })
    .filter((entry) => entry.isFile())
    .map((entry) => "/" + path.relative(OUT, path.join(entry.parentPath, entry.name)).split(path.sep).join("/"));
}

const hashed = urlPaths(STATIC)
  .filter((url) => !url.startsWith("/_next/static/media/"))
  .sort();

const existing = readFileSync(HEADERS, "utf8");
const existingRules = existing.split("\n").filter((line) => line !== "" && !/^\s|^#/.test(line)).length;
const total = existingRules + hashed.length;
if (total > MAX_RULES) {
  console.error(
    `static-headers: ${total} _headers rules, over Cloudflare's ${MAX_RULES}. Cloudflare would drop the rest; ` +
      `merge rules in public/_headers or cache fewer files as immutable.`,
  );
  process.exit(1);
}

const block = hashed.map((url) => `${url}\n  Cache-Control: public, max-age=31536000, immutable`).join("\n");
writeFileSync(
  HEADERS,
  `${existing.trimEnd()}\n\n# Written by scripts/static-headers.mjs: one rule per hashed file.\n${block}\n`,
);
console.log(`static-headers: ${hashed.length} immutable rules, ${total} of ${MAX_RULES} in all.`);
