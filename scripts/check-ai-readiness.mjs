import fs from "node:fs";
import path from "node:path";

/**
 * SilentGaps Build-Time AI Readiness & Drift Guardrail (CI Script)
 * Fails CI/build immediately if a future Cursor, Bolt, or Lovable edit:
 *  1) strips prerendered HTML or breaks canonicals, OG cards, meta bounds, single-H1, or robots.txt, OR
 *  2) drifts out of sync with src/site-content.json (missing routes, stale H1s, stale pricing, or stale sitemap).
 */
const ROOT = process.cwd();
const CONTENT_PATH = path.join(ROOT, "src", "site-content.json");
const DIST_DIR = path.join(ROOT, "dist");
const ROBOTS_PATH = path.join(ROOT, "public", "robots.txt");
const SITEMAP_PATH = path.join(ROOT, "public", "sitemap.xml");
const REQUIRED_SEARCH_BOTS = [
  "OAI-SearchBot",
  "ChatGPT-User",
  "PerplexityBot",
  "Claude-SearchBot",
  "Claude-User",
  "Googlebot",
  "Bingbot",
];
const MIN_WORDS = 120;
const TITLE_MIN = 15;
const TITLE_MAX = 70;
const DESC_MIN = 50;
const DESC_MAX = 160;

const errors = [];

if (!fs.existsSync(CONTENT_PATH)) {
  console.error("[SilentGaps Guardrail] Missing src/site-content.json single source of truth.");
  process.exit(1);
}
const siteContent = JSON.parse(fs.readFileSync(CONTENT_PATH, "utf8"));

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

// 2. Check sitemap.xml covers every route in src/site-content.json
const sitemapXml = fs.existsSync(SITEMAP_PATH) ? fs.readFileSync(SITEMAP_PATH, "utf8") : "";
if (!sitemapXml) {
  errors.push("Missing public/sitemap.xml");
}

// 3. Inspect every route declared in src/site-content.json
for (const page of siteContent.routes) {
  const route = page.route;
  const expectedLoc = route === "/" ? `${siteContent.origin}/` : `${siteContent.origin}${route}`;
  if (sitemapXml && !sitemapXml.includes(`<loc>${expectedLoc}</loc>`)) {
    errors.push(`${route}: Missing <loc>${expectedLoc}</loc> in public/sitemap.xml`);
  }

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

  // Raw <title> hygiene & bounds (15-70 chars)
  const titleMatch = html.match(/<title>([\s\S]*?)<\/title>/i);
  const title = titleMatch ? titleMatch[1].replace(/&amp;/g, "&").trim() : "";
  if (!title || /^vite\s*\+\s*react/i.test(title)) {
    errors.push(`${route}: Missing or default Vite <title> ("${title}")`);
  } else if (title.length < TITLE_MIN || title.length > TITLE_MAX) {
    errors.push(`${route}: Raw <title> length ${title.length} outside ${TITLE_MIN}-${TITLE_MAX} chars ("${title}")`);
  }

  // Raw meta description hygiene & bounds (50-160 chars)
  const descMatch = html.match(/<meta\s+name=["']description["']\s+content=["']([^"']*)["']/i);
  const desc = descMatch ? descMatch[1].replace(/&amp;/g, "&").trim() : "";
  if (!desc) {
    errors.push(`${route}: Missing raw <meta name="description">`);
  } else if (desc.length < DESC_MIN || desc.length > DESC_MAX) {
    errors.push(`${route}: Raw meta description length ${desc.length} outside ${DESC_MIN}-${DESC_MAX} chars`);
  }

  // E-E-A-T author & freshness checks
  if (!/<meta\s+name=["']author["']\s+content=["'][^"']+["']/i.test(html)) {
    errors.push(`${route}: Missing <meta name="author"> tag`);
  }
  if (!/<time\s+datetime=["']\d{4}-\d{2}-\d{2}["']>/i.test(html)) {
    errors.push(`${route}: Missing semantic <time datetime="YYYY-MM-DD"> freshness tag`);
  }

  if (!/<link\s+rel=["']canonical["']\s+href=["']https?:\/\//i.test(html)) {
    errors.push(`${route}: Missing absolute <link rel="canonical">`);
  }

  if (!/<meta\s+property=["']og:image["'][^>]*\.(png|webp|jpg|jpeg)["']/i.test(html)) {
    errors.push(`${route}: Missing raster (.png/.webp/.jpg) og:image tag`);
  }

  // Single-H1 hygiene + drift check against src/site-content.json
  const h1Matches = [...html.matchAll(/<h1[^>]*>([\s\S]*?)<\/h1>/gi)];
  if (h1Matches.length !== 1) {
    errors.push(`${route}: Expected exactly 1 <h1> tag, found ${h1Matches.length}`);
  } else {
    const renderedH1 = h1Matches[0][1].replace(/&amp;/g, "&").trim();
    if (renderedH1 !== page.h1) {
      errors.push(`${route}: Content drift - prerendered <h1> ("${renderedH1}") != src/site-content.json ("${page.h1}")`);
    }
  }

  // Pricing drift check on pricing routes
  if (route === "/" || route === "/pricing") {
    for (const tier of siteContent.pricing) {
      if (!html.includes(tier.priceLabel)) {
        errors.push(`${route}: Pricing drift - missing "${tier.priceLabel}" from src/site-content.json`);
      }
    }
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

  // Validate JSON-LD syntax, Organization sameAs, and dateModified sync
  const ldMatches = [...html.matchAll(/<script\s+type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)];
  if (ldMatches.length === 0) {
    errors.push(`${route}: Missing application/ld+json structured data`);
  }
  for (const m of ldMatches) {
    try {
      const parsed = JSON.parse(m[1]);
      const serialized = JSON.stringify(parsed);
      if (!serialized.includes(siteContent.lastUpdated)) {
        errors.push(`${route}: JSON-LD dateModified drift (expected ${siteContent.lastUpdated})`);
      }
      if (!serialized.includes('"Organization"') || !serialized.includes('"sameAs"')) {
        errors.push(`${route}: JSON-LD missing Organization + sameAs entity graph`);
      }
    } catch (err) {
      errors.push(`${route}: Invalid JSON-LD syntax (${err.message})`);
    }
  }
}

if (errors.length > 0) {
  console.error("\n[SilentGaps AI Readiness & Drift Guardrail] FAILED:\n");
  for (const e of errors) console.error(`  - ${e}`);
  process.exit(1);
}

console.log(
  `[SilentGaps AI Readiness & Drift Guardrail] PASSED (${siteContent.routes.length} routes synced with src/site-content.json, single-H1 + meta bounds + robots.txt + sitemap verified).`,
);
