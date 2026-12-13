# Copy-Paste DNS & Cloudflare WAF Kit (Zero Credentials Shared)

SilentGaps **never** asks for your Cloudflare, Vercel, Netlify, or domain registrar passwords.
Apply these exact records yourself in ~3 minutes after merging your fix PR:

## 1. Cloudflare AI Crawl Control (Unblock Search Bots, Decide Training Bots on Purpose)
1. Open Cloudflare Dashboard -> your zone -> **Security -> Bots / AI Crawl Control**.
2. Confirm **Allow** for AI search & live retrieval bots:
   - `OAI-SearchBot`
   - `ChatGPT-User`
   - `PerplexityBot`
   - `Perplexity-User`
   - `Claude-SearchBot`
   - `Claude-User`
3. Handle model-training scrapers intentionally so your WAF matches `public/robots.txt`:
   - You can keep **Block** on `GPTBot` and `ClaudeBot` without affecting ChatGPT Search or Claude Search.
   - **Important `Google-Extended` nuance:** Blocking `Google-Extended` opts out of **both** Gemini model training and Gemini Apps live grounding (standard Google Search is unaffected). Leave `Google-Extended` allowed if you want Gemini Apps to cite your live pages.

## 2. Email Authentication DNS Records (Stops Founder Replies Landing in Buyer Spam)
Add these TXT records at your DNS provider (example for Google Workspace):

| Type | Host | Value |
|---|---|---|
| `TXT` | `@` | `v=spf1 include:_spf.google.com ~all` |
| `TXT` | `_dmarc` | `v=DMARC1; p=quarantine; rua=mailto:dmarc@acmeflow.example; pct=100` |

## 3. Search Engine Submission (Bing + IndexNow + Google)
- Verify your domain in **Bing Webmaster Tools** (ChatGPT Search relies heavily on Bing) and submit `https://acmeflow.example/sitemap.xml`.
- Wire **IndexNow** instant pings on deploys so new pricing, docs, and comparison pages enter Bing's index quickly.
- Submit `https://acmeflow.example/sitemap.xml` in **Google Search Console**.
