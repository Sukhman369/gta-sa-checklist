import { useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Download, RotateCcw, Upload, Volume2, VolumeX, X } from 'lucide-react';

interface SettingsModalProps {
  open: boolean;
  sfxEnabled: boolean;
  completedCount: number;
  totalCount: number;
  onClose: () => void;
  onToggleSfx: (enabled: boolean) => void;
  onExport: () => string;
  onImport: (jsonText: string) => boolean;
  onReset: () => void;
}

export function SettingsModal({
  open,
  sfxEnabled,
  completedCount,
  totalCount,
  onClose,
  onToggleSfx,
  onExport,
  onImport,
  onReset,
}: SettingsModalProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{ type: 'ok' | 'err'; text: string } | null>(
    null
  );

  const handleClose = () => {
    setConfirmReset(false);
    setStatusMessage(null);
    onClose();
  };

  const handleDownload = () => {
    const json = onExport();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `gta-sa-progress-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setStatusMessage({ type: 'ok', text: 'Progress backup downloaded.' });
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const ok = onImport(String(reader.result ?? ''));
      setStatusMessage(
        ok
          ? { type: 'ok', text: 'Progress imported successfully.' }
          : { type: 'err', text: 'Invalid backup file. Please choose a valid JSON export.' }
      );
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleConfirmReset = () => {
    onReset();
    setConfirmReset(false);
    setStatusMessage({ type: 'ok', text: 'All progress has been reset.' });
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={handleClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 12 }}
            transition={{ type: 'spring', stiffness: 420, damping: 30 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-2xl border border-border bg-surface p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-display text-2xl font-extrabold uppercase tracking-wide text-ink">
                Settings &amp; Backup
              </h2>
              <button
                type="button"
                onClick={handleClose}
                aria-label="Close settings"
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-border text-muted transition hover:text-ink cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <p className="mt-1 text-xs text-muted">
              Progress saves automatically in your browser ({completedCount}/{totalCount} missions).
            </p>

            <div className="mt-5 space-y-3">
              {/* SFX Toggle */}
              <button
                type="button"
                onClick={() => onToggleSfx(!sfxEnabled)}
                className="flex w-full items-center justify-between rounded-xl border border-border bg-bg/60 px-4 py-3 text-left transition hover:border-grove/40 cursor-pointer"
              >
                <div className="flex items-center gap-3">
                  {sfxEnabled ? (
                    <Volume2 className="h-4 w-4 text-grove-bright" />
                  ) : (
                    <VolumeX className="h-4 w-4 text-muted" />
                  )}
                  <div>
                    <p className="text-sm font-medium text-ink">Completion Sound Effect</p>
                    <p className="text-[11px] text-muted">
                      Play a subtle Respect chime when marking missions passed
                    </p>
                  </div>
                </div>
                <span
                  className={[
                    'rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider',
                    sfxEnabled
                      ? 'bg-grove/20 text-grove-bright'
                      : 'bg-surface-elevated text-muted',
                  ].join(' ')}
                >
                  {sfxEnabled ? 'On' : 'Off'}
                </span>
              </button>

              {/* Export / Import */}
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={handleDownload}
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-border bg-bg/60 px-3 py-2.5 text-xs font-semibold text-ink transition hover:border-grove/50 hover:bg-surface-elevated cursor-pointer"
                >
                  <Download className="h-4 w-4 text-grove-bright" />
                  Export JSON
                </button>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-border bg-bg/60 px-3 py-2.5 text-xs font-semibold text-ink transition hover:border-grove/50 hover:bg-surface-elevated cursor-pointer"
                >
                  <Upload className="h-4 w-4 text-sky-400" />
                  Import JSON
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="application/json"
                  onChange={handleFileChange}
                  className="hidden"
                />
              </div>

              {/* Reset with inline confirmation */}
              <div className="rounded-xl border border-border bg-bg/60 p-3">
                {!confirmReset ? (
                  <button
                    type="button"
                    onClick={() => setConfirmReset(true)}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-lg py-1 text-xs font-semibold text-red-400 transition hover:text-red-300 cursor-pointer"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    Reset all progress
                  </button>
                ) : (
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-medium text-red-300">
                      Clear all saved checkmarks?
                    </span>
                    <div className="flex gap-1.5">
                      <button
                        type="button"
                        onClick={() => setConfirmReset(false)}
                        className="rounded-lg border border-border px-2.5 py-1 text-[11px] font-semibold text-muted hover:text-ink cursor-pointer"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        onClick={handleConfirmReset}
                        className="rounded-lg bg-red-500 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-red-400 cursor-pointer"
                      >
                        Reset
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {statusMessage && (
                <p
                  className={[
                    'text-center text-xs font-medium',
                    statusMessage.type === 'ok' ? 'text-grove-bright' : 'text-red-400',
                  ].join(' ')}
                >
                  {statusMessage.text}
                </p>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
