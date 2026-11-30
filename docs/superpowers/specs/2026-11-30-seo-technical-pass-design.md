# SEO technical pass — design

Date: 2026-11-30
Status: implemented

## Intent

The site is a single static page at `https://animeopranker.netlify.app/` that
ranks anime openings and endings through head-to-head duels. It had a title and
description but no canonical, no social cards, no icon, no crawl files, and no
structured data. Search engines and link unfurlers had little to work with.

The goal is discoverability for the phrase space around "rank anime openings
and endings" and a correct, branded preview whenever the page is shared.

## Goals

- One canonical origin, used consistently by every absolute URL.
- Crawlable metadata: title, description, canonical, robots, sitemap.
- Correct Open Graph and Twitter card, with a real 1200×630 image.
- Machine-readable product data: free `WebApplication` plus `WebSite`.
- A regression test so the origin and files cannot drift apart silently.

## Non-goals

- Crawlable content pages, guides, or shareable ranking URLs. Every screen lives
  at one URL; only the start screen is realistically indexable. Content pages
  are a separate project.
- Changing visible copy, layout, or app behavior.
- Analytics, Search Console verification, or backlink work (operator tasks).

## Constraints

- Zero dependencies, no build step: the site must stay deployable as static
  files from the repository root.
- Netlify is the production host. Vercel, Cloudflare, and the local Node server
  must keep working.
- The existing CSP (`script-src` with a hash for the inline theme script) must
  keep passing. JSON-LD is a data block, not executable script, so CSP does not
  apply to it.
- Existing UI tests read `index.html`; the head additions must not disturb them.

## Approaches considered

1. **Technical pass on the single page** (chosen). Complete the head, add
   `robots.txt`, `sitemap.xml`, icon, social image, and JSON-LD; verify with
   Lighthouse and tests.
2. **Add crawlable content pages** (guides, per-list rankings). Highest ceiling
   for organic traffic, but it is a new product surface with routing, content,
   and maintenance. Out of scope for this request.
3. **Prerender or switch to a framework** for per-screen URLs. Solves a problem
   the app does not have yet (no content to index per screen) and violates the
   zero-build constraint.

## Decisions

- Canonical origin is `https://animeopranker.netlify.app/`, with the trailing
  slash. `og:url`, image URLs, JSON-LD, robots, and the sitemap all use it.
- The title leads with the product name and adds the task keywords:
  "Anime OP/ED Ranker — Rank Openings & Endings in Duels" (57 characters).
- The description is a 145-character snippet naming the outcome and the
  privacy promise.
- Social image is rendered from `tools/og-card.html` at 1200×630, not generated
  by an image model, so typography and brand colors stay exact. The source page
  is `noindex, nofollow` and unlinked.
- JSON-LD is one `@graph` with `WebSite` and `WebApplication`. The app is marked
  free (`offers.price = "0"`, `isAccessibleForFree = true`) with a feature list.
- `test/seo.test.js` parses the head, the JSON-LD, the crawl files, and the PNG
  header, and asserts every absolute URL uses the canonical origin.

## Left to the operator

- Submit `https://animeopranker.netlify.app/sitemap.xml` in Google Search
  Console and Bing Webmaster Tools after deploy.
- Re-scrape the social card in the Facebook sharing debugger if the image is
  cached from before this change.
- If the domain changes, update the origin everywhere and let
  `test/seo.test.js` confirm the set is consistent.
