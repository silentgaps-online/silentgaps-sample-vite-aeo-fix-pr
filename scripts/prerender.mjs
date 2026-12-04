import fs from "node:fs";
import path from "node:path";

/**
 * Lightweight build-time static route prerenderer.
 * Emits full, crawler-readable HTML for key buyer & AI routes into dist/
 * so ChatGPT (OAI-SearchBot), PerplexityBot, and Claude-SearchBot never see
 * an empty <div id="root"></div> shell.
 */
const ORIGIN = "https://acmeflow.example";
const DIST_DIR = path.resolve(process.cwd(), "dist");
const SOURCE_HTML_PATH = fs.existsSync(path.join(DIST_DIR, "index.html"))
  ? path.join(DIST_DIR, "index.html")
  : path.resolve(process.cwd(), "index.html");

const ROUTES = [
  {
    route: "/pricing",
    title: "Pricing — AcmeFlow (Workflow Automation for B2B RevOps Teams)",
    description:
      "Flat-rate B2B workflow automation pricing: Starter $49/mo (5 seats, 10k runs) and Growth $149/mo (unlimited seats, 100k runs, audit logs).",
    h1: "Transparent Flat-Rate Pricing",
    body: `<p>AcmeFlow uses predictable flat-rate tiers with zero per-workflow surcharges. Both tiers include HubSpot, Salesforce, Stripe, and Slack connectors.</p>
    <ul>
      <li><strong>Starter — $49/month:</strong> Up to 5 seats, 10,000 automated runs per month, email support.</li>
      <li><strong>Growth — $149/month:</strong> Unlimited seats, 100,000 automated runs per month, role-based access, and audit logs.</li>
    </ul>
    <p>Questions about enterprise volume or security questionnaires? Review our <a href="/security">Security posture</a> or read our <a href="/terms">Terms of Service</a>.</p>`,
  },
  {
    route: "/security",
    title: "Security & Data Handling — AcmeFlow",
    description:
      "How AcmeFlow protects RevOps workflow data: AES-256 encryption at rest, TLS 1.3 in transit, scoped OAuth tokens, and 30-day audit retention.",
    h1: "Security & Data Handling",
    body: `<p>AcmeFlow is engineered with least-privilege access so RevOps teams can automate CRM and billing workflows without exposing raw database credentials.</p>
    <ul>
      <li><strong>Encryption:</strong> TLS 1.3 in transit; AES-256-GCM at rest for OAuth tokens and run metadata.</li>
      <li><strong>Least-Privilege Connectors:</strong> Scoped OAuth grants revocable in one click from HubSpot, Salesforce, Stripe, or Slack.</li>
      <li><strong>Retention:</strong> Execution payloads expire automatically after 30 days unless exported by workspace admins.</li>
    </ul>`,
  },
  {
    route: "/privacy",
    title: "Privacy Policy — AcmeFlow",
    description: "How AcmeFlow collects, processes, and deletes workspace account and automation run data.",
    h1: "Privacy Policy",
    body: `<p>AcmeFlow Inc. processes account emails and automation metadata strictly to execute customer-configured workflows. We never sell workspace data or use customer payloads to train third-party AI models.</p>
    <p>Workspace admins can request immediate deletion of all workspace logs and OAuth tokens by emailing security@acmeflow.example.</p>`,
  },
  {
    route: "/terms",
    title: "Terms of Service — AcmeFlow",
    description: "Subscription terms, billing cadence, and service boundaries for AcmeFlow Inc.",
    h1: "Terms of Service",
    body: `<p>AcmeFlow subscriptions renew monthly unless cancelled prior to the next billing date. Customers retain 100% ownership of all workflow configurations, logs, and CRM data.</p>
    <p>All pricing matches our public <a href="/pricing">Pricing page</a> ($49/month Starter, $149/month Growth) with zero hidden platform fees.</p>`,
  },
];

const template = fs.readFileSync(SOURCE_HTML_PATH, "utf8");
fs.mkdirSync(DIST_DIR, { recursive: true });
fs.writeFileSync(path.join(DIST_DIR, "index.html"), template, "utf8");

for (const page of ROUTES) {
  const canonical = `${ORIGIN}${page.route}`;
  let html = template
    .replace(/<title>[\s\S]*?<\/title>/i, `<title>${page.title}</title>`)
    .replace(
      /<meta\s+name="description"[\s\S]*?\/>/i,
      `<meta name="description" content="${page.description}" />`,
    )
    .replace(
      /<link\s+rel="canonical"[^>]*>/i,
      `<link rel="canonical" href="${canonical}" />`,
    )
    .replace(
      /<meta\s+property="og:title"[^>]*>/i,
      `<meta property="og:title" content="${page.title}" />`,
    )
    .replace(
      /<meta\s+property="og:url"[^>]*>/i,
      `<meta property="og:url" content="${canonical}" />`,
    )
    .replace(
      /<main>[\s\S]*?<\/main>/i,
      `<main>
        <header><h1>${page.h1}</h1></header>
        <section>${page.body}</section>
        <footer>
          <p>Last updated: <time datetime="2026-12-04">December 4, 2026</time></p>
          <p>&copy; 2026 AcmeFlow Inc. &middot; <a href="/">Home</a> &middot; <a href="/pricing">Pricing</a> &middot; <a href="/security">Security</a> &middot; <a href="/privacy">Privacy</a> &middot; <a href="/terms">Terms</a></p>
        </footer>
      </main>`,
    );

  const outDir = path.join(DIST_DIR, page.route.replace(/^\//, ""));
  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(path.join(outDir, "index.html"), html, "utf8");
}

console.log(`Prerendered ${ROUTES.length + 1} static HTML routes into ${DIST_DIR}`);
