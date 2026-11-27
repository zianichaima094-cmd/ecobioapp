import { BookOpen, X } from 'lucide-react';
import type { TranslationBundle } from '../i18n/translations';

interface ThresholdsModalProps {
  isOpen: boolean;
  onClose: () => void;
  t: TranslationBundle;
}

export function ThresholdsModal({ isOpen, onClose, t }: ThresholdsModalProps) {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/45 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="thresholds-modal-title"
    >
      <div className="w-full max-w-3xl rounded-2xl border border-slate-200 bg-white shadow-xl dark:border-slate-800 dark:bg-[#111922]">
        <div className="flex items-start justify-between gap-4 border-b border-slate-200 px-5 py-4 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-eco-50 text-eco-700 dark:bg-eco-950/60 dark:text-eco-300">
              <BookOpen className="h-4 w-4" />
            </div>
            <div>
              <h2
                id="thresholds-modal-title"
                className="font-display text-base font-semibold text-slate-900 dark:text-slate-100"
              >
                {t.referenceGuideTitle}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {t.referenceGuideSubtitle}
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

        <div className="max-h-[70vh] overflow-y-auto p-5 eco-scroll">
          <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
            <table className="w-full border-collapse text-start text-sm tabular-nums">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600 dark:border-slate-800 dark:bg-slate-900/70 dark:text-slate-300">
                  <th className="px-4 py-3 text-start">{t.thresholdHeaders.parameter}</th>
                  <th className="px-4 py-3 text-start">{t.thresholdHeaders.whoLimit}</th>
                  <th className="px-4 py-3 text-start">{t.thresholdHeaders.ecologicalGood}</th>
                  <th className="px-4 py-3 text-start">{t.thresholdHeaders.notes}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {t.thresholds.map((row) => (
                  <tr
                    key={row.parameter}
                    className="hover:bg-slate-50/70 dark:hover:bg-slate-900/40"
                  >
                    <td className="px-4 py-3 font-medium text-slate-900 dark:text-slate-100 whitespace-nowrap">
                      {row.parameter}
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-slate-700 dark:text-slate-200 whitespace-nowrap">
                      {row.whoLimit}
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-eco-700 dark:text-eco-300 whitespace-nowrap">
                      {row.ecologicalGood}
                    </td>
                    <td className="px-4 py-3 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                      {row.concernNote}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="flex justify-end border-t border-slate-200 px-5 py-3.5 dark:border-slate-800">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[40px] rounded-xl bg-slate-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-eco-600 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-slate-200 whitespace-nowrap"
          >
            {t.close}
          </button>
        </div>
      </div>
    </div>
  );
}
