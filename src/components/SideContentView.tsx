import { motion } from 'framer-motion';
import { Check, Info, Minus, Plus, Trophy } from 'lucide-react';
import sideContentRaw from '../../data/side-content.json';
import type { SideContentDataset } from '../types/mission';

const sideDataset = sideContentRaw as SideContentDataset;

interface SideContentViewProps {
  completedSideSet: Set<string>;
  collectibleCounts: Record<string, number>;
  onToggleItem: (itemId: string) => void;
  onSetCollectibleCount: (itemId: string, count: number, max: number) => void;
}

export function SideContentView({
  completedSideSet,
  collectibleCounts,
  onToggleItem,
  onSetCollectibleCount,
}: SideContentViewProps) {
  const allItems = sideDataset.categories.flatMap((c) => c.items);
  const totalItems = allItems.length;
  const completedCount = allItems.filter((item) => {
    if (item.total) {
      return (collectibleCounts[item.id] ?? 0) >= item.total;
    }
    return completedSideSet.has(item.id);
  }).length;
  const overallPercent = totalItems > 0 ? Math.round((completedCount / totalItems) * 100) : 0;

  return (
    <div className="space-y-5">
      {/* Side Content Overview Card */}
      <section className="rounded-2xl border border-border bg-surface/75 p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-2xl font-extrabold uppercase tracking-wide text-ink">
              100% Side Content Checklist
            </h2>
            <p className="mt-0.5 text-xs text-muted">{sideDataset.note}</p>
          </div>
          <div className="flex items-center gap-2">
            <span className="font-display text-3xl font-extrabold tabular-nums text-countryside">
              {overallPercent}%
            </span>
            <span className="text-xs font-medium tabular-nums text-muted">
              ({completedCount}/{totalItems})
            </span>
          </div>
        </div>
        <div className="mt-3 h-2 overflow-hidden rounded-full bg-bg/80 ring-1 ring-border/70">
          <motion.div
            initial={false}
            animate={{ width: `${overallPercent}%` }}
            transition={{ type: 'spring', stiffness: 260, damping: 28 }}
            className="h-full rounded-full bg-countryside shadow-[0_0_12px_rgba(234,179,8,0.5)]"
          />
        </div>
      </section>

      {/* Categories */}
      {sideDataset.categories.map((category) => {
        const catDone = category.items.filter((item) =>
          item.total
            ? (collectibleCounts[item.id] ?? 0) >= item.total
            : completedSideSet.has(item.id)
        ).length;
        const catTotal = category.items.length;
        const isCleared = catTotal > 0 && catDone === catTotal;

        return (
          <section
            key={category.id}
            className="overflow-hidden rounded-2xl border border-border bg-surface/50"
          >
            <div className="flex items-center justify-between border-b border-border/70 px-5 py-3.5">
              <div className="flex items-center gap-2.5">
                <h3 className="font-display text-2xl font-extrabold uppercase tracking-wide text-ink">
                  {category.name}
                </h3>
                {isCleared && (
                  <span className="inline-flex items-center gap-1 rounded-full border border-countryside/50 bg-countryside/15 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-countryside">
                    <Trophy className="h-3 w-3" />
                    Done
                  </span>
                )}
              </div>
              <span className="font-mono text-xs font-semibold tabular-nums text-muted">
                {catDone}/{catTotal}
              </span>
            </div>

            <div className="grid gap-3 p-4 sm:p-5">
              {category.items.map((item) => {
                const isCollectible = typeof item.total === 'number';
                const max = item.total ?? 1;
                const count = collectibleCounts[item.id] ?? 0;
                const done = isCollectible ? count >= max : completedSideSet.has(item.id);
                const pct = isCollectible ? Math.round((count / max) * 100) : done ? 100 : 0;

                return (
                  <article
                    key={item.id}
                    className={[
                      'rounded-xl border p-4 transition-colors',
                      done
                        ? 'border-countryside/35 bg-surface/65'
                        : 'border-border bg-surface hover:bg-surface-elevated/70',
                    ].join(' ')}
                  >
                    <div className="flex items-start gap-3.5">
                      <button
                        type="button"
                        onClick={() =>
                          isCollectible
                            ? onSetCollectibleCount(item.id, done ? 0 : max, max)
                            : onToggleItem(item.id)
                        }
                        aria-pressed={done}
                        aria-label={
                          done ? `Mark ${item.title} incomplete` : `Mark ${item.title} complete`
                        }
                        className={[
                          'mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border transition cursor-pointer',
                          done
                            ? 'border-countryside bg-countryside text-bg shadow-[0_0_12px_rgba(234,179,8,0.45)]'
                            : 'border-border bg-bg/70 text-transparent hover:border-countryside/60',
                        ].join(' ')}
                      >
                        <Check className="h-4 w-4 stroke-[3]" />
                      </button>

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <h4
                            className={[
                              'font-display text-xl font-bold tracking-wide',
                              done ? 'text-muted line-through decoration-countryside/60' : 'text-ink',
                            ].join(' ')}
                          >
                            {item.title}
                          </h4>

                          {isCollectible && (
                            <div className="inline-flex items-center gap-1 rounded-lg border border-border bg-bg/80 p-0.5">
                              <button
                                type="button"
                                onClick={() => onSetCollectibleCount(item.id, count - 1, max)}
                                aria-label={`Decrease ${item.title}`}
                                className="flex h-6 w-6 items-center justify-center rounded text-muted transition hover:bg-surface-elevated hover:text-ink cursor-pointer"
                              >
                                <Minus className="h-3.5 w-3.5" />
                              </button>
                              <input
                                type="number"
                                min={0}
                                max={max}
                                value={count}
                                onChange={(e) =>
                                  onSetCollectibleCount(
                                    item.id,
                                    Number(e.target.value || 0),
                                    max
                                  )
                                }
                                aria-label={`${item.title} count`}
                                className="w-12 bg-transparent text-center font-mono text-xs font-semibold tabular-nums text-ink outline-none"
                              />
                              <span className="pr-1 font-mono text-[11px] text-muted">/{max}</span>
                              <button
                                type="button"
                                onClick={() => onSetCollectibleCount(item.id, count + 1, max)}
                                aria-label={`Increase ${item.title}`}
                                className="flex h-6 w-6 items-center justify-center rounded text-muted transition hover:bg-surface-elevated hover:text-ink cursor-pointer"
                              >
                                <Plus className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          )}
                        </div>

                        <p className="mt-1.5 text-sm leading-relaxed text-muted">
                          {item.description}
                        </p>

                        {isCollectible && (
                          <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-bg/80">
                            <motion.div
                              initial={false}
                              animate={{ width: `${pct}%` }}
                              transition={{ type: 'spring', stiffness: 280, damping: 28 }}
                              className="h-full rounded-full bg-countryside"
                            />
                          </div>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        );
      })}

      {/* Not Required for 100% Info Box */}
      <section className="rounded-2xl border border-border/80 bg-surface/40 p-5">
        <div className="flex items-center gap-2 text-muted">
          <Info className="h-4 w-4 text-sky-400" />
          <h3 className="font-display text-lg font-bold uppercase tracking-wide text-ink">
            Not Required for 100% Completion
          </h3>
        </div>
        <ul className="mt-3 grid gap-1.5 text-sm text-muted sm:grid-cols-2">
          {sideDataset.notRequiredFor100.map((entry) => (
            <li key={entry} className="flex items-center gap-2">
              <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-muted/60" />
              {entry}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
