# Planned Project Structure — Beat Verse

Proposed structure only. Adjust after the framework is confirmed.

~~~text
beat-verse/
├── public/
│   ├── images/
│   ├── icons/
│   └── fonts/
├── src/
│   ├── app/
│   │   ├── (public)/
│   │   │   ├── page.tsx
│   │   │   └── apps/[appSlug]/
│   │   │       ├── page.tsx
│   │   │       └── batches/[batchId]/
│   │   │           ├── page.tsx
│   │   │           └── content/page.tsx
│   │   ├── owner/
│   │   │   ├── page.tsx
│   │   │   ├── main-website/
│   │   │   └── apps/[appId]/
│   │   ├── api/
│   │   ├── layout.tsx
│   │   └── globals.css
│   ├── components/
│   │   ├── layout/
│   │   ├── app-directory/
│   │   ├── batches/
│   │   ├── content/
│   │   ├── owner/
│   │   └── ui/
│   ├── features/
│   │   ├── apps/
│   │   ├── batches/
│   │   ├── content/
│   │   ├── notifications/
│   │   └── owner/
│   ├── lib/
│   │   ├── validation/
│   │   ├── security/
│   │   ├── database/
│   │   └── utils/
│   ├── types/
│   └── config/
├── migrations/
├── tests/
│   ├── unit/
│   └── integration/
├── .env.example
├── .gitignore
├── package.json
├── tsconfig.json
├── README.md
├── PRD.md
├── ARCHITECTURE.md
├── Design.md
├── Rules.md
├── Phases.md
├── PROJECT_STRUCTURE.md
└── Memory.md
~~~

## Rules
- Keep public and Owner routes separate.
- Keep shared UI reusable and feature logic in feature folders.
- Database access must be server-side.
- Never expose secrets in public assets or client bundles.
- Create folders when needed; do not pre-create empty folders without purpose.
