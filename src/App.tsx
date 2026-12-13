import React from "react";
import siteContent from "./site-content.json";

/**
 * Renders directly from src/site-content.json, the exact same single source of truth
 * used by scripts/prerender.mjs and verified by scripts/check-ai-readiness.mjs.
 * Editing copy or pricing in src/site-content.json updates React UI, prerendered HTML,
 * and JSON-LD together with zero drift.
 */
export function App() {
  const pathname = typeof window !== "undefined" ? window.location.pathname : "/";
  const current = siteContent.routes.find((r) => r.route === pathname) ?? siteContent.routes[0];

  return (
    <main style={{ fontFamily: "system-ui, sans-serif", maxWidth: 860, margin: "0 auto", padding: "3rem 1.5rem" }}>
      <header>
        <h1>{current.h1}</h1>
        <h2>TL;DR</h2>
        <p>{current.lead}</p>
      </header>
      <section>
        <h2>Key Details</h2>
        <ul>
          {current.bullets.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </section>
      {(current.route === "/" || current.route === "/pricing") && (
        <section id="pricing">
          <h2>Transparent Flat-Rate Pricing</h2>
          <ul>
            {siteContent.pricing.map((tier) => (
              <li key={tier.name}>
                <strong>
                  {tier.name} ({tier.priceLabel}):
                </strong>{" "}
                {tier.summary}
              </li>
            ))}
          </ul>
        </section>
      )}
      <footer>
        <p>
          By {siteContent.author} &middot; Last updated:{" "}
          <time dateTime={siteContent.lastUpdated}>{siteContent.lastUpdatedDisplay}</time>
        </p>
        <p>
          &copy; 2026 {siteContent.legalName} &middot; <a href="/">Home</a> &middot; <a href="/about">About</a>{" "}
          &middot; <a href="/pricing">Pricing</a> &middot; <a href="/security">Security</a> &middot;{" "}
          <a href="/privacy">Privacy</a> &middot; <a href="/terms">Terms</a>
        </p>
      </footer>
    </main>
  );
}
