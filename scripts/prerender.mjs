import fs from "node:fs";
import path from "node:path";

/**
 * Zero-Drift Build-Time Static Route Prerenderer.
 * Reads directly from src/site-content.json (the same single source of truth imported by src/App.tsx)
 * so future Cursor, Bolt, or Lovable edits never cause prerendered HTML or JSON-LD to drift
 * from the live React UI.
 */
const ROOT = process.cwd();
const CONTENT_PATH = path.join(ROOT, "src", "site-content.json");
const DIST_DIR = path.join(ROOT, "dist");
const SOURCE_HTML_PATH = path.join(ROOT, "index.html");

const siteContent = JSON.parse(fs.readFileSync(CONTENT_PATH, "utf8"));
const template = fs.readFileSync(SOURCE_HTML_PATH, "utf8");
fs.mkdirSync(DIST_DIR, { recursive: true });

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function buildJsonLd(site) {
  const graph = [
    {
      "@type": "Organization",
      "@id": `${site.origin}/#organization`,
      name: site.brandName,
      url: site.origin,
      sameAs: site.sameAs,
    },
    {
      "@type": "SoftwareApplication",
      name: site.brandName,
      applicationCategory: "BusinessApplication",
      operatingSystem: "Web",
      dateModified: site.lastUpdated,
      offers: site.pricing.map((tier) => ({
        "@type": "Offer",
        name: tier.name,
        price: String(tier.price),
        priceCurrency: "USD",
      })),
    },
  ];

  if (Array.isArray(site.faqs) && site.faqs.length > 0) {
    graph.push({
      "@type": "FAQPage",
      mainEntity: site.faqs.map((faq) => ({
        "@type": "Question",
        name: faq.question,
        acceptedAnswer: {
          "@type": "Answer",
          text: faq.answer,
        },
      })),
    });
  }

  return JSON.stringify(
    {
      "@context": "https://schema.org",
      "@graph": graph,
    },
    null,
    2,
  );
}

const syncedJsonLd = buildJsonLd(siteContent);

for (const page of siteContent.routes) {
  const canonical = page.route === "/" ? `${siteContent.origin}/` : `${siteContent.origin}${page.route}`;
  const bulletsHtml = page.bullets.map((b) => `<li>${escapeHtml(b)}</li>`).join("\n          ");
  const pricingSection =
    page.route === "/" || page.route === "/pricing"
      ? `\n        <section id="pricing">
          <h2>Transparent Flat-Rate Pricing</h2>
          <ul>
            ${siteContent.pricing
              .map(
                (t) =>
                  `<li><strong>${escapeHtml(t.name)} (${escapeHtml(t.priceLabel)}):</strong> ${escapeHtml(t.summary)}</li>`,
              )
              .join("\n            ")}
          </ul>
        </section>`
      : "";

  const html = template
    .replace(/<title>[\s\S]*?<\/title>/i, `<title>${escapeHtml(page.title)}</title>`)
    .replace(
      /<meta\s+name="description"[\s\S]*?\/>/i,
      `<meta name="description" content="${escapeHtml(page.description)}" />`,
    )
    .replace(
      /<meta\s+name="author"[\s\S]*?\/>/i,
      `<meta name="author" content="${escapeHtml(siteContent.author)}" />`,
    )
    .replace(/<link\s+rel="canonical"[^>]*>/i, `<link rel="canonical" href="${escapeHtml(canonical)}" />`)
    .replace(/<meta\s+property="og:title"[^>]*>/i, `<meta property="og:title" content="${escapeHtml(page.title)}" />`)
    .replace(
      /<meta\s+property="og:description"[\s\S]*?\/>/i,
      `<meta property="og:description" content="${escapeHtml(page.description)}" />`,
    )
    .replace(/<meta\s+property="og:url"[^>]*>/i, `<meta property="og:url" content="${escapeHtml(canonical)}" />`)
    .replace(
      /<script\s+type="application\/ld\+json">[\s\S]*?<\/script>/i,
      `<script type="application/ld+json">\n${syncedJsonLd}\n    </script>`,
    )
    .replace(
      /<main>[\s\S]*?<\/main>/i,
      `<main>
        <header>
          <h1>${escapeHtml(page.h1)}</h1>
          <h2>TL;DR</h2>
          <p>${escapeHtml(page.lead)}</p>
        </header>
        <section>
          <h2>Key Details</h2>
          <ul>
          ${bulletsHtml}
          </ul>
        </section>${pricingSection}
        <footer>
          <p>By ${escapeHtml(siteContent.author)} &middot; Last updated: <time datetime="${escapeHtml(siteContent.lastUpdated)}">${escapeHtml(siteContent.lastUpdatedDisplay)}</time></p>
          <p>&copy; 2026 ${escapeHtml(siteContent.legalName)} &middot; <a href="/">Home</a> &middot; <a href="/about">About</a> &middot; <a href="/pricing">Pricing</a> &middot; <a href="/security">Security</a> &middot; <a href="/privacy">Privacy</a> &middot; <a href="/terms">Terms</a></p>
        </footer>
      </main>`,
    );

  if (page.route === "/") {
    fs.writeFileSync(path.join(DIST_DIR, "index.html"), html, "utf8");
  } else {
    const outDir = path.join(DIST_DIR, page.route.replace(/^\//, ""));
    fs.mkdirSync(outDir, { recursive: true });
    fs.writeFileSync(path.join(outDir, "index.html"), html, "utf8");
  }
}

console.log(
  `[SilentGaps Prerender] Emitted ${siteContent.routes.length} zero-drift static routes from src/site-content.json.`,
);
