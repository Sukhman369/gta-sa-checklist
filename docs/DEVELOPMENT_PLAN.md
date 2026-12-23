# Development Plan & Design Blueprint

Old-school GTA guide sites read like giant 2005 wiki tables. This project turns **Grand Theft Auto: San Andreas – The Definitive Edition** tracking into a modern, dark, reactive dashboard that actually *feels* rewarding every time you clear a mission.

---

## 1. Visual & UX Direction

- **Theme**: Dark "Los Santos Dusk" UI (`#0a0d0b` / `#111613` surfaces) with crisp borders and dynamic per-chapter accent colors:
  - Los Santos — Grove Green (`#22c55e`)
  - The Countryside — Amber Gold (`#eab308`)
  - San Fierro — Bay Cyan (`#38bdf8`)
  - The Desert — Sunset Orange (`#f97316`)
  - Las Venturas — Neon Pink (`#ec4899`)
  - Return to Los Santos — Crimson (`#ef4444`)
- **Typography**: Bold condensed headings for chapter titles & percentage readouts, paired with clean, readable body copy for the 2–3 line mission descriptions.
- **Layout**:
  1. **Sticky Completion HUD** at the top: overall completion percentage (`0% → 100%`), animated segmented/glowing progress bar, completed count (`X / 101`), and a **"Next Up"** shortcut button that jumps straight to your next uncompleted mission.
  2. **Chapter Navigator & Filters**: quick chapter pills, search bar (by title or giver), and filter chips (`All`, `Incomplete`, `Completed`, `Story Only`, `Optional / 100%`).
  3. **Interactive Mission Cards**: each card shows order `#`, mission title, mission giver badge, type pill (`Story` / `Heist` / `Asset` / `School` / `Cutscene`), concise 2–3 line description, and a tactile completion toggle.

---

## 2. Reactive Feedback ("Feel-Good" Completion Mechanics)

When a user clicks **Mark Completed**:
- The card smoothly shifts to a completed state with a glowing green accent bar and animated checkmark.
- The **sticky progress bar** springs forward smoothly, and the percentage counter ticks up numerically.
- A stylized mini-banner flashes briefly at the top/bottom: **`MISSION PASSED` · `RESPECT +`** (non-blocking, auto-dismissing so rapid clicking stays snappy).
- **Chapter Milestones**: finishing the last mission in a chapter triggers a small confetti burst and marks the chapter badge as **Cleared**.
- **Global Milestones**: special celebratory banner at `25%`, `50%`, `75%`, and `100%` completion.
- **Undo-Friendly**: clicking a completed mission toggles it back cleanly with zero friction.

---

## 3. Planned Folder Structure

```text
gta-sa-checklist/
├── data/
│   ├── missions.json          # 101 story & key progression missions (ready)
│   └── side-content.json      # 100% side missions, schools, collectibles (ready)
├── docs/
│   ├── TECH_STACK.md          # Stack choices & rationale (ready)
│   └── DEVELOPMENT_PLAN.md    # This roadmap (ready)
├── src/                       # To be created when development begins
│   ├── components/
│   │   ├── ProgressHud.tsx    # Sticky top bar, % counter, segmented bar, Next Up
│   │   ├── ChapterSection.tsx # Collapsible chapter header + mini progress bar
│   │   ├── MissionCard.tsx    # Tactile card with 2–3 line description & toggle
│   │   ├── FilterBar.tsx      # Search, chapter jump pills, status/type filters
│   │   ├── MissionToast.tsx   # "MISSION PASSED / RESPECT +" reactive toast
│   │   └── SettingsModal.tsx  # Export/import JSON save, reset progress, SFX toggle
│   ├── hooks/
│   │   └── useProgress.ts     # localStorage-backed state & computed stats
│   ├── types/
│   │   └── mission.ts         # TypeScript interfaces for JSON data
│   ├── App.tsx
│   ├── main.tsx
│   └── index.css
├── index.html
├── package.json
└── README.md
```

---

## 4. Phased Build Roadmap

### Phase 1 — Core Story Tracker (MVP)
- Scaffold project with Vite + React + TypeScript + Tailwind CSS + Framer Motion + Lucide Icons.
- Wire `data/missions.json` into typed React state persisted in `localStorage`.
- Build the sticky **Progress HUD**, chapter sections with per-chapter progress bars, and interactive **Mission Cards**.
- Implement search, status filters (`All` / `Remaining` / `Completed`), and **Story Only vs. All 101** toggle.
- Add the reactive `MISSION PASSED` toast and animated percentage bar.

### Phase 2 — 100% Completion Mode (Side Content)
- Add a second top-level tab powered by `data/side-content.json`.
- Support numeric counters for collectibles (e.g., Spray Tags `0/100`, Snapshots `0/50`, Horseshoes `0/50`, Oysters `0/50`).
- Display a separate **"Not Required for 100%"** reference box so players don't waste time on Stunt Jumps or Gold medals by mistake.
- Combine Story + Side Content into a master **True 100% Completion** meter.

### Phase 3 — Polish & Extras
- One-click **Export / Import progress (JSON)** + Reset with confirmation dialog.
- Optional **Respect SFX** toggle (muted by default).
- Keyboard shortcut (`/` to focus search) and mobile bottom-bar ergonomics.
- Deploy live to **Vercel** or **GitHub Pages** and link the live demo in `README.md`.
