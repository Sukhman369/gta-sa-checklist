import { CheckCircle2, MapPin } from 'lucide-react';
import missionsData from '../data/missions.json';

function App() {
  const totalMissions = missionsData.missions.length;
  const totalChapters = missionsData.chapters.length;

  return (
    <div className="min-h-screen flex items-center justify-center p-6">
      <main className="max-w-xl w-full rounded-2xl border border-border bg-surface/90 p-8 shadow-2xl shadow-black/40 backdrop-blur">
        <div className="inline-flex items-center gap-2 rounded-full border border-grove/30 bg-grove/10 px-3 py-1 text-xs font-medium uppercase tracking-wider text-grove-bright">
          <CheckCircle2 className="h-3.5 w-3.5" />
          Step 1 — Scaffold Ready
        </div>

        <h1 className="mt-4 font-display text-5xl font-extrabold uppercase tracking-tight text-ink">
          San Andreas <span className="text-grove">Checklist</span>
        </h1>

        <p className="mt-3 text-sm leading-relaxed text-muted">
          Vite, React 19, TypeScript, Tailwind CSS v4, Framer Motion, Lucide Icons, and{' '}
          <code className="rounded bg-surface-elevated px-1.5 py-0.5 text-ink">
            canvas-confetti
          </code>{' '}
          are installed and configured with the dark Los Santos Dusk theme.
        </p>

        <div className="mt-6 grid grid-cols-2 gap-3">
          <div className="rounded-xl border border-border bg-surface-elevated p-4">
            <div className="flex items-center gap-2 text-xs text-muted">
              <MapPin className="h-3.5 w-3.5 text-grove" />
              Chapters Loaded
            </div>
            <div className="mt-1 font-display text-3xl font-bold text-ink">{totalChapters}</div>
          </div>
          <div className="rounded-xl border border-border bg-surface-elevated p-4">
            <div className="flex items-center gap-2 text-xs text-muted">
              <CheckCircle2 className="h-3.5 w-3.5 text-grove" />
              Missions Loaded
            </div>
            <div className="mt-1 font-display text-3xl font-bold text-ink">{totalMissions}</div>
          </div>
        </div>

        <p className="mt-6 text-xs text-muted">
          Next step: TypeScript data types &amp; <code className="text-ink">useProgress</code>{' '}
          hook with <code className="text-ink">localStorage</code> persistence.
        </p>
      </main>
    </div>
  );
}

export default App;
