# Content migration review

Source: https://github.com/Mike-Rp/MY-PORTFOLIO, commit 27d8357387797c05d31c97e7057bbcfe0427f566.
Only content and original image assets were migrated; no old implementation was reused.

## Integrated
- Ten software records; the first six are featured in the requested order. Four additional projects are not featured.
- Three creative records, 42 original-quality local PNG assets, and one unpublished reserved creative slot.
- Each project has independently editable overview, historical about text, role, tools, gallery and destination fields in src/content/projects.json. No new detail-page routes were fabricated.
- GWA attribution to limtechlabs is in both data and visible card text. OCAA is identified as group work.
- Nine certificate records with source-provided issuers. Dates from resume.html exist for the first three only.
- Five experience descriptions from resume.html, shown on About and Experience only. Indonesian client has no verified responsibility description.
- All requested stack skills were found in viewallskills.html. Existing stack, homepage biography, resume, and homepage project preview are preserved.

## Review needed / limitations
- Computer Society: current portfolio and old index.html say 2025; historical resume says 2024–Present. Public year remains 2025. Full source date evidence is in src/content/sourceEvidence.json.
- Historical resume date ranges are retained as evidence, not silently substituted for public years. Education remains separate.
- No software screenshot files are referenced by the source software detail pages; they embed live sites. Software retains honest placeholders until screenshots are supplied.
- Software repository URLs are absent in the source. No repository URLs were inferred from deployment names.
- OCAA live URL failed to connect: public action disabled, original URL retained in sourceUrl.
- Five CodeCred verification links return HTTP 404: public links omitted, original sourceUrl retained. These certificates are historical repository claims, not independently authenticated credentials.
- Four Google Drive credential pages returned HTTP 200; document contents/access permissions still require manual verification. No local certificate images exist in this repository.
- Fourth creative project is unpublished and unnamed, not invented.
- Some creative HTML references point to missing ecom2.png/ecom3.png; missing files were skipped. Available original artwork was copied without compression.
- Current checkout has no two-folder homepage implementation; no layout was added. Current Projects page already uses two vertical scroll stacks, and those mechanics are preserved.
- Browser automation is unavailable in this chat; desktop/mobile visual verification could not be completed automatically.
- Production build passes, with the existing large-bundle warning. No commit, push or deployment performed.

## Manual browser verification
1. Open http://127.0.0.1:5174/projects. Confirm ten software projects in requested order and three creative projects, real creative images, and correct counts.
2. Scroll down and back up; verify both existing stacks and their section labels. Check GWA credits and OCAA group attribution.
3. Test the nine enabled live project links. OCAA should remain unavailable.
4. Open /certifications. Confirm nine records, three dated entries, four credential links, and unavailable verification text for CodeCred.
5. Open /experience and /about. Verify descriptions, unchanged public years, separate education, and unchanged PhotoStack.
6. Open /stack and compare the five categories. Return home and confirm biography, icons, actions and statistics are unchanged.
7. Repeat at 1440px and 390px, then 320px. Check long titles, tags, image fitting, controls, overflow, keyboard focus and both themes.
8. Enable reduced motion, reload, and confirm every project remains accessible. Test browser back/forward and direct route refresh.

## Modified files
- src/components/ProjectsShowcase.tsx
- src/components/PortfolioPages.tsx

## Added files
- src/projectData.ts
- src/content/projects.json
- src/content/certifications.json
- src/content/experienceDetails.ts
- src/content/sourceEvidence.json
- content-link-checks.json
- CONTENT-MIGRATION.md
- public/projects/creative/bloom-haven/bloom-haven-01.png
- public/projects/creative/bloom-haven/bloom-haven-02.png
- public/projects/creative/bloom-haven/bloom-haven-03.png
- public/projects/creative/bloom-haven/bloom-haven-04.png
- public/projects/creative/bloom-haven/bloom-haven-05.png
- public/projects/creative/bloom-haven/bloom-haven-06.png
- public/projects/creative/bloom-haven/bloom-haven-07.png
- public/projects/creative/bloom-haven/bloom-haven-08.png
- public/projects/creative/computer-society/computer-society-01.png
- public/projects/creative/computer-society/computer-society-02.png
- public/projects/creative/computer-society/computer-society-03.png
- public/projects/creative/computer-society/computer-society-04.png
- public/projects/creative/computer-society/computer-society-05.png
- public/projects/creative/computer-society/computer-society-06.png
- public/projects/creative/computer-society/computer-society-07.png
- public/projects/creative/computer-society/computer-society-08.png
- public/projects/creative/computer-society/computer-society-09.png
- public/projects/creative/computer-society/computer-society-10.png
- public/projects/creative/computer-society/computer-society-11.png
- public/projects/creative/computer-society/computer-society-12.png
- public/projects/creative/computer-society/computer-society-13.png
- public/projects/creative/computer-society/computer-society-14.png
- public/projects/creative/computer-society/computer-society-15.png
- public/projects/creative/computer-society/computer-society-16.png
- public/projects/creative/computer-society/computer-society-17.png
- public/projects/creative/computer-society/computer-society-18.png
- public/projects/creative/computer-society/computer-society-19.png
- public/projects/creative/computer-society/computer-society-20.png
- public/projects/creative/computer-society/computer-society-21.png
- public/projects/creative/icea/icea-01.png
- public/projects/creative/icea/icea-02.png
- public/projects/creative/icea/icea-03.png
- public/projects/creative/icea/icea-04.png
- public/projects/creative/icea/icea-05.png
- public/projects/creative/icea/icea-06.png
- public/projects/creative/icea/icea-07.png
- public/projects/creative/icea/icea-08.png
- public/projects/creative/icea/icea-09.png
- public/projects/creative/icea/icea-10.png
- public/projects/creative/icea/icea-11.png
- public/projects/creative/icea/icea-12.png
- public/projects/creative/icea/icea-13.png
