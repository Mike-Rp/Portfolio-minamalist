# Certifications page review

## Component and source
Actual official React Bits MagicBento TypeScript + CSS from https://reactbits.dev/r/MagicBento-TS-CSS.json, retrieved November 30, 2026. The source attachment was not visible locally, so the official implementation with the requested Hugeicons dependencies/API was used. Source files retained; custom items supply certificate content. Licensing: existing src/components/reactbits/LICENSE.md (MIT + Commons Clause, application use permitted). No ordinary grid substituted for MagicBento.

Dependencies added: @hugeicons/react and @hugeicons/core-free-icons, as declared by the official registry. Existing GSAP, AnimatedContent, Lenis and theme system retained. Theme is read from the actual root data-theme attribute through useSyncExternalStore, not a separate theme preference. Reduced-motion value is passed from App's existing hook. No new theme controls or loops.

Historical source repository HEAD verified as 27d8357387797c05d31c97e7057bbcfe0427f566, matching the locally inspected certificates.html and resume.html. Nine current records preserved and deduplicated: Development & Technology (5), Design & Creative Arts (4). Counts are calculated from the shared data.

## Document accuracy
- IGNITE: certificate of appreciation recognizing presence/support, dated August 11, 2025. No winning placement is claimed.
- Premiere Pro: date on image is August 20, 2022, conflicting with historical resume January 2022. Public date now follows the certificate; old value retained as sourceDate.
- Graphic Design: course completion, dated May 21, 2022 on certificate.
- Photoshop: course-related certificate of achievement, dated February 6, 2022. Does not imply professional Adobe certification.
- CodeCred: historical learning records, not independently verified professional credentials. No fabricated dates or credential IDs.

## Assets and unresolved information
Four real Google Drive thumbnail images were downloaded locally and visually inspected, at 1024px wide. Colors and proportions preserved; no generated documents or hotlinked thumbnails. Original download endpoints returned HTML instead of document binaries, so full previews use the available 1024px images with a link to the original Drive document.

Missing images and unavailable verification URLs (all HTTP 404): HTML Fundamentals, Laravel Foundations, Cybersecurity Fundamentals, CSS Mastery, UI/UX Principles. These cards are noninteractive and use clearly labeled certificate-icon placeholders. Original source URLs are retained in data; no broken Verify buttons are displayed. Drive document URLs are treated as original-document links, not issuer verification services. Credential IDs remain null.

## Layout and interactions
Two native MagicBento grids, monochrome border illumination/spotlight and click wave, no stars/tilt/magnetism. Desktop two columns; IGNITE spans two columns. At 600px and below, one column. Auto-growing 260px minimum rows prevent clipped titles. Custom surfaces use portfolio tokens; no default demo artwork or gradient backgrounds. Native intro handles grid entrances and existing ScrollReveal handles headings. Spring timing is restrained locally.

Native modal dialog supplies focus trapping and Escape support; close button and backdrop dismissal included, focus restores to the selected card, and existing Lenis scroll lock is used. Modal is portaled to body, centered and independently scrollable. Images are object-fit contain. Keyboard activation opens previews. Cards without useful actions have no button role, arrow, or keyboard tab stop.

## Verification
Production build passes with existing large-bundle warning. Browser tested: 320/375/390/430/768/1440px, no page overflow; final mobile single-column override checked at 390px. Preview image loads, close button, Escape, focus trap/restoration and scroll unlock verified. Light/dark themes checked. No duplicate footer. Reduced-motion props/styles inspected; OS preference toggle and physical-pointer lighting feel remain manual checks.

Manual checks: open /certifications via sidebar; scroll through both grids; hover between cards for edge lighting, click or press Enter on a document card; Tab cycles inside modal; close via button, Escape and backdrop; open original certificate; test reduced motion and touch scrolling. Confirm the five missing-image cards do not pretend to be buttons.

## Files
- package.json
- package-lock.json
- src/App.tsx
- src/components/PortfolioPages.tsx
- src/content/certifications.json
- src/components/CertificationsPage.tsx
- src/components/CertificationsPage.css
- src/components/reactbits/MagicBento.tsx
- src/components/reactbits/MagicBento.css
- public/certificates/SOURCES.json
- public/certificates/design/premiere-pro-thumbnail.png
- public/certificates/design/graphic-design-thumbnail.png
- public/certificates/design/photoshop-thumbnail.png
- public/certificates/development/ignite-hackathon-thumbnail.png
- CERTIFICATIONS-REVIEW.md

Work remains local: no commit, push or deployment performed.
