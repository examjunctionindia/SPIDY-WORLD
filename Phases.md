# Development Phases — Beat Verse

## Phase 0: Planning and repository
- [x] Create repository `examjunctionindia/beat-verse`
- [x] Add planning documents and project rules
- [ ] Confirm database, API, and deployment design
- [ ] Finalize schema and security review

## Phase 1: Foundation
- [x] Initialize Next.js App Router, React, TypeScript, and Tailwind
- [x] Add lint/build verification workflow
- [x] Create responsive dark/gold design foundation
- [x] Build public home and app directory cards
- [x] Add Owner Panel bottom-sheet launcher directly below app cards
- [x] Add individual app routes
- [x] Motion selector exists on public Home (local preference)
- [x] Owner website settings preview page added (Main Website and per-App Website settings; browser-local only)
- [ ] Connect website settings to approved persistent backend
- [ ] Confirm approved Main Website theme behavior

## Phase 2: Public app and batch experience
- [x] App card routes to the app website
- [x] Batch listing/search/category filter structure exists
- [x] Favorites moved into the category-filter row on the implementation branch
- [x] App header uses app logo/name and menu trigger
- [x] Batch Details route now presents an empty Details tab and separate Content tab
- [x] Batch Content client flow: Teacher → Subject → Classes / Sheets / Notes
- [x] Class row expands in place and reveals Watch action
- [x] Sheets and Notes show View/Download actions
- [x] Duplicate legacy dynamic app and batch-detail routes removed
- [ ] Verify menu item destinations and complete About/Contact/Help/legal content
- [ ] Complete approved video-player controls and source compatibility
- [ ] QA category/favorite isolation, route generation, and responsive UI

## Phase 3: Owner management
- [ ] Secure single Owner authentication
- [x] Main Website Management preview UI (name, tagline, theme, Telegram, app order, notices; browser-local only)
- [x] App Website Management preview UI (logo/banner, intro, sections, official links; browser-local only)
- [ ] Persist settings through secure Owner API/database
- [x] Batch CRUD/visibility and overview editing in Owner Panel local preview
- [x] Teacher/Subject/Chapter/Class/Sheet/Note add/edit/delete and visibility/order fields in content editor local preview
- [ ] Category CRUD with persistent category records
- [ ] Dynamic public-site rendering from Owner-managed data
- [ ] Class link paste and auto-detect behavior in Admin Panel
- [ ] Secure Owner authentication and server-side authorization
- [ ] Validate app data isolation

## Phase 4: Data and production readiness
- [ ] Confirm free database/API design and current provider limits
- [ ] Create reviewed schema and migrations
- [ ] Add server-side validation and authorization
- [ ] Configure production environment variables safely
- [ ] Health checks, error handling, backups, and deployment workflow

## Phase 5: QA and release
- [ ] Run build, type/lint checks, and resolve all errors
- [ ] Test mobile, tablet, desktop, and accessibility
- [ ] Test reduced motion, empty states, broken links, and video embeds
- [ ] Verify Phase 1 exclusions and pending features
- [ ] Deploy and verify production URL

## Current implementation branch
- `feature/finalized-app-home`
- Changes are isolated from `main`.
- Owner website settings page and Owner Panel link added to this branch.
- Main Website now has a bottom-sheet Owner Panel launcher beneath the app-card grid, with Website Management and App & Content Management routes.
- Content editor expanded for CRUD actions, link detection/manual type, visibility and order fields.
- PR #1 body updated with current scope and limitations.
- Settings currently use browser localStorage only; not secure, shared, or production-live.
- Build/lint and browser/UI verification have not been run in this session.
- CI workflow runs have not yet appeared for the latest commits; verify before merge.
- Review via draft pull request before merge; do not deploy until verification.

## Pending / future scope
Student Profile, Lesson Management, student accounts, app-specific notifications, multiple admins, payment workflows, and other unapproved features require separate approval.
