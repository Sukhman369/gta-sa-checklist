import { useCallback, useEffect, useMemo, useState } from 'react';
import missionsRaw from '../../data/missions.json';
import type {
  Chapter,
  ChapterStats,
  Milestone,
  Mission,
  MissionsDataset,
  MissionToggleResult,
  StoredProgress,
} from '../types/mission';

const STORAGE_KEY = 'gta-sa-checklist-progress-v1';
const MILESTONES: Array<Exclude<Milestone, null>> = [25, 50, 75, 100];

const dataset = missionsRaw as MissionsDataset;
export const CHAPTERS: Chapter[] = dataset.chapters;
export const MISSIONS: Mission[] = dataset.missions;

const EMPTY_STATE: StoredProgress = {
  version: 1,
  completedMissions: [],
  completedSideItems: [],
  collectibleCounts: {},
  sfxEnabled: false,
  updatedAt: new Date().toISOString(),
};

function loadProgress(): StoredProgress {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return EMPTY_STATE;
    const parsed = JSON.parse(raw) as Partial<StoredProgress>;
    return {
      version: 1,
      completedMissions: Array.isArray(parsed.completedMissions)
        ? parsed.completedMissions.filter((id): id is string => typeof id === 'string')
        : [],
      completedSideItems: Array.isArray(parsed.completedSideItems)
        ? parsed.completedSideItems.filter((id): id is string => typeof id === 'string')
        : [],
      collectibleCounts:
        parsed.collectibleCounts && typeof parsed.collectibleCounts === 'object'
          ? parsed.collectibleCounts
          : {},
      sfxEnabled: Boolean(parsed.sfxEnabled),
      updatedAt: typeof parsed.updatedAt === 'string' ? parsed.updatedAt : new Date().toISOString(),
    };
  } catch {
    return EMPTY_STATE;
  }
}

function getCrossedMilestone(prevPercent: number, nextPercent: number): Milestone {
  for (const m of MILESTONES) {
    if (prevPercent < m && nextPercent >= m) return m;
  }
  return null;
}

export function useProgress() {
  const [state, setState] = useState<StoredProgress>(() => loadProgress());

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota/storage errors in restricted environments
    }
  }, [state]);

  const completedMissionSet = useMemo(
    () => new Set(state.completedMissions),
    [state.completedMissions]
  );

  const completedSideSet = useMemo(
    () => new Set(state.completedSideItems),
    [state.completedSideItems]
  );

  const stats = useMemo(() => {
    const total = MISSIONS.length;
    const completed = MISSIONS.reduce((acc, m) => acc + (completedMissionSet.has(m.id) ? 1 : 0), 0);
    const percent = total > 0 ? Math.round((completed / total) * 100) : 0;

    const storyMissions = MISSIONS.filter((m) => m.requiredForStory);
    const storyTotal = storyMissions.length;
    const storyCompleted = storyMissions.reduce(
      (acc, m) => acc + (completedMissionSet.has(m.id) ? 1 : 0),
      0
    );
    const storyPercent = storyTotal > 0 ? Math.round((storyCompleted / storyTotal) * 100) : 0;

    const byChapter: ChapterStats[] = CHAPTERS.map((chapter) => {
      const items = MISSIONS.filter((m) => m.chapter === chapter.id);
      const done = items.filter((m) => completedMissionSet.has(m.id)).length;
      const pct = items.length > 0 ? Math.round((done / items.length) * 100) : 0;
      return {
        chapter,
        completed: done,
        total: items.length,
        percent: pct,
        isCleared: items.length > 0 && done === items.length,
      };
    });

    const nextMission = MISSIONS.find((m) => !completedMissionSet.has(m.id)) ?? null;

    return {
      total,
      completed,
      percent,
      storyTotal,
      storyCompleted,
      storyPercent,
      byChapter,
      nextMission,
    };
  }, [completedMissionSet]);

  const toggleMission = useCallback(
    (missionId: string): MissionToggleResult | null => {
      const mission = MISSIONS.find((m) => m.id === missionId);
      if (!mission) return null;

      const wasCompleted = completedMissionSet.has(missionId);
      const nowCompleted = !wasCompleted;

      const prevCount = MISSIONS.filter((m) => completedMissionSet.has(m.id)).length;
      const nextCount = prevCount + (nowCompleted ? 1 : -1);
      const prevPercent = Math.round((prevCount / MISSIONS.length) * 100);
      const nextPercent = Math.round((nextCount / MISSIONS.length) * 100);

      const chapterMissions = MISSIONS.filter((m) => m.chapter === mission.chapter);
      const chapterDoneBefore = chapterMissions.filter((m) => completedMissionSet.has(m.id)).length;
      const chapterCleared =
        nowCompleted && chapterDoneBefore + 1 === chapterMissions.length;
      const chapterName = CHAPTERS.find((c) => c.id === mission.chapter)?.name ?? '';

      setState((prev) => {
        const nextSet = new Set(prev.completedMissions);
        if (nowCompleted) {
          nextSet.add(missionId);
        } else {
          nextSet.delete(missionId);
        }
        return {
          ...prev,
          completedMissions: Array.from(nextSet),
          updatedAt: new Date().toISOString(),
        };
      });

      return {
        completed: nowCompleted,
        mission,
        chapterCleared,
        chapterName,
        milestone: nowCompleted ? getCrossedMilestone(prevPercent, nextPercent) : null,
      };
    },
    [completedMissionSet]
  );

  const toggleSideItem = useCallback((itemId: string) => {
    setState((prev) => {
      const nextSet = new Set(prev.completedSideItems);
      if (nextSet.has(itemId)) {
        nextSet.delete(itemId);
      } else {
        nextSet.add(itemId);
      }
      return {
        ...prev,
        completedSideItems: Array.from(nextSet),
        updatedAt: new Date().toISOString(),
      };
    });
  }, []);

  const setCollectibleCount = useCallback((itemId: string, count: number, max: number) => {
    const clamped = Math.max(0, Math.min(max, Math.floor(count)));
    setState((prev) => {
      const nextSide = new Set(prev.completedSideItems);
      if (clamped >= max) {
        nextSide.add(itemId);
      } else {
        nextSide.delete(itemId);
      }
      return {
        ...prev,
        completedSideItems: Array.from(nextSide),
        collectibleCounts: {
          ...prev.collectibleCounts,
          [itemId]: clamped,
        },
        updatedAt: new Date().toISOString(),
      };
    });
  }, []);

  const setSfxEnabled = useCallback((enabled: boolean) => {
    setState((prev) => ({
      ...prev,
      sfxEnabled: enabled,
      updatedAt: new Date().toISOString(),
    }));
  }, []);

  const exportProgress = useCallback(() => {
    return JSON.stringify(state, null, 2);
  }, [state]);

  const importProgress = useCallback((jsonText: string): boolean => {
    try {
      const parsed = JSON.parse(jsonText) as Partial<StoredProgress>;
      if (!Array.isArray(parsed.completedMissions)) return false;
      const validIds = new Set(MISSIONS.map((m) => m.id));
      const nextState: StoredProgress = {
        version: 1,
        completedMissions: parsed.completedMissions.filter(
          (id): id is string => typeof id === 'string' && validIds.has(id)
        ),
        completedSideItems: Array.isArray(parsed.completedSideItems)
          ? parsed.completedSideItems.filter((id): id is string => typeof id === 'string')
          : [],
        collectibleCounts:
          parsed.collectibleCounts && typeof parsed.collectibleCounts === 'object'
            ? parsed.collectibleCounts
            : {},
        sfxEnabled: Boolean(parsed.sfxEnabled),
        updatedAt: new Date().toISOString(),
      };
      setState(nextState);
      return true;
    } catch {
      return false;
    }
  }, []);

  const resetProgress = useCallback(() => {
    setState({
      ...EMPTY_STATE,
      sfxEnabled: state.sfxEnabled,
      updatedAt: new Date().toISOString(),
    });
  }, [state.sfxEnabled]);

  return {
    chapters: CHAPTERS,
    missions: MISSIONS,
    completedMissionSet,
    completedSideSet,
    collectibleCounts: state.collectibleCounts,
    sfxEnabled: state.sfxEnabled,
    stats,
    toggleMission,
    toggleSideItem,
    setCollectibleCount,
    setSfxEnabled,
    exportProgress,
    importProgress,
    resetProgress,
  };
}
