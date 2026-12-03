# Architecture — Beat Verse

## Status
Planning proposal only. Framework, database, API, and deployment must be confirmed before implementation.

## Application areas
1. Public Main Website
2. Individual App Websites
3. Owner Management

Main website and Owner tools may share backend services. Every app-specific record must be scoped by a stable app ID.

## Proposed stack (not yet confirmed)
- React / Next.js App Router
- TypeScript
- CSS or Tailwind CSS
- Cloudflare Pages and Workers
- SQLite-compatible hosted database such as Turso
- Drizzle ORM
- GitHub source control

Do not treat these as installed or deployed until confirmed and verified.

## User flow
Main Home → App Card → App Home → Batch Listing → Batch Overview or Batch Content.
Default content: Teacher → Subject → Classes / Sheets.
Classes → Chapter → Class → Video Player. Sheets remain separate.

## Data isolation
Every app-specific record includes app ID. A batch belongs to one app. Teachers, subjects, chapters, classes, and sheets are connected through parent records and app scope. Use database constraints and server-side validation to prevent cross-app content leakage.

## Conceptual entities
App, AppSettings, AppSection, AppNavigationItem, OfficialLink, Batch, Category, Teacher, BatchTeacher, Subject, Chapter, Class, Sheet, MainNotification, OwnerAccount.
Exact columns and relationships require schema review before migrations.

## Security
- Validate input server-side.
- Owner-only management endpoints require authentication and authorization.
- Never expose credentials, database secrets, or private environment variables in browser code.
- Use parameterized queries or ORM-safe operations.
- Validate external URLs and safely encode output.
- Public endpoints are read-only unless a specific write action is approved.
- Do not load demo records in production.

## Configuration and deployment
Use environment variables and secret storage. Provide an example environment file with names and placeholders only. Use migrations for schema changes.
Deployment plan: frontend on Cloudflare Pages, API on Workers, database provider to be selected. Verify production configuration, access controls, and health checks before claiming deployment.

## Performance and accessibility
Mobile-first, lazy-load below-fold media, avoid unnecessary client bundles, respect reduced motion, use semantic controls and visible focus, and provide loading/error states.
