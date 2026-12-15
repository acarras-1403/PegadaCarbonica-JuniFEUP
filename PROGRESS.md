# PROGRESS — Pegada Carbónica · JuniFEUP

> Claude Code: read this file at the start of every session, before touching
> anything. Update it at every save point. Replace content — do not append.
> History lives in git.

**Session:** 2
**Last updated:** 15 December 2026
**Live URL:** https://pegadacarbonica-junifeup.netlify.app

## Current state
All six views work in one React page (Evento, Registo, Comida e energia, Fatores e zonas, Painel, Relatório), with a live total in the top bar.
Word export works in the browser: neutral .docx, 7 PT-PT sections, factor table with source and year.
Calculations live in src/lib/calc.js with 9 passing tests (npm test). Acceptance criteria 1–15 checked locally at 390 px and 1280 px. Live on Netlify; the site auto-deploys from main on GitHub.
[Rule: this section describes what exists and works right now — never what is
planned. Completed checklist items get absorbed here in compressed form.]

## Last session
Session 2: added "Outro local de partida" to Registo (spec v1.1). Distance from a typed locality/postcode via OpenStreetMap; tests 14/14.
Tested with simulated map responses at 390 px: unknown place, calculated road distance, registration with it. Deployed via GitHub → Netlify.
[Rule: 3–5 lines maximum. Replace each session — what was built, changed, or fixed.]

## Remaining work
- [ ] Builder check: open the live link on a real phone before 15 December (criterion 16, mobile half)
[Rule: completed items leave this list and are absorbed into Current state. This
list only shrinks.]

## Build decisions
- Calculated distances: Nominatim (countrycodes=pt, cached per session) + OSRM demo server; fallback haversine × 1,3; venue geocoded from Evento "Local" (whole text, then text in brackets + city, then city).
- Stack trimmed to React + Vite + Tailwind v4 + docx; shadcn/ui not needed for six simple views.
- Organizador tab is labelled "Comida" in the phone tab bar so all six tabs fit at 390 px; the view title is "Comida e energia".
- Car occupants stepper runs 1–5; sample seed 20261215 (mulberry32).
- Report file name uses the download date: pegada-carbonica-[event]-[yyyy-mm-dd].docx.
- Phone tab bar labels are 11 px (navigation only); body text stays 16 px.
- Fatores: A pé and Bicicleta shown as fixed 0 (not editable, matching the business rule); Fonte and Ano are labelled fields; an empty Ano means "a confirmar" and shows a red note.
[Rule: one line per decision made during the build that is not in the spec — prompt
structures, field formats, naming choices, library picks. Future sessions depend on
these to stay consistent.]

## Known issues
- Calculated distances depend on free public services (Nominatim, OSRM demo); if offline the app says so and the zone list still works.
- Deadline: must be live and tested on a phone before the training on 15 December 2026.
- Factor years are pre-loaded as "a confirmar" on purpose (demo of a traceability gap) — do not invent years.
[Rule: bugs, edge cases, and deferred fixes. One line each. Remove when resolved.]

## Notes for next session
None.
[Rule: the builder writes here between sessions. Claude Code reads these aloud at
session start, acts on them, then clears this section.]
