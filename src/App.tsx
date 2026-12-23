import { useCallback, useRef, useState } from 'react';
import { ChapterSection } from './components/ChapterSection';
import { ProgressHud } from './components/ProgressHud';
import { useProgress } from './hooks/useProgress';
import type { ChapterId } from './types/mission';

function App() {
  const { missions, completedMissionSet, stats, toggleMission } = useProgress();
  const [expandedChapters, setExpandedChapters] = useState<Record<ChapterId, boolean>>({
    'los-santos': true,
    countryside: true,
    'san-fierro': true,
    desert: true,
    'las-venturas': true,
    'return-to-los-santos': true,
  });
  const [highlightedMissionId, setHighlightedMissionId] = useState<string | null>(null);
  const highlightTimerRef = useRef<number | null>(null);

  const toggleExpand = useCallback((chapterId: ChapterId) => {
    setExpandedChapters((prev) => ({ ...prev, [chapterId]: !prev[chapterId] }));
  }, []);

  const handleJumpToMission = useCallback(
    (missionId: string) => {
      const target = missions.find((m) => m.id === missionId);
      if (!target) return;

      setExpandedChapters((prev) => ({ ...prev, [target.chapter]: true }));
      setHighlightedMissionId(missionId);

      window.setTimeout(() => {
        const el = document.getElementById(`mission-${missionId}`);
        el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, 120);

      if (highlightTimerRef.current) {
        window.clearTimeout(highlightTimerRef.current);
      }
      highlightTimerRef.current = window.setTimeout(() => {
        setHighlightedMissionId(null);
      }, 1800);
    },
    [missions]
  );

  return (
    <div className="min-h-screen pb-20">
      <ProgressHud
        completed={stats.completed}
        total={stats.total}
        percent={stats.percent}
        storyCompleted={stats.storyCompleted}
        storyTotal={stats.storyTotal}
        byChapter={stats.byChapter}
        nextMission={stats.nextMission}
        onJumpToMission={handleJumpToMission}
      />

      <main className="mx-auto max-w-5xl space-y-5 px-4 py-6 sm:px-6">
        {stats.byChapter.map((stat) => {
          const chapterMissions = missions.filter((m) => m.chapter === stat.chapter.id);
          return (
            <ChapterSection
              key={stat.chapter.id}
              stat={stat}
              missions={chapterMissions}
              completedMissionSet={completedMissionSet}
              nextMissionId={stats.nextMission?.id ?? null}
              highlightedMissionId={highlightedMissionId}
              isExpanded={expandedChapters[stat.chapter.id]}
              onToggleExpand={() => toggleExpand(stat.chapter.id)}
              onToggleMission={toggleMission}
            />
          );
        })}
      </main>
    </div>
  );
}

export default App;
