# Tech Stack & Rationale

This document outlines the recommended tech stack for the **GTA San Andreas Definitive Edition Completion Tracker** and *why* each piece was chosen. The goal is a fast, modern, flashy, responsive web app with zero unnecessary backend complexity.

---

## Core Stack

| Layer | Choice | Why We're Using It |
| :--- | :--- | :--- |
| **Framework** | **React 19 + Vite** | Instant dev server startup, tiny production bundle, and smooth client-side state updates when checking off missions. No server-side rendering overhead is needed for a personal interactive checklist. |
| **Language** | **TypeScript** | Enforces strict typing for `missions.json` and `side-content.json` schemas (`chapter`, `type`, `requiredForStory`, etc.), preventing bugs as we add filters, stats, and 100% completion views. |
| **Styling** | **Tailwind CSS** | Lets us rapidly craft a sharp, dark Grove-Street-inspired aesthetic with custom color tokens (per-chapter accents, subtle glass cards, neon progress glow) and responsive mobile/desktop layouts. |
| **Animations & Feedback** | **Framer Motion** | Powers the "reactive" feel when completing a mission: spring-animated progress bars, card check transitions, smooth chapter collapse/expand, and `"MISSION PASSED! +RESPECT"` toast overlays. |
| **Celebration Effects** | **canvas-confetti** *(lightweight)* | Fires subtle green/gold particle bursts on milestone hits (25%, 50%, 75%, chapter complete, 100% completion) with zero heavy dependencies. |
| **Icons** | **Lucide React** | Clean, consistent SVG icons for mission types (story, cutscene, heist, school, asset), search, filters, export/import, and audio toggle. |
| **Persistence** | **Browser `localStorage` + JSON Export/Import** | Saves progress automatically on every click with zero login or database setup. Adding one-click JSON backup/restore lets users move progress between devices safely. |
| **Hosting / Deploy** | **Vercel or GitHub Pages** | Free, automatic deploys straight from the `main` branch of this GitHub repository, with HTTPS and global CDN performance. |

---

## Why *Not* a Backend / Database (for V1)?

- The entire dataset is static (`data/missions.json` + `data/side-content.json` — under ~100 KB total).
- Keeping state in `localStorage` makes every click **instant (0 ms latency)** and even lets the app work offline after the first load.
- If you ever want cloud sync or multi-save-slot profiles across devices later, **Supabase** or **Firebase** can be plugged in without rewriting the UI.

---

## Optional Enhancements (Phase 3)

- **Web Audio API / Short SFX** (toggleable, muted by default): subtle click/success chime when marking a mission passed.
- **PWA Support (`vite-plugin-pwa`)**: installable on a phone or second monitor so you can tap missions off while playing on PC/console.
- **Fonts**: Pair a bold display font inspired by San Andreas (e.g., *Oswald* or *Barlow Condensed* / *Pricedown*-style Google Font alternative) with a clean UI font (*Inter* or *Space Grotesk*).
