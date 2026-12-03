# Beat Verse — Project Memory

## Purpose
Tracks confirmed decisions and verified progress. This file does not replace PRD, Architecture, or Design documents.

## Project
- Name: Beat Verse
- Repository: https://github.com/examjunctionindia/beat-verse
- Default branch: main
- Working branch: feature/finalized-app-home
- Updated: 2026-12-03

## Confirmed Phase 1 decisions
- Public education-app directory; tapping an app card opens that app's own Home Page.
- Batch listing is directly on the individual App Home Page.
- App-specific categories, favorites, navigation, and learning content are isolated by App ID.
- Batch list includes Search, All, app categories, and Favorites as a category-filter option.
- Favorite heart is on each batch card; no separate Favorites tab or bottom-nav item.
- Student bottom navigation currently has only Home; other app-specific items may be added only when needed.
- Batch Details is currently empty; Batch Content is separate.
- Teacher tap opens Subject List directly; no Teacher Details page.
- Class row reveals Watch in place; Watch opens the video.
- Admin-only class-link details and auto-detected link type are not shown to students.
- Sheets and Notes provide View and Download actions.
- Video player: black area, selected quality indicator, Auto/Manual quality, up to 4x playback speed, landscape fullscreen, no auto-rotate, no download or subtitles, three-dot menu with Reload Stream only.
- Student Profile and Lesson Management remain pending.
- Main Website Management is separate from App Website and App Content Management.
- Theme & Appearance is Main Website Management only.
- Student login/registration and app-specific notifications are excluded from Phase 1.

## Technical status
- Repository uses Next.js App Router, React, TypeScript, and Tailwind in its existing code.
- Database/API/authentication/deployment architecture still requires confirmation.
- Do not assume Cloudflare D1 or R2 are being used.
- No production deployment was performed in this implementation step.

## Verified progress
- Repository: examjunctionindia/beat-verse; default branch main.
- Created working branch: feature/finalized-app-home.
- Updated PRD.md on the working branch with finalized app-home, batch, content, player, and pending-feature decisions.
- Updated Phases.md on the working branch to track implementation tasks.
- Updated `src/app/apps/[appSlug]/batches/BatchDirectoryClient.tsx` on the working branch so Favorites appears inside the category filter rather than as a separate Favorites filter control.
- These changes are not merged into main and have not been build/lint tested or deployed.

## Next
1. Continue implementation on feature/finalized-app-home.
2. Align app home and content routes with approved requirements.
3. Review diff and run build/lint.
4. Confirm database/API/authentication and deployment approach before Owner CRUD implementation.
5. Merge/deploy only after verification.

## Maintenance
Record decisions only after confirmation and implementation/deployment only after verification. Never store credentials, keys, passwords, or private student data.
