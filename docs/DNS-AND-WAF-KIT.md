# Copy-Paste DNS & Cloudflare WAF Kit (Zero Credentials Shared)

SilentGaps **never** asks for your Cloudflare, Vercel, Netlify, or domain registrar passwords.
Apply these exact records yourself in ~3 minutes after merging PR #1:

## 1. Cloudflare AI Crawl Control (Unblock Search Bots, Keep Training Bots Blocked)
1. Open Cloudflare Dashboard → your zone → **Security → Bots / AI Crawl Control**.
2. Confirm **Allow** for AI search & retrieval bots:
   - `OAI-SearchBot`
   - `ChatGPT-User`
   - `PerplexityBot`
   - `Perplexity-User`
   - `Claude-SearchBot`
   - `Claude-User`
3. Optionally keep **Block** on pure model-training scrapers (`GPTBot`, `ClaudeBot`, `Google-Extended`) so your WAF policy matches `public/robots.txt`.

## 2. Email Authentication DNS Records (Stops Founder Replies Landing in Buyer Spam)
Add these TXT records at your DNS provider (example for Google Workspace):

| Type | Host | Value |
|---|---|---|
| `TXT` | `@` | `v=spf1 include:_spf.google.com ~all` |
| `TXT` | `_dmarc` | `v=DMARC1; p=quarantine; rua=mailto:dmarc@acmeflow.example; pct=100` |

## 3. Search Engine Submission (Bing + Google)
- Verify your domain in **Bing Webmaster Tools** (ChatGPT Search relies heavily on Bing) and submit `https://acmeflow.example/sitemap.xml`.
- Submit `https://acmeflow.example/sitemap.xml` in **Google Search Console**.
