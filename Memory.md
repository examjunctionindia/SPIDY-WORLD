# Beat Verse — Project Memory

## Purpose
Tracks confirmed decisions and verified progress. This file does not replace PRD, Architecture, or Design documents.

## Project
- Name: Beat Verse
- Repository: https://github.com/examjunctionindia/beat-verse
- Default branch: main
- Stage: planning and repository documentation
- Updated: 2026-12-03

## Confirmed Phase 1 decisions
- Public education-app directory and configurable learning portal.
- Premium minimal dark design with gold accents and compact app cards.
- Main website includes app directory, main-site notifications, and configurable Telegram join card/link.
- Individual apps have independent home sections, navigation, design, official links, batches, and content.
- Student login/registration excluded from Phase 1.
- App-specific notifications excluded from Phase 1.
- Batch listing: Search, All, Favorites, configurable categories.
- Batch card: thumbnail, favorite icon, first 8 Batch ID characters, name, original/discounted price, Access Batch button.
- Batch page has Batch Overview and Batch Content only.
- Default content: Teacher → Subject → Classes | Sheets.
- Subject tabs: Classes and Sheets only; no Test tab.
- One Owner account in Phase 1.
- Main Website Management separate from App Website/Content Management.
- Animation modes: Full Smooth, Balanced, Lite; persist locally and respect reduced motion.

## Technical status
React/Next.js, TypeScript, CSS/Tailwind, Cloudflare, Turso, and Drizzle have been discussed as a possible stack.
Stack, schema, authentication implementation, and deployment are not confirmed or implemented.
No application scaffold or production deployment is recorded as complete.

## Verified progress
- Repository exists: examjunctionindia/beat-verse.
- Default branch is main.
- README contains project overview and Phase 1 scope.
- Planning documents added in this repository setup step.

## Session handoff
1. Review docs and correct any mismatch with finalized decisions.
2. Confirm framework, API/backend, database, and deployment.
3. Finalize schema and security model.
4. Initialize application scaffold only after confirmation.
5. Update this file after each meaningful, verified milestone.

## Maintenance
Record decisions only after confirmation and implementation/deployment only after verification. Never store credentials, keys, passwords, or private student data.
