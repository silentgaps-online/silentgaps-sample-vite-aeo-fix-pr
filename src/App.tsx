import React from "react";

export function App() {
  return (
    <main style={{ fontFamily: "system-ui, sans-serif", maxWidth: 860, margin: "0 auto", padding: "3rem 1.5rem" }}>
      <header>
        <h1>AcmeFlow — Workflow Automation for B2B RevOps Teams</h1>
        <p>
          Connect CRM, billing, and Slack alerts in 10 minutes without writing glue scripts.
          Transparent flat-rate pricing: Starter $49/mo (up to 5 seats), Growth $149/mo (unlimited seats).
        </p>
      </header>
      <section id="pricing">
        <h2>Pricing</h2>
        <ul>
          <li>Starter — $49/month · Up to 5 seats · 10,000 automated runs</li>
          <li>Growth — $149/month · Unlimited seats · 100,000 runs + SOC 2 audit logs</li>
        </ul>
      </section>
      <footer>
        <p>© 2024 AcmeFlow Inc. · Privacy · Terms</p>
      </footer>
    </main>
  );
}
