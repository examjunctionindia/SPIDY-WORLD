# Product Requirements Document — Beat Verse

## Product
Beat Verse is a configurable public education-app directory and learning portal. The main website links to education apps. Each app has independent home sections, navigation, design settings, official links, batches, and learning content.

## Phase 1 goals
- Premium, minimal, mobile-first education portal.
- Owner-configurable app cards and app websites.
- Searchable batch listings with categories and favorites.
- Public student experience; no student account system in this phase.

## Main website
- Public Home Page with app directory.
- Main website notification bell and notifications.
- Configurable Telegram join card/button and destination link.
- No footer in the initial main website design.

## App directory and app websites
- Owner configures app name, icon/thumbnail, and destination.
- Example entries: SelectionWay, Physics Wallah, Mission Jeet, Next Topper, Bee Books, Master Sahab, UNC, Futurekul. These are examples, not hard-coded requirements.
- Each app independently controls Home Page, sections, navigation, design, official links, batches, and content.
- No app-specific notifications in Phase 1.

## Batch listing
Search, All, Favorites, and Owner-configurable categories.
Batch card shows only thumbnail, favorite icon, first 8 characters of Batch ID, batch name, original/discounted price when applicable, and Access Batch button.
Do not show teacher, description, or chapter count on the card.

## Batch page and content
Only two tabs: Batch Overview and Batch Content.
Overview: banner/thumbnail, name, short ID, description, price, and access status.
Default content flow: Teacher → Subject → Classes | Sheets.
Subject tabs: Classes and Sheets only. No Test tab.
Classes flow: Chapter → Class. Class page contains class name and video player. Sheets/notes are separate.
Content flow may be configured per app, without cross-app mixing.

## Owner management
- One Owner account in Phase 1.
- Main Website Management is separate from App Website/Content Management.
- App Website Management: Basic Settings, Home Page, Sections, Navigation, Design, Official Links.
- Batch fields: name, auto Batch ID, thumbnail, description, category, original price, discounted price, Active/Hidden.
- Batch content managed separately: Teacher, Subject, Chapter, Class, Sheet.

## Animation and speed
Full Smooth, Balanced, Lite. Persist selection locally and respect system reduced-motion preference.

## Out of scope
Student login/registration, app-specific notifications, multiple admins, Test tab, payment processing, and any unapproved feature.

## Acceptance criteria
App settings/content remain isolated; batch search/favorites/categories work; agreed batch fields and tabs are respected; Owner can manage website and content; animation settings persist; no student login/registration is introduced.
