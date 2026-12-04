# Portfolio SEO and Google Search setup

Canonical production origin: **https://www.respiciomikhail.site**. Verified from this portfolio's Vercel project domains; the apex redirects to www. No remote configuration was changed.

## What the build produces

Run `npm run build`. The shared registry in `src/seo/pages.mjs` supplies unique titles, descriptions, canonical URLs, Open Graph/Twitter cards, and JSON-LD for all 20 existing public routes, including `/links`. Selected projects automatically enter the sitemap. Nonexistent Blog pages are excluded.

Each route has its own HTML document in `dist`, including metadata readable without JavaScript, plus a semantic no-JavaScript fallback made from real content. The interactive React UI remains client-rendered; this is **not full visual prerendering**. This avoids replacing the browser-dependent animation architecture. Use Search Console's rendered-page inspection after deployment to confirm Google's rendered content. Full browser prerendering can be added later if rendered-page diagnostics show a need.

`vercel.json` maps existing routes to their generated HTML documents. Unknown routes map to missing files and receive the platform's 404, with `dist/404.html` as the noindex error page. There is deliberately no catch-all rewrite returning the homepage with HTTP 200. After deployment, verify an invalid path returns **404**, not just a not-found heading with status 200.

The build creates `sitemap.xml` and `robots.txt`. Vercel preview builds emit noindex metadata and disallow crawling; runtime metadata also prevents indexing hosts other than the configured canonical host. Canonicals remove query strings and fragments. The production origin is editable in `src/seo/site.json`.

The favicon uses the user-confirmed 512 × 512 square portrait supplied as the official website icon. Multi-size ICO and PNG icons, mobile touch icons, and a browser manifest are generated from that original; the separate Person profile photograph remains unchanged. The sharing preview uses that same portrait and portfolio identity. Project sharing images reuse real covers/posters. Replace these assets if a dedicated personal logo is supplied.

Person, ProfilePage, WebSite, BreadcrumbList, CreativeWork, and SoftwareApplication entities use verified portfolio content. No ratings, prices, employers, individual group-project authorship, or awards were invented. GWA Calculator retains limtechlabs as its original creator. Person.sameAs includes the owner-provided GitHub, LinkedIn and Facebook profiles. Official profile URLs and the public contact address are centralized in `src/seo/site.json`; `src/content/socialLinks.ts` derives the categorized Links page, footer order and dynamic sidebar count. Empty Community links remain available but are not rendered. The footer's existing text-only presentation is unchanged. The `/links` production rewrite serves its generated HTML document directly.

## Google Search Console: manual steps after deployment

1. Open https://search.google.com/search-console and add a **Domain property** for `respiciomikhail.site`, or a **URL-prefix property** for `https://www.respiciomikhail.site/`.
2. For Domain verification, copy Google's exact DNS TXT record into the authoritative DNS provider and verify. For URL-prefix verification, either put Google's downloaded HTML file unchanged in `public/`, or set the optional **GOOGLE_SITE_VERIFICATION** build environment variable to Google's actual token and rebuild/deploy. No token has been invented or configured here.
3. Open **Sitemaps** and submit `https://www.respiciomikhail.site/sitemap.xml`.
4. Use **URL Inspection** for the homepage, About, Projects, and individual case studies. Run **Test live URL**, inspect the rendered page, canonical URL, indexing permission, and response status. Request indexing for key pages after they pass.
5. Review **Page indexing** for exclusions, duplicate canonicals, crawl failures, and soft 404s. Verify `/definitely-not-a-page` returns 404. Test the apex-to-www redirect and direct project URLs.
6. Monitor **Performance → Search results** for full-name queries, impressions, clicks, CTR, and landing pages. Check **Core Web Vitals** when sufficient real-user data exists.
7. Validate representative pages at https://search.google.com/test/rich-results and https://validator.schema.org/. SoftwareApplication markup without offers/reviews may not qualify for an application rich result; do not fabricate those fields to remove eligibility warnings.
8. Run https://pagespeed.web.dev/ against the deployed site on mobile and desktop. Bundle splitting and font preload are implemented; no claim about measured field Core Web Vitals is made without production measurements.

Google decides indexing, sitelinks, ranking, and AI Overview inclusion. Structured data and technical SEO improve clarity and eligibility but do not guarantee these outcomes. Google documents sitelinks at https://developers.google.com/search/docs/appearance/sitelinks and AI-search guidance at https://developers.google.com/search/docs/fundamentals/ai-optimization-guide.

## Maintenance

- Add non-project public routes to the shared page registry; select new projects through the existing shared project data. Run the build and verify generated HTML and sitemap entries.
- Keep social URLs, images, attribution, and structured data truthful. Do not index private routes, preview hosts, missing pages, or unfinished navigation destinations.
- Preserve the global lightbox, contextual history, theme state, responsive layouts, and scroll restoration. Test both themes on mobile and desktop.

Build requirement: Node.js 24 or newer (local Node 24 and this Vercel project's Node 26 configuration support the existing typed content modules used by the static fallback generator).
