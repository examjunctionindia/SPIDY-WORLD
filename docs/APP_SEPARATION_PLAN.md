# App Separation & Migration Plan

## Current phase
BEAT VERSE remains the single public portal hosted at `https://beat-verse.pages.dev/`. The four active apps stay in this portal for now:

| App | Current route |
|---|---|
| SelectionWay | `/selectionway` |
| CarrierWill | `/carrierwill` |
| Vidyagram | `/vidyagram` |
| Parmar SSC | `/parmar-ssc` |

These routes are the intended stable paths. Do not purchase a custom domain in this phase.

## Separation-ready rules
1. Keep each app's content, settings, navigation and visibility scoped to a stable app identifier (for example `selectionway`, `carrierwill`, `vidyagram`, `parmar-ssc`).
2. Shared records must include an `app_id` (or equivalent app key). Queries and management actions must always be scoped to the selected app.
3. Keep app-specific assets in app-namespaced storage paths, such as `apps/selectionway/...`.
4. Keep app branding and configuration in app-specific records rather than hard-coding them into shared components.
5. Do not create student accounts or student profiles as part of this portal's current phase.

## Future separation
When ready, each app may be deployed as its own Cloudflare Pages project and receive a free `*.pages.dev` address, subject to the chosen subdomain being available. Its code, content, database records and uploaded files can then be migrated to an independent app setup.

A migration must include:
- app-scoped content and settings;
- related media/assets;
- app routes and navigation;
- app-specific management configuration;
- verification that no other app's data was copied or affected.

The main BEAT VERSE app card can then link to the independent app URL. The original route may be retained or redirected as appropriate.

## Important implementation note
This document records the agreed architecture. It does not itself create a database, move existing browser-local data, or make the apps independent. Those require separate implementation and testing when the shared database/content-management phase is built.
