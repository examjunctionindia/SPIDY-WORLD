# Project Rules — Beat Verse

## Product rules
1. Follow approved requirements and finalized decisions.
2. No student login or registration in Phase 1.
3. No app-specific notifications in Phase 1.
4. Keep each app settings, navigation, batches, and content isolated.
5. Main Website Management and App Website/Content Management stay separate.
6. Follow the exact batch card fields and batch page tabs.
7. No Test tab and no main website footer in Phase 1.
8. Discuss scope changes before implementation.

## Coding rules
- Use TypeScript for application logic once stack is confirmed.
- Keep components small, readable, and appropriately reusable.
- Separate UI, data access, validation, and configuration.
- Never put secrets in source code or browser bundles.
- Do not commit real environment files, keys, tokens, or passwords.
- Include placeholder names only in the example environment file.
- Validate data on the server and use safe database queries.
- Avoid any type unless justified.
- Handle loading, empty, success, and error states.
- Remove debug logs and unused code before release.

## UI and accessibility
- Mobile-first for Android, tablet, and desktop.
- Consistent spacing, typography, and design tokens.
- Compact app and batch cards.
- Visible keyboard focus and comfortable touch targets.
- Respect reduced-motion preference.
- Motion must never block content or navigation.

## Git
- Commit one logical change at a time with clear messages.
- Use feature branches for substantial changes when practical.
- Review diffs before merging or deploying.
- Keep main stable.
- Never claim deployment without verification.

## Documentation
Update relevant docs when approved requirements change. Memory.md records verified progress and does not replace product documentation. Never store credentials or private student data.
