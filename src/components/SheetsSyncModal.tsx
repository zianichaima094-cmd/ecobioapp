import { useEffect, useState } from 'react';
import { Check, Cpu, Link2, RefreshCw, X } from 'lucide-react';
import type { TranslationBundle } from '../i18n/translations';
import type { SheetsSyncResponse } from '../types/chat';
import { formatSensorDisplayName } from '../utils/riskLevel';

interface SheetsSyncModalProps {
  isOpen: boolean;
  onClose: () => void;
  savedUrl: string;
  onSaveUrl: (url: string) => void;
  onSyncResult: (result: SheetsSyncResponse) => void;
  t: TranslationBundle;
}

export function SheetsSyncModal({
  isOpen,
  onClose,
  savedUrl,
  onSaveUrl,
  onSyncResult,
  t,
}: SheetsSyncModalProps) {
  const [urlInput, setUrlInput] = useState(savedUrl);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setUrlInput(savedUrl);
      setError(null);
      setSuccessMsg(null);
    }
  }, [isOpen, savedUrl]);

  if (!isOpen) return null;

  const handleSync = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = urlInput.trim();
    if (!trimmed) {
      onSaveUrl('');
      setError(t.ecoData.syncError);
      return;
    }

    setIsLoading(true);
    setError(null);
    setSuccessMsg(null);

    try {
      const resp = await fetch('/api/sync-sheets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: trimmed }),
      });
      const json = (await resp.json()) as SheetsSyncResponse;

      const hasStations = json.mode === 'stations' && Array.isArray(json.samples);
      const hasLiveSensor = json.mode === 'sensor_status' && Boolean(json.liveSensor);

      if (!resp.ok || (!hasStations && !hasLiveSensor)) {
        throw new Error(json.error || t.ecoData.syncError);
      }

      onSaveUrl(trimmed);
      onSyncResult(json);

      if (hasLiveSensor && json.liveSensor) {
        const valText =
          json.liveSensor.nitrateMgL !== null
            ? `${json.liveSensor.nitrateMgL.toFixed(1)} mg/L`
            : '--';
        setSuccessMsg(
          `${t.ecoData.syncSuccess} · ${formatSensorDisplayName(json.liveSensor.device)} (${valText})`
        );
      } else {
        setSuccessMsg(`${t.ecoData.syncSuccess} (${json.samples.length})`);
      }

      window.setTimeout(() => {
        onClose();
      }, 900);
    } catch (err) {
      setError(err instanceof Error && err.message ? err.message : t.ecoData.syncError);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/45 p-4 backdrop-blur-[2px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="sheets-sync-modal-title"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white shadow-xl dark:border-slate-800 dark:bg-[#111922]"
      >
        <div className="flex items-start justify-between gap-4 border-b border-slate-200 px-5 py-4 dark:border-slate-800">
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-eco-50 text-eco-700 dark:bg-eco-950/60 dark:text-eco-300">
              <Cpu className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <h2
                id="sheets-sync-modal-title"
                className="font-display text-base font-semibold text-slate-900 dark:text-slate-100"
              >
                {t.ecoData.syncModalTitle}
              </h2>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                {t.ecoData.syncModalSubtitle}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={t.close}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-eco-600 dark:hover:bg-slate-800 dark:hover:text-slate-200"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSync} className="space-y-4 p-5">
          <label className="block space-y-1.5">
            <span className="flex items-center gap-1.5 text-xs font-medium text-slate-700 dark:text-slate-300">
              <Link2 className="h-3.5 w-3.5 text-eco-600 dark:text-eco-400" />
              <span>{t.ecoData.syncUrlLabel}</span>
            </span>
            <input
              type="url"
              value={urlInput}
              onChange={(e) => {
                setError(null);
                setSuccessMsg(null);
                setUrlInput(e.target.value);
              }}
              placeholder={t.ecoData.syncUrlPlaceholder}
              className="w-full min-h-[42px] rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 font-mono text-xs text-slate-900 placeholder:text-slate-400 focus:border-eco-600 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-900/80 dark:text-slate-100 dark:focus:border-eco-500"
            />
          </label>

          <p className="text-xs leading-relaxed text-slate-500 dark:text-slate-400">
            {t.ecoData.syncHint}
          </p>

          {error && (
            <p className="text-xs font-medium text-rose-600 dark:text-rose-400">
              {error}
            </p>
          )}

          {successMsg && (
            <div className="inline-flex items-center gap-1.5 rounded-xl border border-eco-200 bg-eco-50 px-3 py-2 text-xs font-medium text-eco-700 dark:border-eco-900/70 dark:bg-eco-950/45 dark:text-eco-300">
              <Check className="h-3.5 w-3.5 shrink-0" />
              <span>{successMsg}</span>
            </div>
          )}

          <div className="flex items-center justify-end gap-2.5 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[40px] rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-eco-600 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800 whitespace-nowrap"
            >
              {t.addSampleModal.cancel}
            </button>
            <button
              type="submit"
              disabled={isLoading}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-xl bg-eco-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-eco-700 disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-eco-600 dark:bg-eco-500 dark:text-slate-950 dark:hover:bg-eco-400 whitespace-nowrap"
            >
              <RefreshCw className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} />
              <span>{isLoading ? t.ecoData.syncing : t.ecoData.syncAction}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
