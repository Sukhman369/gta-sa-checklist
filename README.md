# gta-sa-checklist

A modern, interactive, reactive completion tracker for **Grand Theft Auto: San Andreas – The Definitive Edition**.

Built to replace clunky old-school wiki tables with a dark, game-inspired dashboard featuring:
- Complete **101-mission checklist** across all 6 chapters with concise 2–3 line descriptions
- Live **animated progress bar & percentage readout**
- Reactive **`MISSION PASSED / RESPECT +`** completion feedback & chapter milestone celebrations
- Separate **100% completion side-content data** (vehicle sub-missions, odd jobs, schools, races, collectibles)
- Automatic browser progress saving via `localStorage` (plus planned JSON export/import)

## Project Files (Planning & Data)

- [`data/missions.json`](data/missions.json) — Complete list of all 101 story & key progression missions with chapter, giver, type, required flags, and short descriptions.
- [`data/side-content.json`](data/side-content.json) — Side missions, schools, stadium events, races, and collectibles required for 100% completion (plus what is *not* required).
- [`docs/TECH_STACK.md`](docs/TECH_STACK.md) — Recommended tech stack and rationale (React, Vite, TypeScript, Tailwind CSS, Framer Motion, Lucide, `localStorage`).
- [`docs/DEVELOPMENT_PLAN.md`](docs/DEVELOPMENT_PLAN.md) — Visual direction, reactive feedback mechanics, planned folder structure, and phased roadmap.

## Authentic Data Sources

- [GTA Base — San Andreas Missions](https://www.gtabase.com/gta-san-andreas/missions/)
- [GTA Wiki (Fandom) — Missions in GTA San Andreas](https://gta.fandom.com/wiki/Missions_in_GTA_San_Andreas)
- [PowerPyx — Definitive Edition 100% Completion Guide](https://www.powerpyx.com/gta-san-andreas-definitive-edition-100-completion-guide-and-checklist/)
