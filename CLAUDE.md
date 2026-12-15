# Pegada Carbónica · JuniFEUP

## Identity
Live, phone-first web app (PT-PT) that calculates a JuniFEUP event's carbon footprint as one person registers attendees' travel; public link, used in a training demo.
Tier: 1 — session-only data, no database, no login, anyone with the link can use it (D2+A1)
Spec version governed: v1.1 — the version of docs/product-spec.md these rules were derived from.
Position: Standalone

## Session Protocol
At the start of every session:
1. Pull the latest from main before reading anything else.
2. Check docs/product-spec.md: if its version is newer than the "Spec version governed" line in this file, STOP. Tell the builder: "The spec has changed since this CLAUDE.md was written — re-run the Project Governor on the revised spec before building, or these rules may contradict it." Do not build against a stale CLAUDE.md.
3. Read PROGRESS.md in the project root — it is the current state of this build. If it is missing, recreate it with the structure at the end of this section, then continue.
4. Increment the session number and update the date in PROGRESS.md.
5. If "Notes for next session" has content: repeat the notes back to the builder, treat them as this session's priorities, then clear the section.
6. If this is session 1, run First Session Setup below before any build work.

Save point — after completing any module, feature, fix, or schema change:
1. Update PROGRESS.md: current state, remaining work, build decisions, known issues.
2. Commit and push to main.
3. Tell the builder in one line: "Save point committed: [what changed]."
Do not start the next piece of work before the save point is pushed. Never end a session without one — an ending session is a save point.

First Session Setup (session 1 only):
1. Create docs/ and move product-spec.md into it.
2. Announce what moved, then commit and push before building anything.

PROGRESS.md structure (for the recreate rule): status header (Session / Last updated / Live URL), Current state, Last session (3–5 lines, replace each session), Remaining work (shrinking checklist), Build decisions (one line each), Known issues, Notes for next session.

## Commands
```
npm install
npm run dev
npm run build
```

## Tech Stack
React · Vite · Tailwind CSS · shadcn/ui · Netlify
Deployment: GitHub → Netlify, auto-deploys from main. Netlify MCP is active — create the site "pegadacarbonica-junifeup" and deploy via MCP. No environment variables are needed.

## Arms
Export — browser only, no server function — Word (.docx), neutral formatting, 7 PT-PT sections per spec "Export Arm" (e.g. with the `docx` npm library).

## Hard Rules
- API keys never in any frontend file or GitHub commit. This tool needs none; do not add any service that requires one.
- No database, no localStorage, no cookies: all data lives in React state and resets when the tab closes or reloads.
- No field may ask for a name, email or any identifier. Travel answers only; a starting point is a locality or postcode, never a street address.
- Interface text in European Portuguese (PT-PT), comma as decimal separator. Phone-first: designed at 390 px wide, tap targets ≥ 44 px, body text ≥ 16 px.

## Brand
No brand skill file. These inline rules apply to the app (the Word report is neutral — see spec):
- Background: cream #F5EFE6 (cards #FFFFFF or sand #C9B79C) — never Tailwind gray defaults
- Primary: granate #7A1F2B for headings, top bar, primary buttons; accents olive #4E5C3F / olive-dark #3A4530 — never Tailwind blue, never bright "eco" greens
- Text: tinta #231B1D, secondary #4A3F41; sage #A9B59A only on granate, never on cream
- Fonts: Fraunces (headings and big numbers, weight 600) + Work Sans (everything else), from Google Fonts

## Business Rules
- Leg emissions: car = zone km × fuel factor (per vehicle-km) ÷ people in car; metro, comboio, autocarro = km × factor per passenger-km; mota = km × 0,12; a pé, bicicleta = 0.
- Per respondent = outbound + return; "Regressas da mesma forma? Sim" reuses the outbound answers.
- Transport total = sum of respondents if respondents ≥ participants, else average per respondent × participants. Coverage = respondents ÷ participants. Modes are scaled the same way so they add up to the transport total.
- Food and drink = Σ portions × factor per portion; energy = kWh × 0,156; total = transport + food + energy; per participant = total ÷ participants.
- Unknown fuel ("Não sei") = 0,195; people in car empty or 0 = 1; car without fuel chosen blocks "Registar".
- No registrations: transport shows "Sem dados", never 0. Participants empty or 0: per participant and coverage show "—".
- Invalid factor input: show an error and keep the last valid value — never silently use 0. A zone in use cannot be deleted.
- "Outro local de partida": locality/postcode → Nominatim (button press only, cached, no autocomplete, OSM credit shown) → OSRM road km, else straight line × 1,3; added as a zone marked "calculada", editable in Fatores. No API keys.
- Pre-loaded factors, zones, sources ("a confirmar" years) and the Evento example are exactly as in spec "Logic and Calculations" and "Data Architecture".
- "Adicionar 50 participantes de exemplo" uses a fixed seed and the mode/fuel mix in the spec; same 50 every time. "Recomeçar" resets everything after confirmation.

Out of scope — do not build:
- Upload of JuniFEUP's existing Excel workbook
- Several devices adding to one shared total (needs a database)
- AI-written report text or any AI API call
- Login, saved events or history
- Waste, materials or merchandise categories
- CSV or PDF export

## Reference Docs
Read before building the related part:
- docs/product-spec.md — views (Screen and UI Structure), full logic and factor tables, Word report structure, acceptance criteria
PROGRESS.md in the root is read at every session start per the Session Protocol.
