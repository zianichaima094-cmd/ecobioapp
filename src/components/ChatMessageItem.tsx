import { useEffect } from 'react';
import { BookOpen, Database, MessageSquare, X } from 'lucide-react';
import type { TranslationBundle } from '../i18n/translations';
import { EcoLogo } from './EcoLogo';

interface AboutModalProps {
  isOpen: boolean;
  onClose: () => void;
  t: TranslationBundle;
}

export function AboutModal({ isOpen, onClose, t }: AboutModalProps) {
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const sections = [
    {
      icon: Database,
      title: t.aboutModal.sensorsTitle,
      body: t.aboutModal.sensorsBody,
    },
    {
      icon: BookOpen,
      title: t.aboutModal.thresholdsTitle,
      body: t.aboutModal.thresholdsBody,
    },
    {
      icon: MessageSquare,
      title: t.aboutModal.aiTitle,
      body: t.aboutModal.aiBody,
    },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/45 p-4 backdrop-blur-[2px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="about-modal-title"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl dark:border-slate-800 dark:bg-[#111922]"
      >
        <div className="flex items-start justify-between gap-4 border-b border-slate-200 px-5 py-4 dark:border-slate-800">
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full border border-eco-200 bg-white shadow-2xs dark:border-eco-800">
              <EcoLogo size={40} />
            </div>
            <div className="min-w-0">
              <h2
                id="about-modal-title"
                className="font-display text-lg font-semibold tracking-tight text-slate-900 dark:text-slate-100"
              >
                {t.aboutModal.title}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {t.aboutModal.subtitle}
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

        <div className="eco-scroll max-h-[70vh] space-y-4 overflow-y-auto px-5 py-4">
          <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            {t.aboutModal.description}
          </p>

          <div className="space-y-3">
            {sections.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="flex items-start gap-3 rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-[#0F1720]"
                >
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-eco-100/80 text-eco-700 dark:bg-eco-950/60 dark:text-eco-300">
                    <Icon className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                      {item.title}
                    </h3>
                    <p className="mt-0.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                      {item.body}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="flex items-center justify-between border-t border-slate-200 px-5 py-3 dark:border-slate-800">
          <span className="font-mono text-xs text-slate-500 dark:text-slate-400">
            {t.brandName} · EcoBioTrace & Eco AI
          </span>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[38px] rounded-xl bg-eco-600 px-4 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-eco-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-eco-600 dark:bg-eco-500 dark:text-slate-950 dark:hover:bg-eco-400"
          >
            {t.close}
          </button>
        </div>
      </div>
    </div>
  );
}
