import { ListChecks, Sparkles } from 'lucide-react';
import { useCallback, useMemo, useRef, useState } from 'react';
import { ChapterSection } from './components/ChapterSection';
import { FilterBar, type GiverOption, type StatusFilter } from './components/FilterBar';
import { MissionToast, type ToastPayload } from './components/MissionToast';
import { ProgressHud } from './components/ProgressHud';
import { SettingsModal } from './components/SettingsModal';
import { SideContentView } from './components/SideContentView';
import { useProgress } from './hooks/useProgress';
import type { ChapterId } from './types/mission';
import { fireChapterConfetti, fireMilestoneConfetti, playRespectChime } from './utils/feedback';

type ViewTab = 'missions' | 'side';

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
  const {
    missions,
    completedMissionSet,
    completedSideSet,
    collectibleCounts,
    sfxEnabled,
    stats,
    toggleMission,
    toggleSideItem,
    setCollectibleCount,
    setSfxEnabled,
    exportProgress,
    importProgress,
    resetProgress,
  } = useProgress();
  const [activeTab, setActiveTab] = useState<ViewTab>('missions');
  const [expandedChapters, setExpandedChapters] = useState<Record<ChapterId, boolean>>(ALL_EXPANDED);
  const [highlightedMissionId, setHighlightedMissionId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [storyOnly, setStoryOnly] = useState(false);
  const [giverFilter, setGiverFilter] = useState('all');
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [toast, setToast] = useState<ToastPayload | null>(null);
  const highlightTimerRef = useRef<number | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const toastIdRef = useRef(0);

  const handleToggleMission = useCallback(
    (missionId: string) => {
      const result = toggleMission(missionId);
      if (!result || !result.completed) return;

      playRespectChime(sfxEnabled);

      const chapterAccent = stats.byChapter.find(
        (c) => c.chapter.id === result.mission.chapter
      )?.chapter.accent;

      if (result.milestone) {
        fireMilestoneConfetti(result.milestone === 100);
      } else if (result.chapterCleared) {
        fireChapterConfetti(chapterAccent);
      }

      toastIdRef.current += 1;
      setToast({
        id: toastIdRef.current,
        title: result.mission.title,
        chapterCleared: result.chapterCleared,
        chapterName: result.chapterName,
        milestone: result.milestone,
      });

      if (toastTimerRef.current) {
        window.clearTimeout(toastTimerRef.current);
      }
      toastTimerRef.current = window.setTimeout(
        () => setToast(null),
        result.milestone || result.chapterCleared ? 3600 : 2400
      );
    },
    [toggleMission, sfxEnabled, stats.byChapter]
  );

  const givers: GiverOption[] = useMemo(() => {
    const counts = new Map<string, number>();
    for (const mission of missions) {
      counts.set(mission.giver, (counts.get(mission.giver) ?? 0) + 1);
    }
    return Array.from(counts.entries())
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
  }, [missions]);

  const filteredMissions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return missions.filter((mission) => {
      if (storyOnly && !mission.requiredForStory) return false;
      if (giverFilter !== 'all' && mission.giver !== giverFilter) return false;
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
  }, [missions, completedMissionSet, searchQuery, statusFilter, storyOnly, giverFilter]);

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

      setActiveTab('missions');
      setSearchQuery('');
      setStatusFilter('all');
      setStoryOnly(false);
      setGiverFilter('all');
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

  const handleGiverChange = useCallback((giver: string) => {
    setGiverFilter(giver);
    if (giver !== 'all') {
      setExpandedChapters(ALL_EXPANDED);
    }
  }, []);

  const handleSearchChange = useCallback((value: string) => {
    setSearchQuery(value);
    if (value.trim().length > 0) {
      setExpandedChapters(ALL_EXPANDED);
    }
  }, []);

  const resetFilters = useCallback(() => {
    setSearchQuery('');
    setStatusFilter('all');
    setStoryOnly(false);
    setGiverFilter('all');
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
        onOpenSettings={() => setSettingsOpen(true)}
      />

      <main className="mx-auto max-w-5xl space-y-5 px-4 py-6 sm:px-6">
        {/* View Switcher Tabs */}
        <div className="inline-flex rounded-xl border border-border bg-surface/80 p-1">
          <button
            type="button"
            onClick={() => setActiveTab('missions')}
            className={[
              'inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold transition cursor-pointer',
              activeTab === 'missions'
                ? 'bg-grove text-bg shadow-sm'
                : 'text-muted hover:text-ink',
            ].join(' ')}
          >
            <ListChecks className="h-4 w-4" />
            Missions ({stats.completed}/{stats.total})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('side')}
            className={[
              'inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold transition cursor-pointer',
              activeTab === 'side'
                ? 'bg-countryside text-bg shadow-sm'
                : 'text-muted hover:text-ink',
            ].join(' ')}
          >
            <Sparkles className="h-4 w-4" />
            100% Side Content
          </button>
        </div>

        {activeTab === 'side' ? (
          <SideContentView
            completedSideSet={completedSideSet}
            collectibleCounts={collectibleCounts}
            onToggleItem={toggleSideItem}
            onSetCollectibleCount={setCollectibleCount}
          />
        ) : (
          <>
            <FilterBar
              searchQuery={searchQuery}
              statusFilter={statusFilter}
              storyOnly={storyOnly}
              giverFilter={giverFilter}
              givers={givers}
              byChapter={stats.byChapter}
              visibleCount={filteredMissions.length}
              totalCount={stats.total}
              allExpanded={allExpanded}
              onSearchChange={handleSearchChange}
              onStatusChange={setStatusFilter}
              onStoryOnlyToggle={() => setStoryOnly((prev) => !prev)}
              onGiverChange={handleGiverChange}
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
                    isExpanded={expandedChapters[stat.chapter.id]}
                    onToggleExpand={() => toggleExpand(stat.chapter.id)}
                    onToggleMission={handleToggleMission}
                  />
                );
              })
            )}
          </>
        )}
      </main>

      <MissionToast toast={toast} />

      <SettingsModal
        open={settingsOpen}
        sfxEnabled={sfxEnabled}
        completedCount={stats.completed}
        totalCount={stats.total}
        onClose={() => setSettingsOpen(false)}
        onToggleSfx={setSfxEnabled}
        onExport={exportProgress}
        onImport={importProgress}
        onReset={resetProgress}
      />
    </div>
  );
}

export default App;
