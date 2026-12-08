# Verification Record

Date: 2026-12-08

## Published State

- Public repository: https://github.com/yishimengjue/literature-reading
- Website: https://yishimengjue.github.io/literature-reading/
- Site source commit: 0abf88bc384af45f88102e152c2b6b82e63b1f51
- Successful deployment: https://github.com/yishimengjue/literature-reading/actions/runs/48024691533
- Home URL independently returned HTTP 200 after deployment.

## Tests

`npm test`: 5 passing tests covering reduced-motion handling, four built pages, project-relative links, required evidence fields, horizon arithmetic and filter behavior.

`tests/browser.cjs` was run against both the local project-prefixed server and the live Pages URL:

- All four pages returned HTTP 200 at desktop 1440×1000 and mobile 390×844.
- Each page had one primary heading and one active navigation item.
- No page-wide horizontal overflow or JavaScript page errors.
- Multi-horizon filtering, case-insensitive search, empty state, reset, and expandable evidence worked.
- Reduced-motion mode disabled smooth scrolling.
- All nine records remained readable without JavaScript.
- Desktop and mobile full-page screenshots were visually inspected; local screenshots are ignored by Git.

## Evidence Boundaries

- T-DGCN remains an abstract-level reading, not a verified full-text architecture review. Its prominent notice and graph caption disclose this.
- Context Parroting was checked against arXiv v3; no new model experiments were run.
- Nine selected EV and related-demand papers have full-text horizon evidence. Original retrieval records include excluded candidates; content/charging.json is the published selection.
- The set is purpose-selected and cannot estimate prevalence across the entire literature.
- Power, interval energy, estimated energy, occupancy and vehicle counts are distinguished.
- Full publisher papers are not redistributed.

## Detailed Framework Revision

- Replaced the short framework blocks with full-width, standalone-capable native SVG maps.
- Parroting map includes the query/candidate branch, Euclidean matching, nearest-neighbor selection, copied continuation, repeat/truncate step, 300-step output, evaluation, a computed numerical example and scaling-law conditions.
- T-DGCN map includes known input information, temporal/spatial modeling roles, horizons, datasets and reported errors. Internal architecture and training details remain explicitly unverified.
- Ten unit/structure tests pass. Browser tests additionally measure every SVG text bounding box against the canvas and its node card, and request the standalone SVG URLs.
- Independent review checked diagram facts, example arithmetic and both desktop captures; no actionable findings were reported.

## Worked Examples Revision

- Added a hypothetical three-road traffic scenario with temporal, spatial and periodic information and explicit 15/30/60-minute endpoints. No model predictions or internal graph weights are invented.
- Added an executable Parroting example with 18 historical points, 13 candidates, computed distances, a four-point forecast and an expandable 18-point repeat case.
- Both examples are labeled as teaching data, not paper experiment data.
- All 11 unit/structure tests pass. Desktop and mobile browser checks pass, including example anchors below the sticky header, history highlighting, output values and repeat-case expansion.
- Inspected desktop traffic and mobile Parroting example screenshots. Element screenshots hide the sticky header only during capture; anchor tests use the unchanged page.
