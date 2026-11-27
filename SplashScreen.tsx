import { useEffect, useState } from 'react';
import {
  ArrowRight,
  Database,
  Droplets,
  Globe,
  MapPin,
  Moon,
  Sun,
} from 'lucide-react';
import planetCoverUrl from '../assets/images/ecobio_planet_cover_1795538833056.jpg';
import type { TranslationBundle } from '../i18n/translations';
import type { AppTab, Language } from '../types/chat';
import { EcoAiIcon } from './EcoAiIcon';
import { EcoLogo } from './EcoLogo';

interface SplashScreenProps {
  t: TranslationBundle;
  language: Language;
  onChangeLanguage: (lang: Language) => void;
  isDark: boolean;
  onToggleTheme: () => void;
  onEnterApp: (tab?: AppTab) => void;
}

export function SplashScreen({
  t,
  language,
  onChangeLanguage,
  isDark,
  onToggleTheme,
  onEnterApp,
}: SplashScreenProps) {
  const [fadingOut, setFadingOut] = useState(false);
  const [coverError, setCoverError] = useState(false);

  const isRtl = language === 'ar';

  const handleEnter = (tab: AppTab = 'chat') => {
    if (fadingOut) return;
    setFadingOut(true);
    window.setTimeout(() => onEnterApp(tab), 180);
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        handleEnter('chat');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  return (
    <div
      dir={isRtl ? 'rtl' : 'ltr'}
      role="dialog"
      aria-modal="true"
      aria-label={t.brandName}
      className={`fixed inset-0 z-[100] flex flex-col overflow-y-auto bg-[#F5F9F5] text-slate-900 transition-opacity duration-200 dark:bg-[#09120B] dark:text-slate-100 ${
        fadingOut ? 'pointer-events-none opacity-0' : 'opacity-100'
      }`}
    >
      {/* Top Cover Utility Bar */}
      <header className="mx-auto flex h-16 w-full max-w-6xl shrink-0 items-center justify-between gap-4 px-4 sm:px-8">
        <div className="flex min-w-0 items-center gap-2.5">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full border border-eco-200 bg-white shadow-2xs dark:border-eco-800">
            <EcoLogo size={36} />
          </div>
          <span className="font-display text-lg font-bold tracking-tight text-eco-950 dark:text-eco-50 whitespace-nowrap">
            EcoBio App
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <div
            role="group"
            aria-label="Language selector"
            className="flex items-center rounded-xl border border-eco-200/80 bg-white p-0.5 shadow-2xs dark:border-eco-900/60 dark:bg-[#101C12]"
          >
            {(
              [
                { code: 'en', label: 'EN' },
                { code: 'fr', label: 'FR' },
                { code: 'ar', label: 'AR' },
              ] as const
            ).map((item) => {
              const active = language === item.code;
              return (
                <button
                  key={item.code}
                  type="button"
                  onClick={() => onChangeLanguage(item.code)}
                  className={`min-h-[32px] rounded-lg px-2.5 text-xs font-semibold transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-eco-600 ${
                    active
                      ? 'bg-eco-600 text-white shadow-2xs dark:bg-eco-500 dark:text-slate-950'
                      : 'text-slate-600 hover:text-eco-800 dark:text-slate-300 dark:hover:text-eco-200'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={isDark ? t.themeLight : t.themeDark}
            title={isDark ? t.themeLight : t.themeDark}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-eco-200/80 bg-white text-slate-600 shadow-2xs transition-colors hover:bg-eco-50 hover:text-eco-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-eco-600 dark:border-eco-900/60 dark:bg-[#101C12] dark:text-slate-300 dark:hover:bg-eco-950/60"
          >
            {isDark ? (
              <Sun className="h-4 w-4 text-amber-400" />
            ) : (
              <Moon className="h-4 w-4 text-eco-700" />
            )}
          </button>
        </div>
      </header>

      {/* Main Cover Content */}
      <main className="mx-auto flex w-full max-w-6xl flex-1 items-center px-4 py-4 sm:px-8 sm:py-8">
        <div className="grid w-full grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-12">
          {/* Cover Illustration Card */}
          <div className="lg:col-span-6">
            <div className="relative mx-auto max-w-md overflow-hidden rounded-3xl border border-eco-200/90 bg-white p-2 shadow-lg shadow-eco-950/10 dark:border-eco-800/70 dark:bg-[#122215] dark:shadow-black/50 lg:max-w-lg">
              <div className="relative aspect-[3/4] max-h-[44dvh] w-full overflow-hidden rounded-2xl bg-[#F5F9F5] lg:max-h-[62dvh]">
                {coverError ? (
                  <div className="flex h-full w-full flex-col items-center justify-center gap-4 bg-gradient-to-b from-eco-50 to-eco-100 p-8 text-center">
                    <EcoLogo size={96} />
                    <p className="font-display text-lg font-bold text-eco-900">
                      {t.splash.arabicMotto}
                    </p>
                  </div>
                ) : (
                  <img
                    src={planetCoverUrl}
                    alt={`${t.brandName} — ${t.splash.motto}`}
                    referrerPolicy="no-referrer"
                    onError={() => setCoverError(true)}
                    className="h-full w-full object-cover object-center"
                  />
                )}

                {/* Bottom subtle scrim with bilingual signature inside cover art */}
                <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-eco-950/80 via-eco-950/35 to-transparent px-5 pb-4 pt-12 text-white">
                  <div className="flex items-end justify-between gap-3">
                    <div className="min-w-0">
                      <p className="font-display text-lg font-bold leading-tight text-white">
                        EcoBio App
                      </p>
                      <p
                        dir="rtl"
                        className="mt-0.5 text-sm font-semibold text-eco-100"
                      >
                        {t.splash.arabicMotto}
                      </p>
                    </div>

                    {/* Circular leaf-earth cover accent */}
                    <div className="shrink-0 rounded-full border-2 border-white/90 shadow-md">
                      <EcoLogo size={46} />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Editorial Title, Pillars & Clear Entry Actions */}
          <div className="flex flex-col items-center text-center lg:col-span-6 lg:items-start lg:text-start">
            <div className="mb-3 flex items-center gap-2.5 text-xs font-semibold text-eco-700 dark:text-eco-400">
              <span>{t.splash.tagline}</span>
            </div>

            <h1 className="font-display text-3xl font-bold tracking-tight text-slate-900 sm:text-5xl dark:text-white [text-wrap:balance]">
              EcoBio App
            </h1>

            <p className="mt-2 font-display text-lg font-semibold text-eco-700 sm:text-2xl dark:text-eco-400">
              {t.splash.motto}
            </p>

            {language !== 'ar' && (
              <p
                dir="rtl"
                className="mt-1 text-base font-semibold text-eco-600 dark:text-eco-300"
              >
                {t.splash.arabicMotto}
              </p>
            )}

            <p className="mt-4 max-w-xl text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-300">
              {t.splash.description}
            </p>

            {/* Water · Earth Environmental Pillars (Air label/icon removed) */}
            <div className="mt-6 flex flex-wrap items-center justify-center gap-6 border-y border-eco-900/10 py-3.5 text-sm font-semibold text-slate-700 dark:border-eco-900/50 dark:text-slate-200 lg:justify-start">
              <div className="flex items-center gap-2">
                <Droplets className="h-4 w-4 text-eco-600 dark:text-eco-400" />
                <span>{t.splash.water}</span>
              </div>
              <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">
                ·
              </span>
              <div className="flex items-center gap-2">
                <Globe className="h-4 w-4 text-eco-600 dark:text-eco-400" />
                <span>{t.splash.earth}</span>
              </div>
            </div>

            {/* Primary CTA + Direct Workspace Shortcuts */}
            <div className="mt-7 flex w-full max-w-md flex-col gap-3">
              <button
                type="button"
                onClick={() => handleEnter('chat')}
                className="inline-flex min-h-[50px] w-full items-center justify-center gap-2.5 rounded-2xl bg-eco-600 px-6 py-3 text-base font-semibold text-white shadow-md shadow-eco-950/15 transition-colors hover:bg-eco-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-eco-600 focus-visible:ring-offset-2 dark:bg-eco-600 dark:hover:bg-eco-500"
              >
                <span>{t.splash.enter}</span>
                <ArrowRight
                  className={`h-4 w-4 ${isRtl ? 'rotate-180' : ''}`}
                />
              </button>

              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => handleEnter('data')}
                  className="flex min-h-[46px] items-center justify-center gap-1.5 rounded-xl border border-eco-200 bg-white px-2.5 py-2 text-xs font-semibold text-slate-800 shadow-2xs transition-colors hover:border-eco-600/50 hover:bg-eco-50 hover:text-eco-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-eco-600 dark:border-eco-900/60 dark:bg-[#101C12] dark:text-slate-200 dark:hover:border-eco-500/50 dark:hover:bg-eco-950/50 whitespace-nowrap"
                >
                  <Database className="h-4 w-4 shrink-0 text-eco-600 dark:text-eco-400" />
                  <span className="truncate">{t.nav.bottomEcoBioTrace}</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleEnter('map')}
                  className="flex min-h-[46px] items-center justify-center gap-1.5 rounded-xl border border-eco-200 bg-white px-2.5 py-2 text-xs font-semibold text-slate-800 shadow-2xs transition-colors hover:border-eco-600/50 hover:bg-eco-50 hover:text-eco-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-eco-600 dark:border-eco-900/60 dark:bg-[#101C12] dark:text-slate-200 dark:hover:border-eco-500/50 dark:hover:bg-eco-950/50 whitespace-nowrap"
                >
                  <MapPin className="h-4 w-4 shrink-0 text-eco-600 dark:text-eco-400" />
                  <span className="truncate">{t.nav.bottomMap}</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleEnter('chat')}
                  className="flex min-h-[46px] items-center justify-center gap-1.5 rounded-xl border border-eco-200 bg-white px-2.5 py-2 text-xs font-semibold text-slate-800 shadow-2xs transition-colors hover:border-eco-600/50 hover:bg-eco-50 hover:text-eco-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-eco-600 dark:border-eco-900/60 dark:bg-[#101C12] dark:text-slate-200 dark:hover:border-eco-500/50 dark:hover:bg-eco-950/50 whitespace-nowrap"
                >
                  <EcoAiIcon size={20} />
                  <span className="truncate">{t.nav.bottomEcoAi}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
