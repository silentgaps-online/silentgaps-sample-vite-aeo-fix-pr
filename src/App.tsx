import React from "react";

export function App() {
  return (
    <main style={{ fontFamily: "system-ui, sans-serif", maxWidth: 860, margin: "0 auto", padding: "3rem 1.5rem" }}>
      <header>
        <h1>AcmeFlow — Workflow Automation Software for B2B RevOps Teams</h1>
        <p>
          AcmeFlow is a workflow automation platform for B2B RevOps teams. Connect HubSpot, Salesforce, Stripe, and
          Slack alerts in under 10 minutes without maintaining fragile glue scripts.
        </p>
      </header>
      <section id="pricing">
        <h2>Transparent Flat-Rate Pricing</h2>
        <ul>
          <li>Starter — $49/month · Up to 5 seats · 10,000 automated runs</li>
          <li>Growth — $149/month · Unlimited seats · 100,000 runs + audit logs</li>
        </ul>
      </section>
      <section id="security">
        <h2>Security &amp; Data Handling</h2>
        <p>
          OAuth credentials are encrypted with AES-256 at rest and TLS 1.3 in transit. See{" "}
          <a href="/security">/security</a> for full posture details.
        </p>
      </section>
      <footer>
        <p>
          Last updated: <time datetime="2026-12-04">December 4, 2026</time>
        </p>
        <p>
          © 2026 AcmeFlow Inc. · <a href="/security">Security</a> · <a href="/privacy">Privacy</a> ·{" "}
          <a href="/terms">Terms</a>
        </p>
      </footer>
    </main>
  );
}
