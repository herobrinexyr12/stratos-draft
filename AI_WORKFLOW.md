# AI-Powered Workflow Story · Stratos Draft

> Submission for the **Best AI-Powered Workflow Story ($1,000 Bonus Prize)** at **Cloud9 x JetBrains: Sky's The Limit Hackathon**.

## 1. Objective
Build a zero-dependency, broadcast-grade League of Legends **Bo5 Hard Fearless Draft** simulator and **Macro Scouting War Room** that solves real pro-coaching spreadsheet chaos—with deterministic, unit-tested game logic and zero external API lock-in.

## 2. Iterative AI-Assisted Engineering Workflow (with JetBrains WebStorm)

### Phase 1: Domain Modeling & Decoupled Architecture
- Designed a strict separation between pure simulation logic (`src/engine/draftEngine.js`, `src/engine/analytics.js`, `src/engine/gridParser.js`) and DOM/SVG presentation (`src/main.js`, `src/ui/charts.js`).
- Used AI-assisted specification drafting to encode the exact **20-step LCS/LCK tournament Ban/Pick sequence** and **Hard Fearless cross-game lockout rules** (`Games 1–5`).

### Phase 2: Explainable Co-Pilot Math & Automated Verification
- Built an explainable multi-factor scoring model (matchup counters, ally synergy, Fearless role-depletion pinch, AD/AP damage-split balancing, flex priority, and opponent comfort denial).
- Paired every engine rule with deterministic unit tests in Node's built-in `node:test` runner (`tests/draftEngine.test.mjs`, **6/6 passing**), executed and debugged inside **JetBrains WebStorm**.

### Phase 3: Visual Verification & Tactical Upgrade Loop
- Used headless Chrome 1080p visual QA snapshots to evaluate real readability from a coach's perspective.
- Identified that text-only draft slots lacked broadcast scannability, then iteratively upgraded the UI with:
  1. Official **Riot Data Dragon** champion portraits (`v16.24.1`) with offline monogram fallbacks across all bans, picks, Co-Pilot cards, and comfort pools.
  2. A **3-Layer Summoner's Rift Tactical Map SVG** (`Jungle & Obj`, `Vision Wards`, `Swap & Dives`) so coaches can visually inspect enemy pathing and lane-swap threat windows.

### Phase 4: GRID Interoperability & Coach Dossier Export
- Implemented a client-side **GRID Series State JSON parser** (`src/engine/gridParser.js`) with 1-click sample payload ingestion and a **1-click Markdown Coach Brief** generator so scouting insights export cleanly into team prep docs.

## 3. Verification Summary
- `npm test`: **6/6 unit tests passing** (~40ms)
- Visual QA: 1920×1080 headless Chrome verification across Draft War Room, Opponent Scouting, and GRID Import tabs
- License: MIT (`LICENSE`)
