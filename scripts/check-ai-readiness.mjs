import fs from "node:fs";
import path from "node:path";

/**
 * SilentGaps Build-Time AI Readiness Guardrail (CI Script)
 * Fails CI/build immediately if a future Cursor, Bolt, or Lovable edit
 * strips prerendered HTML, breaks canonicals/OG cards, or blocks AI search bots.
 */
const ROOT = process.cwd();
const DIST_DIR = path.join(ROOT, "dist");
const ROBOTS_PATH = path.join(ROOT, "public", "robots.txt");
const REQUIRED_ROUTES = ["/", "/pricing", "/security", "/privacy", "/terms"];
const REQUIRED_SEARCH_BOTS = ["OAI-SearchBot", "PerplexityBot", "Claude-SearchBot"];
const MIN_WORDS = 55;

const errors = [];

// 1. Check robots.txt allows key AI search bots
if (!fs.existsSync(ROBOTS_PATH)) {
  errors.push("Missing public/robots.txt");
} else {
  const robots = fs.readFileSync(ROBOTS_PATH, "utf8");
  for (const bot of REQUIRED_SEARCH_BOTS) {
    if (!robots.includes(`User-agent: ${bot}`)) {
      errors.push(`robots.txt missing explicit User-agent rule for ${bot}`);
    }
  }
  if (!/^Sitemap:\s*https?:\/\//im.test(robots)) {
    errors.push("robots.txt missing Sitemap directive");
  }
}

// 2. Inspect every prerendered HTML file in dist/
for (const route of REQUIRED_ROUTES) {
  const filePath =
    route === "/"
      ? path.join(DIST_DIR, "index.html")
      : path.join(DIST_DIR, route.replace(/^\//, ""), "index.html");

  if (!fs.existsSync(filePath)) {
    errors.push(`Missing prerendered HTML file for ${route} (${filePath})`);
    continue;
  }

  const html = fs.readFileSync(filePath, "utf8");

  if (/<div\s+id=["']root["']\s*>\s*<\/div>/i.test(html)) {
    errors.push(`${route}: Empty <div id="root"></div> shell detected`);
  }

  const titleMatch = html.match(/<title>([\s\S]*?)<\/title>/i);
  const title = titleMatch ? titleMatch[1].trim() : "";
  if (!title || /^vite\s*\+\s*react/i.test(title)) {
    errors.push(`${route}: Missing or default Vite <title> ("${title}")`);
  }

  if (!/<link\s+rel=["']canonical["']\s+href=["']https?:\/\//i.test(html)) {
    errors.push(`${route}: Missing absolute <link rel="canonical">`);
  }

  if (!/<meta\s+property=["']og:image["'][^>]*\.(png|webp|jpg|jpeg)["']/i.test(html)) {
    errors.push(`${route}: Missing raster (.png/.webp/.jpg) og:image tag`);
  }

  // Strip scripts/styles/tags and count visible raw-HTML words
  const visible = html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  const wordCount = visible ? visible.split(" ").length : 0;
  if (wordCount < MIN_WORDS) {
    errors.push(`${route}: Raw HTML word count too low (${wordCount} < ${MIN_WORDS})`);
  }

  // Validate JSON-LD syntax
  const ldMatches = html.matchAll(/<script\s+type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi);
  for (const m of ldMatches) {
    try {
      JSON.parse(m[1]);
    } catch (err) {
      errors.push(`${route}: Invalid JSON-LD syntax (${err.message})`);
    }
  }
}

if (errors.length > 0) {
  console.error("\n[SilentGaps AI Readiness Guardrail] FAILED:\n");
  for (const e of errors) console.error(`  - ${e}`);
  process.exit(1);
}

console.log(
  `[SilentGaps AI Readiness Guardrail] PASSED (${REQUIRED_ROUTES.length} routes verified, robots.txt search bots verified).`,
);
