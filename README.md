# Stratos Draft · Cloud9 Bo5 Fearless Draft & Macro Scouting War Room

> **Category 2: League of Legends Macro Scouting & Draft Management System** — Built for **Cloud9 x JetBrains: Sky's The Limit Hackathon**.

## Problem Statement

Under modern **Bo5 Hard Fearless Draft** rules, every champion picked in Games 1–4 is permanently locked out for the remainder of the series. Pro coaching staffs face extreme mid-series spreadsheet chaos: tracking 20–40 locked champions across roles, recalculating opponent comfort-pool exhaustion on the fly, balancing damage profiles, and translating macro scouting tendencies into split-second Pick/Ban decisions under a 30-second draft clock.

## Solution: Stratos Draft

**Stratos Draft** is a broadcast-grade, zero-dependency League of Legends coaching war room that unifies **Bo5 Fearless Draft state management**, an **explainable real-time Coach Co-Pilot**, **SVG team-composition analytics**, and **automated Opponent Macro Scouting** with **GRID JSON feed ingestion**.

### Key Features
1. **Official 20-Step Bo5 Hard Fearless Draft Engine (`src/engine/draftEngine.js`)**:
   - Enforces the exact LCS/LCK tournament Ban/Pick order (Ban Phase 1 → Pick Phase 1 → Ban Phase 2 → Pick Phase 2).
   - Tracks all 5 games of a Bo5 series, automatically locking out previously picked champions with `🔒 G1` / `🔒 G2` badges and real-time **Fearless Pool Pressure by Role**.
   - Includes a 1-click **Bo5 Game 3 Fearless Pinch Preset** (`C9 vs TL`, 20 champions already locked) for instant evaluation.
2. **Explainable Coach Co-Pilot (`src/engine/analytics.js`)**:
   - Ranks the **Top 5 Ban/Pick Recommendations** at every draft step with projected win-probability delta (`+X.X%`) and transparent tactical reasoning: Counter Matchup, Ally Synergy, Fearless Role Pinch, Damage-Split Balancing, and Opponent Comfort Denial.
3. **Broadcast-Grade Live Composition Analytics (`src/ui/charts.js`)**:
   - **Live Win Probability Tug-of-War Bar**
   - **5-Axis Team Composition Radar SVG** (`Engage`, `Poke`, `Teamfight`, `Early`, `Scaling`) comparing Blue vs Red
   - **Early / Mid / Late Power Spike Curve SVG** highlighting objective control windows
   - **Automatic Coach Diagnostics** flagging Heavy-AD/AP vulnerability and Hard-Engage deficits
4. **Automated Opponent Macro Scouting & GRID JSON Importer (`src/engine/gridParser.js`)**:
   - Side-split win rates, objective control bars (Voidgrubs, 1st Drake, Rift Herald, 1st Baron), jungle pathing tendencies, and comfort pools cross-referenced live against active Fearless lockouts.
   - Client-side **GRID Series State JSON Importer** (with 1-click sample payload) + **1-Click Markdown Coach Brief Export**.

## Quick Start

```bash
# Run automated unit tests (Node.js 20+)
npm test

# Launch local War Room server
npm run dev
# Open http://localhost:8090
```

## License

MIT License — see [LICENSE](./LICENSE).
