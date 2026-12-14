# PROGRESS — Pegada Carbónica · JuniFEUP

> Claude Code: read this file at the start of every session, before touching
> anything. Update it at every save point. Replace content — do not append.
> History lives in git.

**Session:** 1
**Last updated:** 14 December 2026
**Live URL:** none yet [Rule: fill in after the first successful deploy]

## Current state
All six views work in one React page (Evento, Registo, Comida e energia, Fatores e zonas, Painel, Relatório), with a live total in the top bar.
Word export works in the browser: neutral .docx, 7 PT-PT sections, factor table with source and year.
Calculations live in src/lib/calc.js with 9 passing tests (npm test). Acceptance criteria 1–15 checked locally at 390 px and 1280 px.
[Rule: this section describes what exists and works right now — never what is
planned. Completed checklist items get absorbed here in compressed form.]

## Last session
Session 1: First Session Setup; built the whole app, the calculation tests and the Word export.
Local walkthrough on phone and desktop viewports passed; no console errors.
[Rule: 3–5 lines maximum. Replace each session — what was built, changed, or fixed.]

## Remaining work
- [ ] Deploy to Netlify via MCP as "pegadacarbonica-junifeup" (no environment variables needed), then check criterion 16 on a real phone
[Rule: completed items leave this list and are absorbed into Current state. This
list only shrinks.]

## Build decisions
- Stack trimmed to React + Vite + Tailwind v4 + docx; shadcn/ui not needed for six simple views.
- Organizador tab is labelled "Comida" in the phone tab bar so all six tabs fit at 390 px; the view title is "Comida e energia".
- Car occupants stepper runs 1–5; sample seed 20261215 (mulberry32).
- Report file name uses the download date: pegada-carbonica-[event]-[yyyy-mm-dd].docx.
- Phone tab bar labels are 11 px (navigation only); body text stays 16 px.
[Rule: one line per decision made during the build that is not in the spec — prompt
structures, field formats, naming choices, library picks. Future sessions depend on
these to stay consistent.]

## Known issues
- Deadline: must be live and tested on a phone before the training on 15 December 2026.
- Factor years are pre-loaded as "a confirmar" on purpose (demo of a traceability gap) — do not invent years.
[Rule: bugs, edge cases, and deferred fixes. One line each. Remove when resolved.]

## Notes for next session
None.
[Rule: the builder writes here between sessions. Claude Code reads these aloud at
session start, acts on them, then clears this section.]
