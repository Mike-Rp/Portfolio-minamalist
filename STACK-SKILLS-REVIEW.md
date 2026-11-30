# Stack & Skills review

Dedicated /stack only. Homepage labels, order, values, markup and styling are preserved.

Sources: Mike-Rp/MY-PORTFOLIO commit 27d8357387797c05d31c97e7057bbcfe0427f566; viewallskills.html, index.html, resume.html and project details, plus current About/Experience content and AI logos.

## Frontend Development

CSS3, HTML5, Tailwind CSS, JavaScript, React, Next.js, Styled Components

## Backend & Databases

Java, PHP, Laravel, MySQL, MongoDB, SQL

## Design & Creative Tools

Adobe Photoshop, Adobe Illustrator, Figma, Adobe Premiere Pro, CapCut, Adobe After Effects, Canva

## AI & Development Assistants

ChatGPT, OpenAI Codex, Claude, Gemini

## Developer Tools & Collaboration

Git, GitHub, Visual Studio Code, Slack, Discord, Microsoft Teams

## Creative & Technical Specializations

Web Design, Sports Poster Design, Social Media Design, Print Design, UI Design, Frontend Development, Web Development, UI/UX Design, Graphic Design, Motion Design, Video Editing, Stream Branding, Wireframing, Prototyping, Full Stack Development, Public Speaking

## Ambiguous labels

- Typex: Listed without product identity or context in viewallskills.html.
- VS Code 2021: Listed separately from VS Code without clarification; not assumed to mean Visual Studio 2021.

These labels remain in the unchanged homepage preview but are excluded from the new dedicated page. No inferred renaming.

## Assets and dependencies

No added dependencies. 20 local Devicon SVGs (MIT; public/icons/DEVICON-LICENSE.txt), existing Figma/AI assets reused. Source filenames are in public/icons/stack/SOURCES.json; Adobe assets are individual product logos. Text-only fallback: Styled Components, SQL, CapCut, Discord, Microsoft Teams and specializations. Runtime icons do not use remote URLs. No source-site code was copied.

## Checks

Production build passes (existing large-bundle warning). Browser checks: 320px wrapping without page overflow, desktop/light and dark presentation, all local icon files loaded, noninteractive informational tags, homepage retains five comma-separated rows and no tags. Hover uses grayscale-to-original-color CSS with 200ms ease-out and no dimension changes. Reduced-motion CSS disables transitions. Each category uses existing ScrollReveal defaults.

## Files

- src/homepageData.ts
- src/content/skills.ts
- src/components/PortfolioPages.tsx
- src/components/StackSkillsPage.tsx
- src/components/StackSkillsPage.css
- public/icons/stack/aftereffects.svg
- public/icons/stack/canva.svg
- public/icons/stack/css3.svg
- public/icons/stack/git.svg
- public/icons/stack/github.svg
- public/icons/stack/html5.svg
- public/icons/stack/illustrator.svg
- public/icons/stack/java.svg
- public/icons/stack/javascript.svg
- public/icons/stack/laravel.svg
- public/icons/stack/mongodb.svg
- public/icons/stack/mysql.svg
- public/icons/stack/nextjs.svg
- public/icons/stack/photoshop.svg
- public/icons/stack/php.svg
- public/icons/stack/premierepro.svg
- public/icons/stack/react.svg
- public/icons/stack/slack.svg
- public/icons/stack/SOURCES.json
- public/icons/stack/tailwindcss.svg
- public/icons/stack/vscode.svg
- STACK-SKILLS-REVIEW.md
