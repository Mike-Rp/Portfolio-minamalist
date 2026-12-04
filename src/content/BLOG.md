# Blog content

Edit `src/content/posts.json` to add or update articles. Slugs generate `/blog/:slug` automatically.

- `coming-soon`: visible teaser and detail page; noindex; excluded from the sitemap.
- `draft`: hidden from the listing, routes, and sitemap. Keep private drafts outside this client-side data file.
- `published`: displays sections and calculated reading time; included automatically in the sitemap with BlogPosting structured data on the next build.
- `date`: optional verified publication date in YYYY-MM-DD format. Omit until known.
- `cover.kind`: `path` or `code` for the reusable SVG cover. To use a photograph, set `cover.image` to its public asset path and provide `cover.alt`.
- `sections`: objects supporting `heading`, `paragraphs` (array), `quote`, `timeline` (array of title/description/optional date), and `images` (array of src/alt/optional caption).

Article images use the existing global ImageLightbox. Do not use new-tab raw image links. The existing shared navigation preserves the originating page and scroll position.
