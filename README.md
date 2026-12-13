# SilentGaps Sample Fix PR: Vite + React SaaS

> **Public verifiable sample repository by [SilentGaps](https://silentgaps.online/)** demonstrating an exact 24-48 hour Technical AEO & Buyer-Trust remediation PR for a React / Vite / Bolt / Lovable SaaS site.

## How to inspect this demo
1. **Commit 1 (`main` initial state):** Typical Vite/Bolt SPA that looks fine in Chrome, but serves AI crawlers (`OAI-SearchBot`, `PerplexityBot`, `Claude-SearchBot`) an empty `<div id="root"></div>`, leftover `<title>Vite + React + TS</title>`, placeholder `google-site-verification`, stale copyright year, missing `og:image`, and a leftover `Disallow: /` in `robots.txt`.
2. **Pull Request #1 (`fix/silentgaps-aeo-hygiene`):** Initial file-by-file remediation diff on a clean feature branch with zero hosting passwords, zero proxy lock-in, static prerendering, JSON-LD, a Node.js CI guardrail (`scripts/check-ai-readiness.mjs`), and copy-paste DNS/WAF kit.
3. **Pull Request #2 (`fix/zero-drift-aeo-geo-rubric`):** Updated to match SilentGaps' latest 5-category AEO/GEO rubric: single-source-of-truth `src/site-content.json` shared by React + prerenderer + CI drift checks, linked `/about` entity page, strict single-H1 and raw title/meta length bounds (15-70 / 50-160 chars), `<meta name="author">` + `<h2>TL;DR</h2>` + `<time>` freshness tags, `120+` raw-HTML word floor, and the updated `Google-Extended` Gemini grounding policy.

---

- **Free 30-second live forensic scanner:** https://silentgaps.online/
- **Live Proof & PR Anatomy:** https://silentgaps.online/proof
- **Live Sample Daily Monitoring Report:** https://silentgaps.online/w/silentgaps-live
- **30-Point Technical AEO Checklist:** https://silentgaps.online/checklist
