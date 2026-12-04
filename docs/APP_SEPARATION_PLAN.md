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

## App-specific management access
- Each active app has its own independent management area and its own separate password/access credential. SelectionWay, CarrierWill, Vidyagram and Parmar SSC credentials must not be shared by default.
- There are exactly two agreed entry paths to an app's management:
  1. **Main Owner Panel:** select an app, enter that app's password, then open its management.
  2. **That app's Visitor Home:** use the Owner-only Management option, enter the same app password, then open its management.
- There will be **no direct Management URL entry path**. The app's Visitor Home is the second entry point.
- Both entry paths lead to the same app-specific management and use the same app password/session. After authentication, every read/write operation must be restricted to that app's stable `app_id`.
- The main Owner Panel remains the central overview: show each app's status and useful summary, and provide only agreed essential quick actions (for example app show/hide, status and visitor preview). It is not a replacement for the app-specific management login.
- Main Panel quick actions must not bypass the app's access control for full settings or content edits. Any master-owner recovery/reset flow must be authenticated and auditable.
- Passwords must never be stored in plain text, localStorage, or public app settings. Use server-side authentication, secure password hashing/session handling, and server/database authorization checks. Hiding a route or button alone is not security.
- Keep the app-specific management credential/configuration separate by `app_id`, so an app can later move to its own website without sharing another app's access.


## Main Owner Panel — agreed scope (Dec 2026)
- The Main Owner Panel is a lightweight central app directory, not a Main Website branding editor.
- Main website name, logo and tagline remain static and are not editable from this panel.
- The panel shows only the four active app cards, in this order: SelectionWay, CarrierWill, Vidyagram, Parmar SSC. Do not expose inactive/placeholder app entries here.
- Each app card shows only its app logo and app name, plus these essential actions:
  - Show / Hide that app's card on the main public home;
  - Open that app's Visitor Home;
  - Open that app's Management entry.
- Opening app management requires that app's own password. The app password must be verified securely on the server; a client-side prompt or browser-only password check is not an authentication implementation.
- Main panel must not contain per-app Website Settings or Content Management forms. Those remain inside each app's separate management area.
- Keep the main portal as a launcher only. Each app's routes, settings, content, credentials, media and database records must remain app-scoped, so an app can later be extracted into its own website without redesigning the main portal.
- The Main Owner Panel must not add unnecessary controls such as main website name/logo/tagline editing, app creation for inactive apps, or shared app content editing unless explicitly approved.


## Stable URL paths and Main Panel separation
- The main portal owns the root path `/` and the central Main Owner Panel. The Main Owner Panel remains a separate portal-level launcher; it is not embedded inside any individual app.
- Use these stable visitor paths while the apps are hosted together:
  - SelectionWay: `/selectionway/`
  - CarrierWill: `/carrierwill/`
  - Vidyagram: `/vidyagram/`
  - Parmar SSC: `/parmar-ssc/`
- Keep each app's permanent identity as its stable `app_id` / slug (for example `selectionway`). A URL path is only a route/alias and must not be used as the database identity.
- Keep each app's visitor routes, batch/content routes, settings, media and management configuration inside its app namespace. Shared components may be reused, but they must receive the selected `app_id` explicitly and never assume data belongs to the Main Portal.
- The Main Owner Panel app card should use an app registry entry containing the stable app ID and current visitor destination. While combined, the destination is the stable path above. After an app is extracted, change that destination to its independent website URL; the central panel and the other apps do not need to be rebuilt or moved.
- When an app is extracted, its internal links should resolve against that app's own site base URL. Do not leave cross-app links or data queries dependent on the Main Portal's domain/path.
- Management entry continues to follow the agreed secure flow: Main Owner Panel selects the app, app-specific password is verified server-side, then that app's management opens. Do not expose a direct unauthenticated management URL or put app passwords in the URL.
- Future migration must preserve the app ID, migrate only matching app records and assets, then test visitor routes, content routes, management access and app-card destination. This keeps the Main Owner Panel independent from each app's future hosting choice.
