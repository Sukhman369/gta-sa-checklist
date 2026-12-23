import { useCallback, useMemo, useRef, useState } from 'react';
import { ChapterSection } from './components/ChapterSection';
import { FilterBar, type StatusFilter } from './components/FilterBar';
import { ProgressHud } from './components/ProgressHud';
import { useProgress } from './hooks/useProgress';
import type { ChapterId } from './types/mission';

const ALL_EXPANDED: Record<ChapterId, boolean> = {
  'los-santos': true,
  countryside: true,
  'san-fierro': true,
  desert: true,
  'las-venturas': true,
  'return-to-los-santos': true,
};

const ALL_COLLAPSED: Record<ChapterId, boolean> = {
  'los-santos': false,
  countryside: false,
  'san-fierro': false,
  desert: false,
  'las-venturas': false,
  'return-to-los-santos': false,
};

function App() {
  const { missions, completedMissionSet, stats, toggleMission } = useProgress();
  const [expandedChapters, setExpandedChapters] = useState<Record<ChapterId, boolean>>(ALL_EXPANDED);
  const [highlightedMissionId, setHighlightedMissionId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [storyOnly, setStoryOnly] = useState(false);
  const highlightTimerRef = useRef<number | null>(null);

  const filteredMissions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return missions.filter((mission) => {
      if (storyOnly && !mission.requiredForStory) return false;
      const isDone = completedMissionSet.has(mission.id);
      if (statusFilter === 'completed' && !isDone) return false;
      if (statusFilter === 'remaining' && isDone) return false;
      if (!q) return true;
      return (
        mission.title.toLowerCase().includes(q) ||
        mission.giver.toLowerCase().includes(q) ||
        mission.description.toLowerCase().includes(q) ||
        String(mission.order).includes(q)
      );
    });
  }, [missions, completedMissionSet, searchQuery, statusFilter, storyOnly]);

  const allExpanded = useMemo(
    () => Object.values(expandedChapters).every(Boolean),
    [expandedChapters]
  );

  const toggleExpand = useCallback((chapterId: ChapterId) => {
    setExpandedChapters((prev) => ({ ...prev, [chapterId]: !prev[chapterId] }));
  }, []);

  const handleToggleExpandAll = useCallback(() => {
    setExpandedChapters(allExpanded ? ALL_COLLAPSED : ALL_EXPANDED);
  }, [allExpanded]);

  const handleJumpToChapter = useCallback((chapterId: ChapterId) => {
    setExpandedChapters((prev) => ({ ...prev, [chapterId]: true }));
    window.setTimeout(() => {
      document.getElementById(`chapter-${chapterId}`)?.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      });
    }, 60);
  }, []);

  const handleJumpToMission = useCallback(
    (missionId: string) => {
      const target = missions.find((m) => m.id === missionId);
      if (!target) return;

      setSearchQuery('');
      setStatusFilter('all');
      setStoryOnly(false);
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

  const resetFilters = useCallback(() => {
    setSearchQuery('');
    setStatusFilter('all');
    setStoryOnly(false);
  }, []);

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
        <FilterBar
          searchQuery={searchQuery}
          statusFilter={statusFilter}
          storyOnly={storyOnly}
          byChapter={stats.byChapter}
          visibleCount={filteredMissions.length}
          totalCount={stats.total}
          allExpanded={allExpanded}
          onSearchChange={setSearchQuery}
          onStatusChange={setStatusFilter}
          onStoryOnlyToggle={() => setStoryOnly((prev) => !prev)}
          onJumpToChapter={handleJumpToChapter}
          onToggleExpandAll={handleToggleExpandAll}
        />

        {filteredMissions.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border bg-surface/50 px-6 py-14 text-center">
            <p className="font-display text-2xl font-bold uppercase tracking-wide text-ink">
              No matching missions
            </p>
            <p className="mt-1 text-sm text-muted">
              Try adjusting your search or clearing the active filters.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="mt-4 rounded-lg bg-grove px-4 py-2 text-xs font-semibold text-bg transition hover:bg-grove-bright cursor-pointer"
            >
              Reset filters
            </button>
          </div>
        ) : (
          stats.byChapter.map((stat) => {
            const chapterMissions = filteredMissions.filter((m) => m.chapter === stat.chapter.id);
            if (chapterMissions.length === 0) return null;
            return (
              <ChapterSection
                key={stat.chapter.id}
                stat={stat}
                missions={chapterMissions}
                completedMissionSet={completedMissionSet}
                nextMissionId={stats.nextMission?.id ?? null}
                highlightedMissionId={highlightedMissionId}
                isExpanded={searchQuery.trim().length > 0 ? true : expandedChapters[stat.chapter.id]}
                onToggleExpand={() => toggleExpand(stat.chapter.id)}
                onToggleMission={toggleMission}
              />
            );
          })
        )}
      </main>
    </div>
  );
}

export default App;
