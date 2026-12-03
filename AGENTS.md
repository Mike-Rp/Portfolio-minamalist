# Portfolio development requirements

- Every new component and page must be responsive. Verify mobile layouts after desktop changes.
- Test applicable layouts at 320, 375, 390, 430, 768, 1024, and 1440 pixels.
- All enlargeable images must use the global ImageLightbox. Never open raw image previews in another tab. Preserve intentional external project and social links.
- Avoid unnecessary whitespace, horizontal overflow, clipped content, and inconsistent spacing. Preserve image proportions and use adaptive layouts.
- Maintain light/dark compatibility, existing theme transitions, typography, and premium visual identity.
- Prioritize accessibility, visible keyboard focus, touch targets, reduced motion, performance, and usability.
- Reuse shared scrolling, navigation, media viewers, and global controls rather than creating competing implementations.
- Run the production build and report verification limits honestly.

- Always test light and dark modes on mobile and desktop after changes.
- Back navigation must respect the originating page, preserving scroll positions and relevant query/filter state. Never assume a project was opened from All Projects.
- Every update must retain responsive layouts and consistent centralized theme styling.

- Every new public page must have unique SEO metadata in src/seo/pages.mjs. Every indexable project must remain in the shared selected project collection so the build includes it in the sitemap.
- Maintain accurate structured data and verified canonical/social URLs. Never invent credentials, ratings, verification tokens, or indexing guarantees.
- Always verify mobile responsiveness and both themes. Preserve contextual navigation, image lightbox behavior, and scroll restoration when changing SEO or rendering.
