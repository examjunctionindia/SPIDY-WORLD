# Design System — Beat Verse

## Direction
Premium, minimal, modern education portal. Visual direction: near-black/charcoal surfaces with warm gold accents, subtle glow, and compact app-style cards. Use as inspiration; do not copy another product assets or exact layout.

## Palette proposal
- Background: near-black / deep charcoal
- Surface: slightly lighter charcoal
- Accent: warm gold
- Primary text: soft white
- Muted text: cool gray
- Border: low-contrast charcoal-gray

Gold is for highlights and important actions, not every element. Maintain readable contrast. Final design tokens are to be confirmed during implementation.

## Layout
Mobile-first. Two-column app directory on common mobile widths when cards remain readable. Expand grid on tablet and desktop. Use consistent page width and spacing. Avoid unnecessary decorative panels.

## App cards
Clearly show app identity, icon/thumbnail, and name. Keep card sizing consistent, configurable, and compact.

## Batch cards
Only thumbnail, favorite control, first 8 Batch ID characters, batch name, original/discounted price when applicable, and Access Batch button. Do not add teacher, description, or chapter count.

## Batch page
Exactly two tabs: Batch Overview and Batch Content.
Overview: banner/thumbnail, name, short ID, description, price, access status.
Content: Teacher → Subject → Classes / Sheets. Subject tabs are Classes and Sheets only.

## Motion
- Full Smooth: richer but responsive transitions.
- Balanced: moderate motion; recommended default.
- Lite: minimal motion for slower devices or user preference.
Persist locally. Never override reduced-motion preference. Avoid heavy autoplay media.

## Accessibility and responsive design
Use semantic headings, buttons, and links. Visible focus, sufficient contrast, status not communicated by color alone, comfortable touch targets, no horizontal overflow, and media that scales on mobile.
