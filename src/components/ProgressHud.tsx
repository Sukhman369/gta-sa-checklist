import { motion } from 'framer-motion';
import { ArrowRight, Settings, Trophy } from 'lucide-react';
import type { ChapterStats, Mission } from '../types/mission';

interface ProgressHudProps {
  completed: number;
  total: number;
  percent: number;
  storyCompleted: number;
  storyTotal: number;
  byChapter: ChapterStats[];
  nextMission: Mission | null;
  onJumpToMission?: (missionId: string) => void;
  onOpenSettings?: () => void;
}

export function ProgressHud({
  completed,
  total,
  percent,
  storyCompleted,
  storyTotal,
  byChapter,
  nextMission,
  onJumpToMission,
  onOpenSettings,
}: ProgressHudProps) {
  const isAllDone = completed === total && total > 0;

  return (
    <header className="sticky top-0 z-40 border-b border-border/80 bg-bg/85 backdrop-blur-xl">
      <div className="mx-auto max-w-5xl px-4 py-3.5 sm:px-6">
        {/* Top Row: Brand + Live Completion Readout */}
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-grove/40 bg-grove/15 font-display text-xl font-extrabold tracking-tight text-grove-bright shadow-[0_0_20px_rgba(34,197,94,0.2)]">
              SA
            </div>
            <div className="leading-tight">
              <h1 className="font-display text-2xl font-extrabold uppercase tracking-wide text-ink sm:text-3xl">
                San Andreas <span className="text-grove">Tracker</span>
              </h1>
              <p className="text-[11px] font-medium uppercase tracking-widest text-muted">
                The Definitive Edition · 101 Missions
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 sm:gap-4">
            <div className="text-right">
              <div className="flex items-baseline justify-end gap-1.5">
                <motion.span
                  key={percent}
                  initial={{ y: -4, opacity: 0.6 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ type: 'spring', stiffness: 400, damping: 25 }}
                  className="font-display text-3xl font-extrabold leading-none tabular-nums text-grove-bright sm:text-4xl"
                >
                  {percent}%
                </motion.span>
                {isAllDone && <Trophy className="h-5 w-5 text-countryside" />}
              </div>
              <p className="mt-0.5 text-[11px] font-medium tabular-nums text-muted">
                {completed} / {total} completed
              </p>
            </div>

            {onOpenSettings && (
              <button
                type="button"
                onClick={onOpenSettings}
                aria-label="Open settings"
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-surface text-muted transition hover:border-grove/40 hover:text-ink cursor-pointer"
              >
                <Settings className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>

        {/* Segmented Multi-Chapter Progress Bar */}
        <div
          className="mt-3 flex h-2.5 w-full overflow-hidden rounded-full bg-surface-elevated p-0.5 ring-1 ring-border/70"
          role="progressbar"
          aria-valuenow={percent}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Overall mission completion progress"
        >
          <div className="flex h-full w-full gap-0.5">
            {byChapter.map((stat) => {
              const segmentShare = total > 0 ? (stat.total / total) * 100 : 0;
              return (
                <div
                  key={stat.chapter.id}
                  style={{ width: `${segmentShare}%` }}
                  title={`${stat.chapter.name}: ${stat.completed}/${stat.total} (${stat.percent}%)`}
                  className="relative h-full overflow-hidden rounded-full bg-white/5"
                >
                  <motion.div
                    initial={false}
                    animate={{ width: `${stat.percent}%` }}
                    transition={{ type: 'spring', stiffness: 260, damping: 28 }}
                    style={{
                      backgroundColor: stat.chapter.accent,
                      boxShadow: stat.percent > 0 ? `0 0 10px ${stat.chapter.accent}80` : 'none',
                    }}
                    className="h-full rounded-full"
                  />
                </div>
              );
            })}
          </div>
        </div>

        {/* Bottom Meta Strip: Next Up + Story Progress */}
        <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
          {nextMission ? (
            <button
              type="button"
              onClick={() => onJumpToMission?.(nextMission.id)}
              className="group inline-flex max-w-full items-center gap-2 rounded-lg border border-border/80 bg-surface/90 px-2.5 py-1 text-left transition hover:border-grove/50 hover:bg-surface-elevated cursor-pointer"
            >
              <span className="shrink-0 rounded bg-grove/15 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-grove-bright">
                Next Up
              </span>
              <span className="truncate font-medium text-ink">
                #{nextMission.order} {nextMission.title}
              </span>
              <ArrowRight className="h-3.5 w-3.5 shrink-0 text-muted transition group-hover:translate-x-0.5 group-hover:text-grove-bright" />
            </button>
          ) : (
            <div className="inline-flex items-center gap-2 rounded-lg border border-countryside/40 bg-countryside/10 px-2.5 py-1 text-countryside">
              <Trophy className="h-3.5 w-3.5" />
              <span className="font-semibold">All 101 Missions Cleared — Respect +100%</span>
            </div>
          )}

          <div className="flex items-center gap-3 text-[11px] font-medium tabular-nums text-muted">
            <span>
              Story:{' '}
              <strong className="text-ink">
                {storyCompleted}/{storyTotal}
              </strong>
            </span>
            <span className="hidden sm:inline text-border">•</span>
            <span className="hidden sm:inline">
              Chapters Cleared:{' '}
              <strong className="text-ink">
                {byChapter.filter((c) => c.isCleared).length}/{byChapter.length}
              </strong>
            </span>
          </div>
        </div>
      </div>
    </header>
  );
}
