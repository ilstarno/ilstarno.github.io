# Editorial redesign validation

The site has two jobs: help prospective clients understand the engineering work and start a conversation about a contract, and give the writing a place of its own. The new home page leads with application architecture, scalable systems, enterprise integrations and connectivity. Work, Projects, Writing, Essays and About are visible in the desktop navigation. The home page uses a small project index; the interactive workflows live with the projects they explain.

No published article source changed. The reading template removes repeated social-card art from the article body while preserving social previews, historical photographs and attribution, inline diagrams, code, tables, narration and sharing.

## Design review

- **UI/UX Pro Max:** official checkout `95b29e8`. Ran `search.py 'engineering portfolio editorial typography' --design-system` (variance 5, motion 1, density 4) and an Astro stack query. Adopted the editorial grid and blue hierarchy, not its default marketing hero, external fonts or scroll reveal.
- **Impeccable:** official checkout `bc91dce`, skill 4.13.8 / engine 0.1.42. Ran `context` and `detect --json` against changed source and the rendered home page at 390×844 and 1440×1000. The final detector returned no findings in those scans. Used the critique and audit rubrics directly; this was a single-context review, not an independent two-reviewer run.
- The first screenshots exposed hidden desktop navigation, too much space before the first useful action, and oversized long headlines. Review also caught literal work-heading anchors and a keyboard-inaccessible wide table. The next render verified the revised hierarchy, working jump links and table scrolling. An early warm-cream palette and orphaned lines flagged by Impeccable were revised.
- The self-hosted Source Serif 4 variable WOFF2 is from `@fontsource-variable/source-serif-4@5.3.2`. The SIL license and upstream Adobe notice are included under `assets/fonts`. No external font requests, tracking or new runtime packages.

## Checks

| Check | Evidence |
| --- | --- |
| Build | `npm run build` passed (nine agent tests); the last home/contact iteration was rebuilt with Astro. 90 pages rendered. |
| Browser regression | 40 Playwright tests passed in Chromium desktop and Pixel 7 emulation. Includes navigation without JavaScript, keyboard focus, system and persistent themes, project workflows, sharing/narration, WebMCP, and keyboard scrolling inside a wide table. Ten representative routes reflowed at 360, 390, 768, 1024 and 1440 CSS px in both themes. |
| Render and accessibility | Viewed production, opening draft and candidate screenshots. Candidate: 55 captures across five widths, plus full-page captures and the open mobile menu. 44 axe scans at 390/1440 in both themes reported no tagged violations, same-origin HTTP errors or page errors. Sampled primary text and link token contrast exceeded 4.5:1; reduced motion and 200% CSS zoom reflow were exercised. This is not a full accessibility certification or physical-device test. |
| Publication and agent discovery | `node scripts/check.mjs` passed. Verified 89 canonicals, 8 legacy redirects, favicon, sitemap parity, image attribution and social assets; produced the 281-artifact integrity manifest. Fifteen outputs (sitemaps, robots, RSS, agent JSON, Markdown indexes, OpenAPI and WebMCP files) match the baseline byte for byte. |
| Deployment | Branch review only. The production deployment path is unchanged; no merge or Pages deployment was requested or performed. |

[Desktop comparison: production, opening draft and candidate](desktop-comparison.webp) · [Mobile home, menu and dark essay](mobile-and-reading.webp)
