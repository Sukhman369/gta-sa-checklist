import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown, Trophy } from 'lucide-react';
import type { ChapterStats, Mission } from '../types/mission';
import { MissionCard } from './MissionCard';

interface ChapterSectionProps {
  stat: ChapterStats;
  missions: Mission[];
  completedMissionSet: Set<string>;
  nextMissionId: string | null;
  highlightedMissionId: string | null;
  isExpanded: boolean;
  onToggleExpand: () => void;
  onToggleMission: (missionId: string) => void;
}

export function ChapterSection({
  stat,
  missions,
  completedMissionSet,
  nextMissionId,
  highlightedMissionId,
  isExpanded,
  onToggleExpand,
  onToggleMission,
}: ChapterSectionProps) {
  const { chapter, completed, total, percent, isCleared } = stat;

  return (
    <section
      id={`chapter-${chapter.id}`}
      className="scroll-mt-40 overflow-hidden rounded-2xl border border-border bg-surface/50"
    >
      {/* Chapter Header */}
      <button
        type="button"
        onClick={onToggleExpand}
        aria-expanded={isExpanded}
        className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left transition hover:bg-surface-elevated/60 cursor-pointer"
      >
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2.5">
            <span
              aria-hidden="true"
              style={{
                backgroundColor: chapter.accent,
                boxShadow: `0 0 12px ${chapter.accent}88`,
              }}
              className="h-3 w-3 shrink-0 rounded-full"
            />
            <h2 className="font-display text-2xl font-extrabold uppercase tracking-wide text-ink sm:text-3xl">
              {chapter.name}
            </h2>
            {isCleared && (
              <span
                style={{
                  borderColor: `${chapter.accent}66`,
                  backgroundColor: `${chapter.accent}1f`,
                  color: chapter.accent,
                }}
                className="inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider"
              >
                <Trophy className="h-3 w-3" />
                Cleared
              </span>
            )}
          </div>
          <p className="mt-0.5 text-xs text-muted">{chapter.subtitle}</p>

          {/* Mini Chapter Progress Bar */}
          <div className="mt-3 flex items-center gap-3">
            <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-bg/80 ring-1 ring-border/60">
              <motion.div
                initial={false}
                animate={{ width: `${percent}%` }}
                transition={{ type: 'spring', stiffness: 260, damping: 28 }}
                style={{
                  backgroundColor: chapter.accent,
                  boxShadow: percent > 0 ? `0 0 8px ${chapter.accent}77` : 'none',
                }}
                className="h-full rounded-full"
              />
            </div>
            <span className="shrink-0 font-mono text-[11px] font-semibold tabular-nums text-muted">
              {completed}/{total} · {percent}%
            </span>
          </div>
        </div>

        <motion.span
          animate={{ rotate: isExpanded ? 180 : 0 }}
          transition={{ duration: 0.2 }}
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-border bg-bg/50 text-muted"
        >
          <ChevronDown className="h-4 w-4" />
        </motion.span>
      </button>

      {/* Collapsible Mission List */}
      <AnimatePresence initial={false}>
        {isExpanded && (
          <motion.div
            key="content"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.24, ease: 'easeInOut' }}
            className="overflow-hidden border-t border-border/70"
          >
            <div className="grid gap-3 p-4 sm:p-5">
              {missions.map((mission) => (
                <MissionCard
                  key={mission.id}
                  mission={mission}
                  accent={chapter.accent}
                  completed={completedMissionSet.has(mission.id)}
                  isNext={mission.id === nextMissionId}
                  isHighlighted={mission.id === highlightedMissionId}
                  onToggle={onToggleMission}
                />
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
