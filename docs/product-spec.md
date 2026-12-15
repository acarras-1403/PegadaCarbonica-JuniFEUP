# Product Spec — Pegada Carbónica · JuniFEUP

**Version:** 1.1
**Date:** 14 December 2026
**Author:** Andrea Carrascosa
**Status:** Confirmed
> The Tool Architect sets this to **Confirmed** when the builder confirms the Phase 10 summary. The Project Governor will not accept a spec in any other status.

---

## Section 1 — Tool Summary

**Tool name:** Pegada Carbónica · JuniFEUP

**What it does:** A live, phone-first web app that calculates the carbon footprint of a JuniFEUP event while it happens. One person registers each attendee's travel, the organiser enters food portions and venue electricity, and a dashboard and a downloadable Word report section update instantly.

**Who uses it:** One JuniFEUP member (a student at the Junior Enterprise of FEUP, Porto) on her phone, during the carbon footprint training on 15 December 2026. She asks the other attendees in the room how they travelled and enters their answers while sharing her phone screen on Zoom. Andrea Carrascosa, the trainer, presents remotely and narrates. The app interface is in European Portuguese (PT-PT).

**Why it exists:** JuniFEUP currently calculates event footprints in an Excel workbook fed by a survey sent weeks after each event, which gave 7 answers out of 53 participants for their Alumni event. This tool shows them that, with AI, they can build a live tool that replaces all three parts of that workbook (data collection, emission factor table, calculation and dashboard), collects travel data at registration, keeps factors traceable and produces the report section automatically.

**Build status:** First build — no prior version. It replaces the logic of JuniFEUP's Excel workbook "Evento Alumni 25/26 – Cálculo da Pegada Carbónica", using its factor table and zone table as starting values.

---

## Section 2 — Classification

### Data Model

**Decision:** D2

| Label | What it means | This tool? |
|-------|--------------|-----------|
| D1 — Hardcoded | All data is written into the code by the developer. Users cannot input anything that persists. The tool displays what the developer put in. | No |
| D2 — Session | Data enters the tool during use and disappears when the tab closes. No database. Covers both uploaded files and form inputs. | Yes |
| D3 — Persisted | Data is written to a database and survives after the session ends. Supabase is required. | No |

**Reason:** One person enters all registrations, organiser data and factor edits on a single device during a live demo, and nothing needs to exist after the tab closes.

**D3 is triggered if any of the following are true — check all that apply:**
- [ ] Data must be retrievable after the session ends
- [ ] Multiple sessions contribute to the same dataset
- [ ] An audit trail or history is needed
- [ ] Data submitted by one person must be visible to another
- [ ] Results must be accessible via a URL after the session ends
- [ ] Files uploaded by users must be stored and retrievable later

---

### Access Model

**Decision:** A1

| Label | What it means | This tool? |
|-------|--------------|-----------|
| A1 — Public | Anyone with the URL can use it. No login, no account required. | Yes |
| A2 — Authentication | Users must log in. All logged-in users see the same thing and have the same permissions. | No |
| A3 — Authorization | Users must log in and have different roles. Different roles see different data or have different permissions. | No |

**Reason:** It is a demonstration tool opened from a shared link; it stores nothing and holds no personal data, so there is nothing to protect behind a login.

> **Promotion rule:** Auth requires a database. If the access model is A2 or A3, the data model is D3 — even when all displayed content is fixed. D1/D2 combined with A2/A3 are not valid classifications; they resolve to D3.

---

### If Access Model is A2 — complete both questions

N/A — access model is A1.

---

### If Access Model is A3 — define all roles

N/A — access model is A1.

---

### Tier

**Tier:** 1

| Tier | D+A combination | Stack | Deployment |
|------|----------------|-------|------------|
| 1 | D1+A1 or D2+A1 | Netlify only | Netlify |
| 2 | D3+A1 | Netlify + Supabase (no auth) | Netlify |
| 3 | D3+A2 or D3+A3 | Netlify + Supabase (auth + RLS) | Netlify |

---

### Standalone or Stack

**This tool is:** Standalone — it does not share a database with any other tool.

---

## Section 3 — Arms

> **Document search and AI knowledge bases are outside this framework version.** Not requested for this tool.

---

### AI API Arm

**Active:** No

The tool is built with AI; it does not call an AI model at runtime. All report text is generated from fixed templates filled with the calculated numbers (see Section 9).

---

### Export Arm

**Active:** Yes

| Detail | Answer |
|--------|--------|
| Format | Word (.docx), generated in the browser (for example with the `docx` npm library). No CSV, no PDF. |
| What is exported | The "Impacto Ambiental — Pegada Carbónica" section of a JuniFEUP event report, in PT-PT, filled with the current session's event details, results and factors. It follows the descriptive structure of JuniFEUP's current sustainability report, improved with boundary, factor sources and data quality. |
| Design intent | **Neutral formatting, not Andrea's brand** (it goes into JuniFEUP's own report). A4 portrait, 2.5 cm margins, Calibri or Arial 11 pt body, black headings (Heading 1 at 16 pt, Heading 2 at 13 pt), simple tables with a light grey header row and thin borders, no logos, no colours. Numbers rounded: totals to the nearest kg (or one decimal under 10 kg), per participant to one decimal, percentages to whole numbers. Comma as decimal separator (PT-PT). |

**Report structure (PT-PT headings, in this order):**

1. **Impacto Ambiental — Pegada Carbónica** (Heading 1)
2. **Introdução** — 2–3 sentences: the event (name, date, place, number of participants) and why JuniFEUP measures its footprint.
3. **Âmbito e limites** — what is included (participants' travel to and from the event, food and drink, venue electricity) and what is excluded (waste, materials and merchandise, heating and cooling unless included in the kWh, organisers' logistics trips). Fixed text; the included list reflects which categories have data.
4. **Metodologia** — GHG Protocol logic (activity data × emission factor); travel collected at registration; car factors per vehicle-km divided by occupants, public transport per passenger-km; round trip counted; extrapolation from respondents to all participants. Followed by a table of the emission factors actually used, with columns Categoria, Fator, Unidade, Fonte, Ano.
5. **Resultados** — table by category (Transportes, Alimentação e bebidas, Energia, Total) with kg CO₂e and % of total; a sentence with kg CO₂e per participant; a second table with transport by mode (kg CO₂e and number of respondents).
6. **Qualidade dos dados** — respondents ÷ participants (coverage %); which values are measured (registration answers, kWh) and which are estimated (zone distances, extrapolation); any factor with year "a confirmar".
7. **Conclusões e recomendações** — templated sentences: the largest category and its share; one recommendation per category with data (e.g. transport largest → promote metro and car-sharing; food → vegetarian or local options; coverage under 80% → make travel questions compulsory at registration).

File name: `pegada-carbonica-[event-name-slug]-[yyyy-mm-dd].docx`.

---

### Email Arm

**Active:** No

---

### Scheduled Automation Arm

**Active:** No

---

## Section 4 — Stack and Deployment

### All Tiers

| Detail | Answer |
|--------|--------|
| Frontend framework | React + Vite + Tailwind |
| Deployment target | Netlify (all tiers) |
| Netlify MCP | Active — Netlify is connected via Claude Desktop Connectors. Claude Code will create the site, set environment variables (none needed for this tool), and deploy automatically. |
| Netlify site name | `pegadacarbonica-junifeup` |
| GitHub repo name | `pegadacarbonica-junifeup` (being created by the builder; link to be shared) |

**GitHub — pre-build requirement for all Tier 1, 2, and 3 tools:**
The user creates the GitHub repo before the first Claude Code session. The product-spec.md, CLAUDE.md, and PROGRESS.md must be uploaded to the repo root before Claude Code opens. Claude Code assumes the repo exists, commits changes regularly, and pushes to main. It does not create or configure the repo.

**Deadline:** the tool must be live and tested on a phone before the training on 15 December 2026.

---

### CONDITIONAL: Supabase project — only complete if Tier 2 or Tier 3

N/A — Tier 1, no database.

---

### CONDITIONAL: Only complete if this tool is part of a stack

N/A — standalone tool.

---

## Section 5 — Data Architecture

### CONDITIONAL: Only complete if Data Model is D3

N/A — D2. All data lives in the browser's memory (React state) for the session only. Do not use a database. Do not use localStorage: closing or reloading the tab resets the tool, which is the intended behaviour for the demo.

**Session data the app holds (for reference, not a schema):**

| Item | Who provides it | Required? |
|------|----------------|-----------|
| Event name, date, place, number of participants | Organiser (pre-filled with JuniFEUP's Alumni event as an editable example: "Evento Alumni 2026", 23/05/2026, "Workin (Edifício Transparente), Porto", 53) | Yes |
| Attendee registrations: zone, outbound mode, fuel, people in car, same way back, return mode, return fuel, return people in car | Person entering on behalf of each attendee | Zone and outbound mode required; car fields required when mode is car |
| Food and drink portions bought (13 items) | Organiser | No (default 0) |
| Venue electricity in kWh | Organiser | No (default 0) |
| Emission factor table (editable) | Pre-loaded; editable in the session | Yes |
| Zone table (editable, can add zones) | Pre-loaded; editable in the session | Yes |

No names, emails or any identifying information are collected.

---

## Section 6 — Access and Permissions

### CONDITIONAL: Only complete if Access Model is A2 or A3

N/A — access model is A1.

---

## Section 7 — GDPR

N/A — this section is mandatory only for D3 tools; this tool is D2 and collects no personal data (travel answers only, no names).

---

## Section 8 — Screen and UI Structure

**Global layout:** one page, **phone-first** (designed for a 390 px wide screen, then scales to laptop). Interface language PT-PT. A sticky top bar with the tool name and the live total ("Total: 158,7 kg CO₂e"), and a bottom tab bar (or top tabs on desktop) switching between the views below. Large tap targets (min 44 px), readable when the phone screen is shared on Zoom (body text min 16 px, key numbers large).

### 1. Evento

- **Purpose:** Set the event the footprint belongs to.
- **What is visible:** fields Nome do evento, Data, Local, Número de participantes (pre-filled with the Alumni event example); short line explaining that participants is used to extrapolate travel.
- **User actions:** edit any field.
- **What happens next:** the dashboard, coverage % and report use these values immediately.

### 2. Registo (attendee registration)

- **Purpose:** Register one attendee's travel in under 20 seconds.
- **What is visible:**
  - Zona de partida — dropdown from the zone table, showing km (e.g. "Boavista · 4,5 km").
  - Como vens? — large option buttons: A pé, Bicicleta, Metro, Autocarro, Comboio, Mota, Carro.
  - If Carro: Combustível — Gasolina, Gasóleo, Híbrido, Elétrico, Não sei; Quantas pessoas no carro? — stepper 1–5, default 1.
  - Regressas da mesma forma? — Sim / Não. If Não: the same mode question (and car questions if Carro) for the return.
  - Button "Registar".
  - Below the form: counter "X participantes registados" and the last 5 registrations as compact rows (zone, mode, kg CO₂e) with a delete icon each.
  - Secondary buttons: "Adicionar 50 participantes de exemplo" and "Recomeçar" (with a confirmation step).
- **User actions:** fill and register; delete a registration; add sample attendees; reset everything.
- **What happens next:** on "Registar" the form clears for the next person, a short confirmation shows that attendee's kg CO₂e, and the total in the top bar updates with a brief highlight.

### 3. Organizador

- **Purpose:** Enter what the organiser knows from purchases and the venue.
- **What is visible:** a list of the 13 food and drink items with a number input each (porções compradas), and one field "Eletricidade do espaço (kWh)". A button "Preencher exemplo" fills illustrative quantities (e.g. 40 pastelaria doce, 30 salgados, 20 fatias de bolo, 60 águas) so the demo is never empty.
- **User actions:** edit quantities and kWh; fill the example.
- **What happens next:** food and energy totals update live.

### 4. Fatores e zonas

- **Purpose:** Show that every number is traceable and easy to update.
- **What is visible:** the emission factor table (Categoria, Subcategoria, Fator, Unidade, Fonte, Ano) and the zone table (Zona, km), both editable inline; "Adicionar zona" button; a note that car factors are per vehicle-km and divided by people in the car. Rows whose Ano is "a confirmar" are visibly flagged.
- **User actions:** edit any factor, source, year or km; add a zone.
- **What happens next:** all results recalculate immediately with the edited values.

### 5. Painel (dashboard)

- **Purpose:** Show the event's footprint live.
- **What is visible:**
  - Big numbers: Total (kg CO₂e), Por participante (kg CO₂e), Cobertura (respondentes ÷ participantes, %).
  - Bar chart by category: Transportes, Alimentação e bebidas, Energia, each with kg and %.
  - Transport by mode: horizontal bars per mode with kg and number of respondents.
  - A data quality line, e.g. "Transportes estimados a partir de 12 de 53 participantes (23%)."
- **User actions:** view only.
- **What happens next:** updates on every registration or edit.

### 6. Relatório

- **Purpose:** Produce the report section.
- **What is visible:** a short preview of the report headings and key numbers; button "Descarregar relatório (Word)".
- **User actions:** download the .docx.
- **What happens next:** the browser downloads the file described in Section 3, Export arm.

---

## Section 9 — Logic and Calculations

**What is calculated or scored:** the event's carbon footprint in kg CO₂e, by category, by transport mode and per participant.

**Inputs:** registrations (zone, modes, fuels, occupants), event participants, food portions, venue kWh, factor table, zone table.

**Formula or rules:**

1. **Distance:** d = km of the selected zone (one way).
2. **Emissions of one leg:**
   - Carro: d × factor(fuel) ÷ people in car. Fuel factors (kg CO₂e per vehicle-km): Gasolina 0,20; Gasóleo 0,19; Híbrido 0,14; Elétrico 0,06; Não sei 0,195.
   - Metro 0,027; Comboio 0,035; Autocarro 0,104 (kg CO₂e per passenger-km): d × factor.
   - Mota 0,12 (kg CO₂e per km, treated as one person): d × factor.
   - A pé, Bicicleta: 0.
3. **Per respondent:** outbound leg + return leg (return uses the outbound answers when "Regressas da mesma forma?" = Sim).
4. **Transport total:** if respondents ≥ participants, sum of all respondents; otherwise (average per respondent) × participants. Coverage = respondents ÷ participants.
5. **Transport by mode:** each respondent's emissions are assigned to their outbound mode (and the return to the return mode); the by-mode view shows the sum for respondents scaled by the same extrapolation factor, so modes add up to the transport total.
6. **Food and drink:** Σ (portions × factor per portion). Factors (kg CO₂e per portion): Croissant simples 0,18; Pastelaria doce/recheada 0,23; Pastel de nata 0,18; Bolo (fatia) 0,30; Broa de mel 0,15; Salgado 0,18; Porção de batatas (150 g) 0,30; Pão com chouriço 0,45; Bôla de carne (fatia) 0,25; Garrafa de água (0,33 L) 0,11; Água das Pedras (0,33 L) 0,16; Refrigerante (0,33 L) 0,18; Sangria (copo 200 mL) 0,25.
7. **Energy:** kWh × 0,156 kg CO₂e/kWh.
8. **Total** = transport + food and drink + energy. **Per participant** = total ÷ participants.

**Pre-loaded factor sources (Fonte / Ano):** transport walk, bike, metro, train, bus and motorbike: "DEFRA UK" / "a confirmar"; car fuels and electricity: "APA (Agência Portuguesa do Ambiente)" / "a confirmar"; food and drinks: "Tabela de Fatores de Emissão JuniFEUP" / "a confirmar". These are JuniFEUP's own values; the "a confirmar" flag is deliberate, to show the gap in the demo.

**Pre-loaded zones (km one way, to Workin, Porto):** Boavista 4,5; Aldoar 2,5; Matosinhos 3,5; Vila Nova de Gaia 11; Maia 15; Asprela 10.

**Sample attendees ("Adicionar 50 participantes de exemplo"):** adds 50 registrations generated with a fixed seed (same result every time): zones evenly spread; outbound modes about 35% Metro, 10% Autocarro, 5% Comboio, 5% A pé, 5% Bicicleta, 40% Carro; car fuels about 50% Gasolina, 30% Gasóleo, 15% Híbrido, 5% Elétrico; people in car 1–3; 80% same way back, the rest return by Metro. If the event's participants are fewer than the new number of respondents, raise participants to match and show a short notice.

**Output:** kg CO₂e numbers shown in PT-PT format (comma decimal), the dashboard and the .docx.

**Edge cases:**
- No registrations yet: transport shows "Sem dados" (not 0); total shows food + energy only, with a note.
- Car selected but fuel missing: block "Registar" until chosen; "Não sei" is allowed (0,195).
- People in car empty or 0: treat as 1.
- Participants empty or 0: per participant and coverage show "—"; transport uses the respondents' sum.
- A factor edited to an empty or non-numeric value: show the field in error and keep the last valid value in calculations; never silently use 0.
- Deleting a zone that is in use: not allowed; show a message.

---

## Section 10 — Brand and Visual Direction

**Brand reference:** No brand skill file — Andrea Carrascosa's brand, described below. Applies to the app only; the Word report is neutral (Section 3).

- **Primary colour:** Granate #7A1F2B (headings, primary buttons, top bar).
- **Secondary colour:** Cream #F5EFE6 (backgrounds, cards); Sage #A9B59A (accent on granate only); Olive #4E5C3F / Olive-dark #3A4530 (accents on light backgrounds, chart bars); Sand #C9B79C (secondary background); text Tinta #231B1D, Tinta-soft #4A3F41. No bright "eco" greens.
- **Font:** Fraunces (headings and big numbers, start at weight 600) and Work Sans (everything factual), both from Google Fonts.
- **Logo:** Andrea's target mark (three concentric circles: outer ring granate, middle ring olive, solid granate centre on light backgrounds) can be drawn as a small inline SVG next to the tool name; not essential. JuniFEUP's logo is not used.

**Visual feel:** Clean and minimal, earth tones, generous spacing, big readable numbers for screen sharing on a phone. Light mode (cream background, granate headings, tinta body text). Contrast: text at least 4.5:1; never sage text on cream.

**Reference or inspiration:** Andrea's training deck and proposal (cream backgrounds, granate serif headings, olive numbered circles).

---

## Section 11 — API and Credentials

| Service | What it does in this tool | Key required | Where key is stored |
|---------|--------------------------|-------------|-------------------|
| Netlify | Hosting and deployment | No key in the project (connected via Claude Desktop Connectors) | N/A |

No other external services. No AI API, no Resend, no Supabase.

> **Security rule — no exceptions:** No API key, token, password, or credential may appear in any HTML file, any JavaScript file, or any file committed to GitHub. Key storage follows function placement: keys used by Netlify Functions and the frontend are stored as **Netlify environment variables**; keys used by Supabase Edge Functions (database-triggered arms) are stored as **Supabase Edge Function secrets** — Edge Functions cannot read Netlify environment variables. Claude Code must enforce this regardless of tier or context.

**Credentials readiness — filled during the architect interview for every active arm:**

| Credential | Status | Where to get it |
|-----------|--------|----------------|
| None required | — | — |

---

## Section 12 — Out of Scope — Phase 2

| Deferred feature | Reason it is deferred |
|-----------------|----------------------|
| Uploading JuniFEUP's existing Excel workbook | Not needed for the demo; the point is a new, easier process |
| Several phones adding to one shared total | Needs a database (Tier 2); not realistic to build and test before 15 Dec |
| Distance from a typed postcode | Needs a maps or routing service; zone dropdown is enough for the demo |
| AI-written report text | Needs an API key and adds a cost per click; fixed templates are enough |
| Login, saved events and history | Needs a database; nothing must persist for the demo |
| Waste, materials and merchandise categories | Not in JuniFEUP's current calculation; listed as excluded in the report boundary |
| CSV or PDF export | Word is what JuniFEUP uses for its report |

---

## Section 13 — Acceptance Criteria

| # | What to verify | Expected result | Done? |
|---|---------------|-----------------|-------|
| 1 | App loads on a phone (390 px wide) and on a laptop | All six views reachable; no horizontal scrolling; text readable; PT-PT throughout | [ ] |
| 2 | Evento view pre-filled | Alumni event example values shown and editable; changes reflect in the dashboard | [ ] |
| 3 | Register a petrol car attendee from Boavista, 2 people, same way back | Attendee emissions = 4,5 × 0,20 ÷ 2 × 2 = 0,9 kg CO₂e | [ ] |
| 4 | Register a metro attendee from Maia, return by bus | 15 × 0,027 + 15 × 0,104 = 1,965 kg CO₂e (shown as ≈ 2,0) | [ ] |
| 5 | Car with fuel not chosen | "Registar" blocked until a fuel (or "Não sei") is chosen | [ ] |
| 6 | Extrapolation: 2 respondents with average 1,4325 kg, 53 participants | Transport = 1,4325 × 53 ≈ 75,9 kg; coverage 4% | [ ] |
| 7 | Organizador: "Preencher exemplo", kWh = 10,75 | Food total = Σ portions × factors; energy = 1,677 ≈ 1,7 kg | [ ] |
| 8 | Edit the Gasolina factor to 0,18 | All results recalculate immediately | [ ] |
| 9 | Enter a non-numeric factor | Field shows an error; calculations keep the last valid value (no silent zero) | [ ] |
| 10 | "Adicionar 50 participantes de exemplo" twice in two fresh sessions | Same 50 registrations both times (fixed seed); dashboard and coverage update | [ ] |
| 11 | "Recomeçar" | After confirmation, all registrations, organiser inputs and edits reset to the pre-loaded state | [ ] |
| 12 | No registrations | Transport shows "Sem dados", not 0 | [ ] |
| 13 | Painel | Total, per participant, coverage, category bars and transport-by-mode bars all match the calculation; modes add up to the transport total | [ ] |
| 14 | Download Word | .docx opens in Word and Google Docs; contains the 7 sections of Section 3 in PT-PT, neutral formatting, factor table with sources and years, numbers matching the dashboard | [ ] |
| 15 | No personal data | No field asks for a name, email or any identifier | [ ] |
| 16 | Deployed | Live at the Netlify site `pegadacarbonica-junifeup` and loads correctly on desktop and mobile | [ ] |

---

## Section 14 — Build Path

**This tool's tier:** Tier 1

---

### Pre-build steps — complete these before opening Claude Code

- [x] Tool Architect skill — interview complete, this spec is written and confirmed by the builder
- [ ] Project Governor skill — CLAUDE.md and PROGRESS.md produced from this spec
- [ ] GitHub repo created by the builder (`pegadacarbonica-junifeup`)
- [ ] product-spec.md uploaded to the GitHub repo root
- [ ] CLAUDE.md uploaded to the GitHub repo root
- [ ] PROGRESS.md uploaded to the GitHub repo root
- [ ] Brand skill file uploaded to the GitHub repo root (if applicable) — not applicable; brand described in Section 10
- [ ] Netlify connected to the GitHub repo (skip if Netlify MCP is active) — skipped, Netlify MCP active
- [x] All credentials identified and ready to enter as environment variables — none required

> Claude Code organizes these files into the correct folder structure (docs/, .claude/skills/) automatically at the start of the first session.

---

### Tier 1 — build session

- [ ] Open Claude Code in the project folder (GitHub repo connected to Netlify)
- [ ] Claude Code runs First Session Setup: creates docs/, moves reference files, installs brand skill if provided
- [ ] Claude Code reads product-spec.md, CLAUDE.md, and PROGRESS.md
- [ ] Claude Code builds the tool
- [ ] Test locally before deploying, including on a phone-sized viewport
- [ ] **If Netlify MCP active:** Claude Code sets environment variables and deploys automatically
- [ ] **If Netlify MCP not active:** push to main → Netlify deploys, then add environment variables manually in the Netlify dashboard

---

## Section 15 — Open Questions

| Question | Who answers it | Blocking? |
|----------|---------------|-----------|
| GitHub repo URL and Netlify project link | Builder | No — names are fixed (`pegadacarbonica-junifeup`); links can be added during the build |
| Years for the pre-loaded factors (shown as "a confirmar") | Builder / JuniFEUP | No — deliberately left as "a confirmar" for the demo |
| Example food quantities for "Preencher exemplo" | Claude Code (use the illustrative values in Section 8) | No |

---

## Section 16 — Tool Version History

| Version | Date | What changed in the tool |
|---------|------|--------------------------|
| v1.0 | 14 December 2026 | Initial build |
| v1.1 | 15 December 2026 | Registo: "Outro local de partida" — typed locality or postcode, one-way distance to the venue calculated (OpenStreetMap Nominatim + OSRM, fallback straight line × 1,3) and added as an editable zone. Moved out of "Out of scope". |

---

*This spec is written for Claude Code. It assumes zero prior context. Every decision, rule, and requirement must be explicit enough that the builder can hand this document to Claude Code without a single verbal explanation.*
