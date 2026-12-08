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

- [ ] Research: verify both supplied papers and at least eight EV-related forecasting papers. Save exact excerpts with source URL and locator in research/*.json.
- [ ] Tests first: create tests/site.test.mjs using node:test; require four build outputs, accessible page structure, valid internal links, traceable evidence, exact horizon conversions and working filters. Run `node --test tests/site.test.mjs` and confirm failures from missing implementation.
- [ ] Implement data and build: scripts/build.mjs reads src pages and content/charging.json, writes dist including assets and research evidence. Use relative links compatible with /literature-reading/ project prefix.
- [ ] Implement UI: shared layout, SVG/HTML framework diagrams, mobile CSS, collapsible evidence, native search and filter controls. Test all four pages at 1440px and 390px with Playwright, including nested project prefix.
- [ ] Audit content: verify all numbers against research evidence; identify source version, target variables and limits of survey selection. Run `node --test tests/site.test.mjs` and browser checks.
- [ ] Publish: initialize Git, commit source and evidence, create public repository, push, enable Pages workflow, wait for successful deployment, request the live URL and verify it renders.

## Commands

```sh
node --test tests/site.test.mjs
node scripts/build.mjs
python3 -m http.server 4173 --directory dist
node tests/browser.cjs
gh run list --repo yishimengjue/literature-reading
```
