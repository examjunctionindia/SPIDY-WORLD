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
- [x] Add individual app routes
- [ ] Finish motion selector and app website settings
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
- [ ] Main Website Management
- [ ] App Website Management
- [ ] App Content Management (Category, Batch, Teacher, Subject, Chapter, Class, Sheet, Note)
- [ ] Class link paste and auto-detect behavior in Admin Panel
- [ ] Validate authorization and app data isolation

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
- Build/lint and browser/UI verification have not been run in this session.
- Review via draft pull request before merge; do not deploy until verification.

## Pending / future scope
Student Profile, Lesson Management, student accounts, app-specific notifications, multiple admins, payment workflows, and other unapproved features require separate approval.
