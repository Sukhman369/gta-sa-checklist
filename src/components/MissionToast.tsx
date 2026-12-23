import { AnimatePresence, motion } from 'framer-motion';
import { Award, CheckCircle2, Trophy } from 'lucide-react';
import type { Milestone } from '../types/mission';

export interface ToastPayload {
  id: number;
  title: string;
  chapterCleared: boolean;
  chapterName: string;
  milestone: Milestone;
}

interface MissionToastProps {
  toast: ToastPayload | null;
}

export function MissionToast({ toast }: MissionToastProps) {
  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed inset-x-0 bottom-6 z-50 flex justify-center px-4"
    >
      <AnimatePresence mode="wait">
        {toast && (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: 28, scale: 0.92 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.96 }}
            transition={{ type: 'spring', stiffness: 420, damping: 28 }}
            className={[
              'flex max-w-md items-center gap-3.5 rounded-2xl border px-5 py-3.5 shadow-2xl backdrop-blur-xl',
              toast.milestone === 100
                ? 'border-countryside/60 bg-bg/95 shadow-[0_0_40px_rgba(234,179,8,0.28)]'
                : toast.chapterCleared || toast.milestone
                  ? 'border-grove/60 bg-bg/95 shadow-[0_0_32px_rgba(34,197,94,0.28)]'
                  : 'border-grove/40 bg-surface/95 shadow-[0_12px_32px_rgba(0,0,0,0.55)]',
            ].join(' ')}
          >
            <div
              className={[
                'flex h-10 w-10 shrink-0 items-center justify-center rounded-xl',
                toast.milestone === 100
                  ? 'bg-countryside/20 text-countryside'
                  : 'bg-grove/20 text-grove-bright',
              ].join(' ')}
            >
              {toast.milestone === 100 ? (
                <Trophy className="h-5 w-5" />
              ) : toast.chapterCleared || toast.milestone ? (
                <Award className="h-5 w-5" />
              ) : (
                <CheckCircle2 className="h-5 w-5" />
              )}
            </div>

            <div className="min-w-0">
              <p
                className={[
                  'font-display text-xl font-extrabold uppercase leading-none tracking-wider',
                  toast.milestone === 100 ? 'text-countryside' : 'text-grove-bright',
                ].join(' ')}
              >
                {toast.milestone === 100
                  ? '100% Complete — Legend!'
                  : toast.milestone
                    ? `${toast.milestone}% Milestone Reached!`
                    : toast.chapterCleared
                      ? `${toast.chapterName} Cleared!`
                      : 'Mission Passed!'}
              </p>
              <p className="mt-1 truncate text-xs font-medium text-ink">
                {toast.title}{' '}
                <span className="font-bold uppercase tracking-wider text-countryside">
                  · Respect +
                </span>
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
