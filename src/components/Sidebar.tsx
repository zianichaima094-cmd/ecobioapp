import {
  BookOpen,
  Database,
  Info,
  MessageSquare,
  Moon,
  Plus,
  Sun,
  Trash2,
  X,
} from 'lucide-react';
import type { TranslationBundle } from '../i18n/translations';
import type { AppTab, Conversation, Language } from '../types/chat';
import { EcoLogo } from './EcoLogo';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
  activeTab: AppTab;
  onChangeTab: (tab: AppTab) => void;
  samplesCount: number;
  conversations: Conversation[];
  activeId: string | null;
  onSelectConversation: (id: string) => void;
  onNewChat: () => void;
  onDeleteConversation: (id: string) => void;
  onClearAll: () => void;
  onOpenThresholds: () => void;
  onOpenAbout: () => void;
  language: Language;
  onChangeLanguage: (lang: Language) => void;
  isDark: boolean;
  onToggleTheme: () => void;
  t: TranslationBundle;
}

export function Sidebar({
  isOpen,
  onClose,
  activeTab,
  onChangeTab,
  samplesCount,
  conversations,
  activeId,
  onSelectConversation,
  onNewChat,
  onDeleteConversation,
  onClearAll,
  onOpenThresholds,
  onOpenAbout,
  language,
  onChangeLanguage,
  isDark,
  onToggleTheme,
  t,
}: SidebarProps) {
  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);
  const todayCutoff = startOfToday.getTime();

  const todayChats = conversations.filter((c) => c.updatedAt >= todayCutoff);
  const earlierChats = conversations.filter((c) => c.updatedAt < todayCutoff);

  const renderGroup = (items: Conversation[], heading: string) => {
    if (items.length === 0) return null;
    return (
      <div className="mb-4">
        <div className="px-2.5 pb-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">
          {heading}
        </div>
        <div className="space-y-0.5">
          {items.map((conv) => {
            const isActive = activeTab === 'chat' && conv.id === activeId;
            return (
              <div
                key={conv.id}
                className={`group flex items-center justify-between gap-1 rounded-xl px-2.5 min-h-[40px] transition-colors ${
                  isActive
                    ? 'bg-eco-50 text-eco-950 dark:bg-eco-950/45 dark:text-eco-100'
                    : 'text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800/70'
                }`}
              >
                <button
                  type="button"
                  onClick={() => {
                    onSelectConversation(conv.id);
                    onClose();
                  }}
                  className="flex min-w-0 flex-1 items-center gap-2.5 py-2 text-start text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-eco-600 rounded-lg"
                >
                  <MessageSquare
                    className={`h-4 w-4 shrink-0 ${
                      isActive
                        ? 'text-eco-600 dark:text-eco-400'
                        : 'text-slate-400 dark:text-slate-500'
                    }`}
                  />
                  <span className="truncate">{conv.title}</span>
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onDeleteConversation(conv.id);
                  }}
                  aria-label={t.deleteChat}
                  title={t.deleteChat}
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-400 opacity-0 transition-opacity hover:bg-slate-200/70 hover:text-rose-600 group-hover:opacity-100 focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-eco-600 dark:hover:bg-slate-700/70 dark:hover:text-rose-400"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <>
      {isOpen && (
        <div
          onClick={onClose}
          className="fixed inset-0 z-40 bg-slate-950/40 backdrop-blur-[1px]"
          aria-hidden="true"
        />
      )}

      <aside
        aria-label={t.brandName}
        aria-hidden={!isOpen}
        className={`fixed inset-y-0 start-0 z-50 flex w-[288px] max-w-[85vw] flex-col border-e border-slate-200 bg-slate-50 shadow-xl transition-transform duration-200 ease-out dark:border-slate-800 dark:bg-[#0F1720] ${
          isOpen
            ? 'translate-x-0'
            : 'pointer-events-none ltr:-translate-x-full rtl:translate-x-full'
        }`}
      >
        {/* Drawer Brand Header with Green EcoBioApp Logo */}
        <div className="flex h-16 items-center justify-between gap-2 border-b border-slate-200/80 bg-white px-4 dark:border-slate-800/80 dark:bg-[#111922]">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full border border-eco-200 bg-white shadow-2xs dark:border-eco-800">
              <EcoLogo size={32} />
            </div>
            <div className="min-w-0">
              <span className="block font-display text-base font-semibold tracking-tight text-slate-900 dark:text-slate-100 whitespace-nowrap">
                {t.brandName}
              </span>
              <span className="block text-[11px] font-medium text-eco-700 dark:text-eco-400 whitespace-nowrap">
                EcoBioTrace · Eco AI
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={t.closeSidebar}
            title={t.closeSidebar}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-eco-600 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* AppSheet Drawer Navigation: Sensors Database & About */}
        <div className="p-3 space-y-1.5 border-b border-slate-200/80 dark:border-slate-800/80">
          <button
            type="button"
            onClick={() => {
              onChangeTab('data');
              onClose();
            }}
            aria-current={activeTab === 'data' ? 'page' : undefined}
            className={`flex w-full min-h-[44px] items-center justify-between gap-2 rounded-xl px-3 py-2 text-sm font-medium transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-eco-600 ${
              activeTab === 'data'
                ? 'bg-eco-600 text-white shadow-2xs dark:bg-eco-500 dark:text-slate-950'
                : 'text-slate-800 hover:bg-slate-200/60 dark:text-slate-200 dark:hover:bg-slate-800/80'
            }`}
          >
            <span className="flex min-w-0 items-center gap-2.5">
              <Database
                className={`h-4 w-4 shrink-0 ${
                  activeTab === 'data'
                    ? 'text-white dark:text-slate-950'
                    : 'text-eco-600 dark:text-eco-400'
                }`}
              />
              <span className="truncate">{t.nav.sensorsDatabase}</span>
            </span>
            <span
              className={`font-mono text-xs tabular-nums ${
                activeTab === 'data'
                  ? 'text-eco-50 dark:text-slate-900'
                  : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              {samplesCount}
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              onOpenAbout();
              onClose();
            }}
            className="flex w-full min-h-[44px] items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-slate-800 transition-colors hover:bg-slate-200/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-eco-600 dark:text-slate-200 dark:hover:bg-slate-800/80 whitespace-nowrap"
          >
            <Info className="h-4 w-4 shrink-0 text-eco-600 dark:text-eco-400" />
            <span className="truncate">{t.nav.about}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              onOpenThresholds();
              onClose();
            }}
            className="flex w-full min-h-[44px] items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-200/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-eco-600 dark:text-slate-300 dark:hover:bg-slate-800/80 whitespace-nowrap"
          >
            <BookOpen className="h-4 w-4 shrink-0 text-eco-600 dark:text-eco-400" />
            <span className="truncate">{t.referenceGuide}</span>
          </button>
        </div>

        {/* Eco AI Recent Chats */}
        <div className="p-3 pb-1">
          <button
            type="button"
            onClick={() => {
              onNewChat();
              onClose();
            }}
            className="flex w-full min-h-[42px] items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-800 shadow-2xs transition-colors hover:border-eco-600/40 hover:bg-eco-50/50 hover:text-eco-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-eco-600 dark:border-slate-700/80 dark:bg-slate-900 dark:text-slate-100 dark:hover:border-eco-500/40 dark:hover:bg-eco-950/30 whitespace-nowrap"
          >
            <Plus className="h-4 w-4 shrink-0 text-eco-600 dark:text-eco-400" />
            <span>{t.newChat}</span>
          </button>
        </div>

        <div className="eco-scroll flex-1 overflow-y-auto px-2.5 py-2">
          {conversations.length === 0 ? (
            <p className="px-3 py-4 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
              {t.noConversations}
            </p>
          ) : (
            <>
              {renderGroup(todayChats, t.today)}
              {renderGroup(earlierChats, t.earlier)}
            </>
          )}
        </div>

        {/* Theme & Language Footer */}
        <div className="border-t border-slate-200/80 p-3 space-y-2 dark:border-slate-800/80">
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={onToggleTheme}
              className="flex flex-1 min-h-[40px] items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-200/60 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-eco-600 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-slate-100 whitespace-nowrap"
            >
              {isDark ? (
                <>
                  <Sun className="h-4 w-4 shrink-0 text-amber-400" />
                  <span className="truncate">{t.themeLight}</span>
                </>
              ) : (
                <>
                  <Moon className="h-4 w-4 shrink-0 text-slate-600" />
                  <span className="truncate">{t.themeDark}</span>
                </>
              )}
            </button>

            {conversations.length > 0 && (
              <button
                type="button"
                onClick={onClearAll}
                title={t.clearHistory}
                aria-label={t.clearHistory}
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-eco-600 dark:hover:bg-rose-950/40 dark:hover:text-rose-400"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            )}
          </div>

          <div
            role="group"
            aria-label="Language"
            className="grid grid-cols-3 gap-1 rounded-xl bg-slate-200/70 p-1 dark:bg-slate-800/80"
          >
            {(
              [
                { code: 'en', label: 'EN' },
                { code: 'fr', label: 'FR' },
                { code: 'ar', label: 'العربية' },
              ] as const
            ).map((item) => {
              const active = language === item.code;
              return (
                <button
                  key={item.code}
                  type="button"
                  onClick={() => onChangeLanguage(item.code)}
                  className={`min-h-[34px] rounded-lg px-2 text-xs font-semibold transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-eco-600 ${
                    active
                      ? 'bg-white text-eco-700 shadow-2xs dark:bg-slate-900 dark:text-eco-300'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>
      </aside>
    </>
  );
}
