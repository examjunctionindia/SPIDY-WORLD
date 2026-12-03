# Beat Verse

A configurable education-app directory and learning portal.

## Current development status

The public website scaffold, app directory, batch browsing/content pages, and an Owner management preview are in development.

The Owner page at `/owner` currently supports a browser-local preview:
- Create learning apps and batches.
- Build Teacher → Subject → Chapter → Class / Sheets content.
- Save content, hide/publish batches, and delete batches.

**Important:** The local preview saves data only in the current browser's local storage. It is not authentication, not a database, and not safe for private student information or protected materials. Clearing browser data can erase the preview content. Do not use this preview for real production administration.

## Database intentionally deferred

The user has explicitly decided: **do not connect or create the database yet.**

The Cloudflare Worker + D1 API code and schema are preparatory files only. They are not deployed, configured, or connected to the website. Owner API integration will be completed after the database setup is approved.

## Hosting

Cloudflare Pages project `beat-verse` is connected to this GitHub repository, using the `main` branch. The build command is `npm run build` and the output directory is `out`. D1 Database and R2 File Storage are not enabled in this phase.

## Phase 1 scope

- Public education-app directory with configurable app cards.
- Individual app pages with independent home sections, navigation, design settings, official links, and batch listings.
- Search, All, Favorites, and configurable batch categories.
- Batch overview and content views.
- Default content flow: Teacher → Subject → Classes / Sheets.
- Owner-managed website and content configuration.
- Main website notification area and configurable Telegram join link.
- Responsive mobile, tablet, and desktop layouts.
- Full Smooth, Balanced, and Lite animation modes with reduced-motion support.

## Scope rules

- No student login or registration in Phase 1.
- Each app's settings and content remain independent.
- No app-specific notifications in Phase 1.
- Batch cards remain compact and show only the agreed fields.
- No paid service or upgrade without the user's explicit permission.

## Documentation

- `PRD.md` — product requirements
- `ARCHITECTURE.md` — system architecture
- `Design.md` — visual and interaction design
- `Rules.md` — project rules and coding conventions
- `Phases.md` — development roadmap
- `PROJECT_STRUCTURE.md` — folder structure
- `Memory.md` — project progress and decisions

## Build validation

GitHub Actions production build passed on December 3, 2026. Cloudflare Pages is connected; the first deployment will be checked separately.

## Development

Next.js, React, TypeScript, Tailwind CSS, and Lucide icons. The project uses free-plan services only unless the user explicitly approves a paid option.
