# Literature Reading Implementation Plan

> Execute inline with executing-plans; research subtasks follow the deep-research evidence workflow.

**Goal:** Publish an evidence-grounded Chinese paper-reading website with three reading pages.

**Architecture:** Dependency-free static generation from page fragments and verified paper data. Shared layout and CSS provide responsive reading; progressive enhancement filters the comparison table.

**Tech Stack:** Node.js, HTML, CSS, browser JavaScript, node:test, Playwright for verification, GitHub Pages Actions.

**Spec:** docs/superpowers/specs/2026-12-08-reading-site-design.md

## Global Constraints

- Public repository: yishimengjue/literature-reading; title: 文献阅读.
- Do not redistribute publisher full text; publish short source-attributed excerpts and original explanations.
- Every horizon needs evidence; unknown input windows are not inferred.
- No backend, tracking, paid dependencies or external diagram services.

## Tasks

- [x] Research: verified Parroting full text and nine selected EV-related forecasting papers. Wiley full text remains inaccessible; its page explicitly limits itself to publisher-deposited abstract evidence. Exact excerpts and locators saved in research/*.json.
- [x] Tests first: four tests initially failed because pages, dataset and filter implementation were missing; all pass after implementation. A fifth reduced-motion regression test also followed red-green verification.
- [x] Implement data and build: scripts/build.mjs reads src pages and content/charging.json, writes dist including assets and selected evidence JSON. Relative links work under the /literature-reading/ project prefix.
- [x] Implement UI: shared layout, SVG/HTML framework diagrams, mobile CSS, collapsible evidence, native search and filter controls. All four pages tested at 1440px and 390px with Playwright.
- [x] Audit content: checked numbers against evidence; independently cross-checked six records. Excluded a nominal EV paper whose source is general electricity data. Review found one reduced-motion issue, now fixed and tested.
- [x] Publish: public repo created, source pushed, Pages workflow succeeded, all four live pages and interactions passed the desktop/mobile browser matrix. Verification record: docs/verification.md.

## Commands

```sh
node --test tests/site.test.mjs
node scripts/build.mjs
python3 -m http.server 4173 --directory dist
node tests/browser.cjs
gh run list --repo yishimengjue/literature-reading
```
