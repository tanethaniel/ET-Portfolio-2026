# Layout brief: emmiwu.com/voter-guide

Source: https://www.emmiwu.com/voter-guide (Framer). Measured at 1512x755 in Chrome on 2026-12-08.
Used for layout only. The case study pages (`/projects/<slug>`) keep this site's header (`SiteHeader`), type scale, text, images and colours. Taken from the source: the 874px centred column, hero first, the four-column details row, the fixed section index with `[•]` markers, "Back to top", and images inset on tinted panels.

## Route map

| Source | Local | Files |
|---|---|---|
| /voter-guide | /projects/[slug] (every project) | `src/components/portfolio/case-study.tsx`, `section-index.tsx`, `bracket-marker.tsx`, `page-shell.tsx` (SiteHeader), `src/app/projects/[slug]/page.tsx` |

## Page frame

- Header: `position: fixed`, full width, 56px tall, page background, 1px bottom border. Left: `← WORK / <PROJECT TITLE>` breadcrumb. Right: site nav `[•] WORK  [ ] PLAY  [ ] ABOUT`, the active item marked by an accent dot inside brackets. Mono, 12px, uppercase.
- Section index: `position: fixed` at left 24px, top 80px. One mono 12px uppercase row per section with a `[ ]` marker; the section in view gets `[•]` and full-strength text, the rest are muted. Scroll-driven.
- "Back to top": fixed bottom-left, mono 12px uppercase, with a `↥` glyph.
- Content column: 874px wide, centred in the viewport, starting 80px from the top (24px below the header).

## Sections, top to bottom

1. Overview: hero image inset on a tinted panel (874x477), 36px gap, title 18px/500, then a 4-column details row (203px columns). Labels mono 12px/500 uppercase; values 14px muted, one item per line (collaborators and tools each list one per line).
2. Each later section: mono 12px/500 uppercase label, 12px gap, heading 20px/400, then a muted paragraph. Images follow on tinted panels in one or two columns with 12px gaps; a caption block (16px/500 title, 14px muted text) sits under a panel.

## Colours (source, for reference only)

Background `rgb(255 253 250)`, header border `rgb(240 236 230)`, text `rgb(102 100 98)`, muted `rgb(150 148 144)`, panels `rgb(190 215 235)` and `rgb(220 231 240)`.

## Not observed

- Phone layout: Chrome kept the window at desktop width, so the source's small-screen rules were not captured. Locally the index and the "Back to top" link hide below 1280px, and the details row drops to two columns below 640px.
- Hover states on the header nav and index rows.
