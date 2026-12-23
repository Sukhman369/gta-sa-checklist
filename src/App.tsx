import { ProgressHud } from './components/ProgressHud';
import { useProgress } from './hooks/useProgress';

function App() {
  const { stats, toggleMission } = useProgress();

  return (
    <div className="min-h-screen">
      <ProgressHud
        completed={stats.completed}
        total={stats.total}
        percent={stats.percent}
        storyCompleted={stats.storyCompleted}
        storyTotal={stats.storyTotal}
        byChapter={stats.byChapter}
        nextMission={stats.nextMission}
      />

      <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
        <div className="rounded-2xl border border-border bg-surface/80 p-6">
          <p className="text-xs font-semibold uppercase tracking-wider text-grove-bright">
            Step 3 — Sticky Progress HUD Preview
          </p>
          <p className="mt-2 text-sm text-muted">
            Click the button below to test the segmented chapter progress bar and spring percentage
            animation. Chapter sections &amp; mission cards come next in Step 4.
          </p>
          {stats.nextMission && (
            <button
              type="button"
              onClick={() => toggleMission(stats.nextMission!.id)}
              className="mt-4 inline-flex items-center gap-2 rounded-lg bg-grove px-4 py-2 text-sm font-semibold text-bg transition hover:bg-grove-bright cursor-pointer"
            >
              Test Complete: #{stats.nextMission.order} {stats.nextMission.title}
            </button>
          )}
        </div>
      </main>
    </div>
  );
}

export default App;
