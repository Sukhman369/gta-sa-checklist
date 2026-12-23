import { motion } from 'framer-motion';
import {
  Briefcase,
  Check,
  Clapperboard,
  Crosshair,
  GraduationCap,
  Landmark,
  User,
} from 'lucide-react';
import type { Mission, MissionType } from '../types/mission';

const TYPE_META: Record<
  MissionType,
  { label: string; className: string; icon: typeof Crosshair }
> = {
  story: {
    label: 'Story',
    className: 'border-grove/30 bg-grove/10 text-grove-bright',
    icon: Crosshair,
  },
  cutscene: {
    label: 'Cutscene',
    className: 'border-slate-500/30 bg-slate-500/10 text-slate-300',
    icon: Clapperboard,
  },
  asset: {
    label: 'Asset',
    className: 'border-amber-500/30 bg-amber-500/10 text-amber-300',
    icon: Briefcase,
  },
  heist: {
    label: 'Heist',
    className: 'border-pink-500/30 bg-pink-500/10 text-pink-300',
    icon: Landmark,
  },
  school: {
    label: 'School',
    className: 'border-sky-500/30 bg-sky-500/10 text-sky-300',
    icon: GraduationCap,
  },
};

interface MissionCardProps {
  mission: Mission;
  accent: string;
  completed: boolean;
  isNext: boolean;
  isHighlighted?: boolean;
  onToggle: (missionId: string) => void;
}

export function MissionCard({
  mission,
  accent,
  completed,
  isNext,
  isHighlighted = false,
  onToggle,
}: MissionCardProps) {
  const meta = TYPE_META[mission.type];
  const TypeIcon = meta.icon;

  return (
    <motion.article
      id={`mission-${mission.id}`}
      layout="position"
      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
      className={[
        'group relative overflow-hidden rounded-xl border p-4 transition-colors duration-200 scroll-mt-44',
        completed
          ? 'border-grove/30 bg-surface/65 hover:border-grove/50'
          : isNext
            ? 'border-grove/50 bg-surface-elevated shadow-[0_0_24px_rgba(34,197,94,0.08)]'
            : 'border-border bg-surface hover:border-border/90 hover:bg-surface-elevated/80',
        isHighlighted ? 'ring-2 ring-grove-bright ring-offset-2 ring-offset-bg' : '',
      ].join(' ')}
    >
      {/* Left accent bar */}
      <div
        aria-hidden="true"
        style={{
          backgroundColor: completed ? accent : isNext ? accent : 'transparent',
          boxShadow: completed ? `0 0 12px ${accent}88` : 'none',
        }}
        className="absolute inset-y-0 left-0 w-1 transition-all duration-300"
      />

      <div className="flex items-start gap-3.5 pl-1">
        {/* Completion Toggle Button */}
        <motion.button
          type="button"
          whileTap={{ scale: 0.88 }}
          onClick={() => onToggle(mission.id)}
          aria-pressed={completed}
          aria-label={
            completed
              ? `Mark ${mission.title} as incomplete`
              : `Mark ${mission.title} as completed`
          }
          style={
            completed
              ? {
                  backgroundColor: accent,
                  borderColor: accent,
                  boxShadow: `0 0 14px ${accent}66`,
                }
              : undefined
          }
          className={[
            'mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border transition-colors cursor-pointer',
            completed
              ? 'text-bg'
              : 'border-border bg-bg/70 text-transparent hover:border-grove/60 hover:bg-grove/10',
          ].join(' ')}
        >
          <motion.span
            initial={false}
            animate={completed ? { scale: 1, opacity: 1 } : { scale: 0.4, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 500, damping: 24 }}
          >
            <Check className="h-4 w-4 stroke-[3]" />
          </motion.span>
        </motion.button>

        {/* Mission Info */}
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
            <span className="font-mono text-[11px] font-semibold tabular-nums text-muted">
              #{String(mission.order).padStart(3, '0')}
            </span>

            <h3
              className={[
                'font-display text-xl font-bold tracking-wide transition-colors',
                completed ? 'text-muted line-through decoration-grove/60' : 'text-ink',
              ].join(' ')}
            >
              {mission.title}
            </h3>

            {isNext && !completed && (
              <span className="rounded bg-grove/20 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-grove-bright">
                Next Up
              </span>
            )}
          </div>

          {/* Badges Row */}
          <div className="mt-1.5 flex flex-wrap items-center gap-1.5 text-[11px]">
            <span
              className={[
                'inline-flex items-center gap-1 rounded-md border px-2 py-0.5 font-medium',
                meta.className,
              ].join(' ')}
            >
              <TypeIcon className="h-3 w-3" />
              {meta.label}
            </span>

            <span className="inline-flex items-center gap-1 rounded-md border border-border bg-bg/50 px-2 py-0.5 text-muted">
              <User className="h-3 w-3" />
              {mission.giver}
            </span>

            {!mission.requiredForStory && (
              <span className="rounded-md border border-border/80 bg-surface-elevated px-2 py-0.5 text-[10px] font-medium uppercase tracking-wide text-muted">
                Optional for Story
              </span>
            )}
          </div>

          {/* 2-3 line description */}
          <p
            className={[
              'mt-2.5 text-sm leading-relaxed transition-colors',
              completed ? 'text-muted/75' : 'text-muted',
            ].join(' ')}
          >
            {mission.description}
          </p>
        </div>
      </div>
    </motion.article>
  );
}
