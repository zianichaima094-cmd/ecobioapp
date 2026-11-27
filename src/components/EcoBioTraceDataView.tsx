import { useMemo, useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  Check,
  Clock,
  Cpu,
  Droplets,
  Layers,
  LayoutGrid,
  List,
  MapPin,
  MessageSquare,
  OctagonAlert,
  Plus,
  Radio,
  RefreshCw,
  Search,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import type { TranslationBundle } from '../i18n/translations';
import type {
  EcoBioTraceSample,
  Language,
  LiveSensorStatus,
  PollutantCategory,
  SampleWaterType,
} from '../types/chat';
import {
  formatNitrateReading,
  formatSampleTimestamp,
  formatSensorDisplayName,
  getEffectiveRiskLevel,
  getStatusHexColor,
  type RiskLevel,
} from '../utils/riskLevel';

interface EcoBioTraceDataViewProps {
  samples: EcoBioTraceSample[];
  liveSensorStatus: LiveSensorStatus | null;
  syncState: 'idle' | 'syncing' | 'ok' | 'error';
  onOpenAddModal: () => void;
  onOpenSyncModal: () => void;
  onRefreshSync: () => Promise<boolean>;
  onDeleteSample: (id: string) => void;
  onViewOnMap: (sampleId: string) => void;
  onAnalyzeSample: (sample: EcoBioTraceSample) => void;
  language: Language;
  t: TranslationBundle;
}

const POLLUTANT_CATEGORIES: PollutantCategory[] = [
  'heavy_metals',
  'hydrocarbons',
  'plastic_pet',
  'pesticides',
  'nitrates',
];

function RiskBadge({
  level,
  hexColor,
  labelOverride,
  t,
}: {
  level: RiskLevel;
  hexColor: string;
  labelOverride?: string;
  t: TranslationBundle;
}) {
  const isPurple = hexColor.toUpperCase() === '#4A148C' || level === 'critical';
  const isOrange = hexColor.toUpperCase() === '#FB8C00';

  if (level === 'pending' && !labelOverride) {
    return (
      <span className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-300">
        <Radio className="h-3.5 w-3.5 shrink-0" />
        <span>{t.ecoData.badgePending}</span>
      </span>
    );
  }
  if (isPurple) {
    return (
      <span className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-[#4A148C]/45 bg-[#F3E5F5] px-2.5 py-1 text-xs font-semibold text-[#4A148C] dark:border-[#9C4DCC]/60 dark:bg-[#2A0845] dark:text-[#E1BEE7]">
        <OctagonAlert className="h-3.5 w-3.5 shrink-0" />
        <span>{labelOverride || t.ecoData.badgeCritical}</span>
      </span>
    );
  }
  if (isOrange) {
    return (
      <span className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-[#FB8C00]/45 bg-[#FFF3E0] px-2.5 py-1 text-xs font-semibold text-[#E65100] dark:border-[#FB8C00]/55 dark:bg-[#331B00] dark:text-[#FFCC80]">
        <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
        <span>{labelOverride || t.ecoData.badgeHigh}</span>
      </span>
    );
  }
  if (level === 'high') {
    return (
      <span className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-[#E53935]/35 bg-[#FFEBEE] px-2.5 py-1 text-xs font-semibold text-[#C62828] dark:border-[#E53935]/50 dark:bg-[#3A0D0D] dark:text-[#FFCDD2]">
        <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
        <span>{labelOverride || t.ecoData.badgeHigh}</span>
      </span>
    );
  }
  if (level === 'medium') {
    return (
      <span className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-[#F9A825]/45 bg-[#FFF8E1] px-2.5 py-1 text-xs font-semibold text-[#8D5800] dark:border-[#F9A825]/50 dark:bg-[#332400] dark:text-[#FFE082]">
        <AlertCircle className="h-3.5 w-3.5 shrink-0" />
        <span>{labelOverride || t.ecoData.badgeMedium}</span>
      </span>
    );
  }
  return (
    <span className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-[#2E7D32]/35 bg-[#E8F5E9] px-2.5 py-1 text-xs font-semibold text-[#2E7D32] dark:border-[#66BB6A]/50 dark:bg-[#0D2610] dark:text-[#A5D6A7]">
      <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
      <span>{labelOverride || t.ecoData.badgeLow}</span>
    </span>
  );
}

export function EcoBioTraceDataView({
  samples,
  liveSensorStatus,
  syncState,
  onOpenAddModal,
  onOpenSyncModal,
  onRefreshSync,
  onDeleteSample,
  onViewOnMap,
  onAnalyzeSample,
  language,
  t,
}: EcoBioTraceDataViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [waterFilter, setWaterFilter] = useState<'all' | SampleWaterType>('all');
  const [riskFilter, setRiskFilter] = useState<'all' | RiskLevel>('all');
  const [pollutantFilter, setPollutantFilter] = useState<'all' | PollutantCategory>('all');
  const [layoutMode, setLayoutMode] = useState<'cards' | 'list'>('cards');
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncConfirmed, setSyncConfirmed] = useState(false);

  const stats = useMemo(() => {
    let low = 0;
    let medium = 0;
    let high = 0;
    let critical = 0;
    for (const s of samples) {
      const level = getEffectiveRiskLevel(s);
      if (level === 'low') low += 1;
      else if (level === 'medium') medium += 1;
      else if (level === 'high') high += 1;
      else if (level === 'critical') critical += 1;
    }
    return {
      total: samples.length,
      low,
      medium,
      high,
      critical,
    };
  }, [samples]);

  const filteredSamples = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return samples.filter((sample) => {
      if (waterFilter !== 'all' && sample.waterType !== waterFilter) {
        return false;
      }
      const level = getEffectiveRiskLevel(sample);
      if (riskFilter !== 'all' && level !== riskFilter) {
        return false;
      }
      if (pollutantFilter !== 'all' && sample.pollutantCategory !== pollutantFilter) {
        return false;
      }
      if (!q) return true;

      const pollutantLabel = t.pollutantCategories[sample.pollutantCategory].toLowerCase();
      const waterLabel = t.sampleWaterSources[sample.waterType].toLowerCase();
      const coords = `${sample.latitude.toFixed(4)}, ${sample.longitude.toFixed(4)}`;
      const device = formatSensorDisplayName(sample.sensorDevice).toLowerCase();
      return (
        sample.locationName.toLowerCase().includes(q) ||
        coords.includes(q) ||
        pollutantLabel.includes(q) ||
        waterLabel.includes(q) ||
        device.includes(q) ||
        (sample.toxicPollutant?.toLowerCase().includes(q) ?? false) ||
        (sample.commonSource?.toLowerCase().includes(q) ?? false) ||
        (sample.bioIndicator?.toLowerCase().includes(q) ?? false) ||
        (sample.bioremediatorAgent?.toLowerCase().includes(q) ?? false) ||
        (sample.bioremediation?.toLowerCase().includes(q) ?? false) ||
        (sample.edna?.toLowerCase().includes(q) ?? false) ||
        (sample.ecoAiNote?.toLowerCase().includes(q) ?? false) ||
        (sample.statusColorText?.toLowerCase().includes(q) ?? false) ||
        (sample.notes?.toLowerCase().includes(q) ?? false)
      );
    });
  }, [samples, searchQuery, waterFilter, riskFilter, pollutantFilter, t]);

  const resetFilters = () => {
    setSearchQuery('');
    setWaterFilter('all');
    setRiskFilter('all');
    setPollutantFilter('all');
  };

  const handleSyncClick = async () => {
    if (isSyncing) return;
    setIsSyncing(true);
    try {
      const synced = await onRefreshSync();
      if (synced) {
        setSyncConfirmed(true);
        window.setTimeout(() => setSyncConfirmed(false), 2000);
      }
    } finally {
      setIsSyncing(false);
    }
  };

  return (
    <div className="relative flex flex-1 min-h-0 flex-col overflow-hidden">
      <div className="eco-scroll flex-1 overflow-y-auto px-4 pt-5 pb-28 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-6xl space-y-5">
          {/* Header */}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div className="space-y-1">
              <h1 className="font-display text-xl sm:text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-50">
                {t.ecoData.title}
              </h1>
              <p className="text-sm text-slate-600 dark:text-slate-400">
                {t.ecoData.subtitle}
              </p>
              <p className="font-mono text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                {t.ecoData.whoReferenceNote}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
              {syncConfirmed && (
                <div
                  role="status"
                  aria-live="polite"
                  className="inline-flex items-center gap-1.5 rounded-xl border border-eco-200 bg-eco-50 px-3 py-1.5 text-xs font-medium text-eco-700 dark:border-eco-900/70 dark:bg-eco-950/45 dark:text-eco-300"
                >
                  <Check className="h-3.5 w-3.5 shrink-0" />
                  <span>{t.ecoData.syncedNotice}</span>
                </div>
              )}

              <button
                type="button"
                onClick={onOpenSyncModal}
                className="inline-flex min-h-[40px] items-center gap-2 rounded-xl border border-eco-200 bg-white px-3.5 py-2 text-xs font-semibold text-eco-700 shadow-2xs transition-colors hover:border-eco-600/50 hover:bg-eco-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-eco-600 dark:border-eco-900/60 dark:bg-[#101C16] dark:text-eco-300 dark:hover:bg-eco-950/50 whitespace-nowrap"
              >
                <Cpu className="h-4 w-4 shrink-0" />
                <span>{t.ecoData.syncSheetsBtn}</span>
              </button>
            </div>
          </div>

          {/* Live Google Sheets / Eco sens Sync Strip */}
          {(liveSensorStatus || syncState === 'syncing' || syncState === 'error') && (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-eco-200/80 bg-white px-3.5 py-2.5 text-xs shadow-2xs dark:border-eco-900/50 dark:bg-[#101C16]">
              <div className="flex items-center gap-2 min-w-0">
                <span
                  className={`h-2 w-2 shrink-0 rounded-full ${
                    syncState === 'syncing'
                      ? 'animate-pulse bg-[#F9A825]'
                      : syncState === 'error'
                        ? 'bg-[#E53935]'
                        : 'bg-[#2E7D32]'
                  }`}
                />
                <span className="font-semibold text-slate-800 dark:text-slate-100">
                  {formatSensorDisplayName(liveSensorStatus?.device)}
                </span>
                <span className="text-slate-400">·</span>
                <span className="truncate text-slate-600 dark:text-slate-300">
                  {syncState === 'syncing'
                    ? t.ecoData.syncing
                    : syncState === 'error'
                      ? t.ecoData.liveSensorError
                      : liveSensorStatus?.nitrateMgL !== null &&
                          liveSensorStatus?.nitrateMgL !== undefined
                        ? `${t.ecoData.liveSensorConnected} (${liveSensorStatus.nitrateMgL.toFixed(1)} mg/L)`
                        : t.ecoData.liveSensorStandby}
                </span>
              </div>
              {liveSensorStatus?.syncedAt && (
                <span className="font-mono text-[11px] tabular-nums text-slate-500 dark:text-slate-400">
                  {formatSampleTimestamp(liveSensorStatus.syncedAt, language)}
                </span>
              )}
            </div>
          )}

          {/* Summary Metrics Strip */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            <div className="rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-3 dark:border-slate-800 dark:bg-[#0F1720]">
              <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                {t.ecoData.totalSamples}
              </div>
              <div className="mt-1 font-mono text-2xl font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                {stats.total}
              </div>
            </div>

            <div className="rounded-xl border border-[#2E7D32]/25 bg-[#E8F5E9]/55 px-4 py-3 dark:border-[#2E7D32]/40 dark:bg-[#0B200E]">
              <div className="text-xs font-medium text-[#2E7D32] dark:text-[#81C784]">
                {t.ecoData.lowRiskCount}
              </div>
              <div className="mt-1 font-mono text-2xl font-semibold tabular-nums text-[#2E7D32] dark:text-[#81C784]">
                {stats.low}
              </div>
            </div>

            <div className="rounded-xl border border-[#F9A825]/35 bg-[#FFF8E1]/65 px-4 py-3 dark:border-[#F9A825]/40 dark:bg-[#261B00]">
              <div className="text-xs font-medium text-[#8D5800] dark:text-[#FFD54F]">
                {t.ecoData.mediumRiskCount}
              </div>
              <div className="mt-1 font-mono text-2xl font-semibold tabular-nums text-[#B27300] dark:text-[#FFD54F]">
                {stats.medium}
              </div>
            </div>

            <div className="rounded-xl border border-[#E53935]/30 bg-[#FFEBEE]/65 px-4 py-3 dark:border-[#E53935]/40 dark:bg-[#2B0A0A]">
              <div className="text-xs font-medium text-[#C62828] dark:text-[#EF9A9A]">
                {t.ecoData.highRiskCount}
              </div>
              <div className="mt-1 font-mono text-2xl font-semibold tabular-nums text-[#E53935] dark:text-[#EF9A9A]">
                {stats.high}
              </div>
            </div>

            <div className="col-span-2 rounded-xl border border-[#4A148C]/35 bg-[#F3E5F5]/70 px-4 py-3 sm:col-span-1 dark:border-[#9C4DCC]/45 dark:bg-[#23073A]">
              <div className="text-xs font-medium text-[#4A148C] dark:text-[#CE93D8]">
                {t.ecoData.criticalRiskCount}
              </div>
              <div className="mt-1 font-mono text-2xl font-semibold tabular-nums text-[#4A148C] dark:text-[#E1BEE7]">
                {stats.critical}
              </div>
            </div>
          </div>

          {/* Search & Filter Toolbar */}
          <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-[#101C16]">
            <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={t.ecoData.searchPlaceholder}
                  aria-label={t.ecoData.searchPlaceholder}
                  className="w-full min-h-[40px] rounded-xl border border-slate-200 bg-slate-50/80 ps-9 pe-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-eco-600 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-900/80 dark:text-slate-100 dark:focus:border-eco-500"
                />
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <div
                  role="group"
                  aria-label={t.ecoData.colWaterType}
                  className="flex items-center gap-1 rounded-xl bg-slate-100 p-1 dark:bg-slate-800/90"
                >
                  {(['all', 'surface', 'groundwater'] as const).map((key) => {
                    const active = waterFilter === key;
                    const label =
                      key === 'all' ? t.ecoData.filterAll : t.sampleWaterSources[key];
                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() => setWaterFilter(key)}
                        className={`min-h-[32px] rounded-lg px-2.5 text-xs font-medium transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-eco-600 ${
                          active
                            ? 'bg-white text-eco-700 shadow-2xs dark:bg-slate-900 dark:text-eco-300'
                            : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-slate-100'
                        }`}
                      >
                        {label}
                      </button>
                    );
                  })}
                </div>

                <div
                  role="group"
                  aria-label={t.ecoData.colStatus}
                  className="flex flex-wrap items-center gap-1 rounded-xl bg-slate-100 p-1 dark:bg-slate-800/90"
                >
                  {(
                    [
                      { key: 'all', label: t.ecoData.filterRiskAll },
                      { key: 'pending', label: t.ecoData.filterPending },
                      { key: 'low', label: t.ecoData.filterLow },
                      { key: 'medium', label: t.ecoData.filterMedium },
                      { key: 'high', label: t.ecoData.filterHigh },
                      { key: 'critical', label: t.ecoData.filterCritical },
                    ] as const
                  ).map((item) => {
                    const active = riskFilter === item.key;
                    return (
                      <button
                        key={item.key}
                        type="button"
                        onClick={() => setRiskFilter(item.key)}
                        className={`min-h-[32px] rounded-lg px-2.5 text-xs font-medium transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-eco-600 ${
                          active
                            ? 'bg-white text-eco-700 shadow-2xs dark:bg-slate-900 dark:text-eco-300'
                            : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-slate-100'
                        }`}
                      >
                        {item.label}
                      </button>
                    );
                  })}
                </div>

                <select
                  value={pollutantFilter}
                  onChange={(e) =>
                    setPollutantFilter(e.target.value as 'all' | PollutantCategory)
                  }
                  aria-label={t.ecoData.colPollutant}
                  className="min-h-[40px] rounded-xl border border-slate-200 bg-slate-50/80 px-3 py-1.5 text-xs font-medium text-slate-700 focus:border-eco-600 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-900/80 dark:text-slate-200 dark:focus:border-eco-500"
                >
                  <option value="all">{t.ecoData.filterAllPollutants}</option>
                  {POLLUTANT_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {t.pollutantCategories[cat]}
                    </option>
                  ))}
                </select>

                {/* Card / List Layout Toggle */}
                <div
                  role="group"
                  aria-label="Layout view"
                  className="flex items-center gap-1 rounded-xl bg-slate-100 p-1 dark:bg-slate-800/90"
                >
                  <button
                    type="button"
                    onClick={() => setLayoutMode('cards')}
                    aria-pressed={layoutMode === 'cards'}
                    className={`inline-flex min-h-[32px] items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium transition-colors whitespace-nowrap ${
                      layoutMode === 'cards'
                        ? 'bg-white text-eco-700 shadow-2xs dark:bg-slate-900 dark:text-eco-300'
                        : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-slate-100'
                    }`}
                  >
                    <LayoutGrid className="h-3.5 w-3.5 shrink-0" />
                    <span>{t.ecoData.viewCardsLabel}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setLayoutMode('list')}
                    aria-pressed={layoutMode === 'list'}
                    className={`inline-flex min-h-[32px] items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium transition-colors whitespace-nowrap ${
                      layoutMode === 'list'
                        ? 'bg-white text-eco-700 shadow-2xs dark:bg-slate-900 dark:text-eco-300'
                        : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-slate-100'
                    }`}
                  >
                    <List className="h-3.5 w-3.5 shrink-0" />
                    <span>{t.ecoData.viewListLabel}</span>
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* AppSheet-Style Card / List Layout or Empty State */}
          {filteredSamples.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-slate-50/50 px-6 py-12 text-center dark:border-slate-700 dark:bg-[#0F1720]">
              <p className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
                {t.ecoData.emptyTitle}
              </p>
              <p className="mt-1 max-w-md text-sm text-slate-500 dark:text-slate-400">
                {t.ecoData.emptySubtitle}
              </p>
              <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
                {(searchQuery || waterFilter !== 'all' || riskFilter !== 'all' || pollutantFilter !== 'all') && (
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="min-h-[40px] rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 whitespace-nowrap"
                  >
                    {t.ecoData.resetFilters}
                  </button>
                )}
                <button
                  type="button"
                  onClick={onOpenAddModal}
                  className="inline-flex min-h-[40px] items-center gap-2 rounded-xl bg-eco-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-eco-700 dark:bg-eco-500 dark:text-slate-950 dark:hover:bg-eco-400 whitespace-nowrap"
                >
                  <Plus className="h-4 w-4" />
                  <span>{t.ecoData.addNewSample}</span>
                </button>
              </div>
            </div>
          ) : (
            <div
              className={
                layoutMode === 'list'
                  ? 'flex flex-col gap-3.5'
                  : 'grid grid-cols-1 gap-4 lg:grid-cols-2'
              }
            >
              {filteredSamples.map((sample) => {
                const risk = getEffectiveRiskLevel(sample);
                const statusHex = getStatusHexColor(sample);
                const isPending = risk === 'pending';
                const nitrateValueText = formatNitrateReading(sample.nitrateMgL);
                const gaugePercent =
                  sample.nitrateMgL !== null && Number.isFinite(sample.nitrateMgL)
                    ? Math.min(100, Math.round((sample.nitrateMgL / 120) * 100))
                    : 0;
                const coordsText = `${sample.latitude.toFixed(4)}, ${sample.longitude.toFixed(4)}`;
                const primaryHeadline = sample.toxicPollutant || sample.locationName;

                return (
                  <article
                    key={sample.id}
                    className="flex flex-col justify-between overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xs transition-colors hover:border-eco-600/45 dark:border-slate-800 dark:bg-[#101C16] dark:hover:border-eco-500/45"
                  >
                    {/* Status Color Accent Strip */}
                    <div
                      className="h-1.5 w-full shrink-0"
                      style={{ backgroundColor: statusHex }}
                      aria-hidden="true"
                    />

                    <div className="p-4 sm:p-5 space-y-3.5">
                      {/* Card Header: Toxic Pollutant / Station Title, Environment, Location & Status Color Badge */}
                      <div className="flex flex-wrap items-start justify-between gap-2.5">
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            {sample.sheetRowId !== undefined && (
                              <span className="inline-flex items-center rounded-md bg-eco-50 px-1.5 py-0.5 font-mono text-[11px] font-semibold text-eco-700 dark:bg-eco-950/60 dark:text-eco-300">
                                #{sample.sheetRowId}
                              </span>
                            )}
                            <h2 className="font-display text-[15px] sm:text-base font-semibold leading-snug text-slate-900 dark:text-slate-100">
                              {primaryHeadline}
                            </h2>
                          </div>

                          <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
                            <span className="inline-flex items-center gap-1 font-medium text-slate-700 dark:text-slate-300">
                              {sample.waterType === 'surface' ? (
                                <Droplets className="h-3.5 w-3.5 shrink-0 text-teal-600 dark:text-teal-400" />
                              ) : (
                                <Layers className="h-3.5 w-3.5 shrink-0 text-eco-600 dark:text-eco-400" />
                              )}
                              <span>{sample.environmentMedium || t.sampleWaterSources[sample.waterType]}</span>
                            </span>
                            <span aria-hidden="true">·</span>
                            <span className="inline-flex items-center gap-1 font-mono text-[11px] tabular-nums text-slate-600 dark:text-slate-300">
                              <MapPin className="h-3 w-3 shrink-0 text-eco-600 dark:text-eco-400" />
                              <span>{coordsText}</span>
                            </span>
                          </div>
                        </div>

                        <RiskBadge
                          level={risk}
                          hexColor={statusHex}
                          labelOverride={sample.statusColorText}
                          t={t}
                        />
                      </div>

                      {/* ESP32 Eco sens Nitrate Reading Strip */}
                      <div className="space-y-1.5 rounded-xl border border-slate-100 bg-slate-50/75 p-3 dark:border-slate-800/80 dark:bg-[#0F1720]">
                        <div className="flex flex-wrap items-baseline justify-between gap-2">
                          <span className="text-xs font-medium text-slate-600 dark:text-slate-400">
                            {t.ecoData.nitrateSensorLabel} ·{' '}
                            <strong className="font-semibold text-eco-700 dark:text-eco-400">
                              {formatSensorDisplayName(sample.sensorDevice)}
                            </strong>
                          </span>
                          <div className="whitespace-nowrap">
                            <span
                              className={`font-mono text-lg font-semibold tabular-nums ${
                                isPending || sample.nitrateMgL === null
                                  ? 'text-slate-400 dark:text-slate-500'
                                  : 'text-slate-900 dark:text-slate-50'
                              }`}
                            >
                              {nitrateValueText}
                            </span>{' '}
                            <span className="font-mono text-xs text-slate-500 dark:text-slate-400">
                              mg/L
                            </span>
                          </div>
                        </div>

                        <div
                          className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200/80 dark:bg-slate-800"
                          aria-hidden="true"
                        >
                          {sample.nitrateMgL !== null && (
                            <div
                              className="h-full rounded-full transition-all"
                              style={{
                                width: `${Math.max(4, gaugePercent)}%`,
                                backgroundColor: statusHex,
                              }}
                            />
                          )}
                        </div>

                        {sample.nitrateMgL === null && (
                          <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                            {t.ecoData.awaitingSensor}
                          </p>
                        )}
                      </div>

                      {/* Organized EcoBio-Trace Fields */}
                      <dl
                        className={
                          layoutMode === 'list'
                            ? 'grid grid-cols-1 gap-x-6 gap-y-2.5 border-t border-slate-100 pt-3 text-xs md:grid-cols-2 dark:border-slate-800/80'
                            : 'space-y-2.5 border-t border-slate-100 pt-3 text-xs dark:border-slate-800/80'
                        }
                      >
                        <div className="space-y-0.5">
                          <dt className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                            {t.ecoData.toxicPollutantLabel}
                          </dt>
                          <dd className="font-medium text-slate-900 dark:text-slate-100">
                            {sample.toxicPollutant || t.pollutantCategories[sample.pollutantCategory]}
                          </dd>
                        </div>

                        {sample.commonSource && (
                          <div className="space-y-0.5">
                            <dt className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                              {t.ecoData.commonSourceLabel}
                            </dt>
                            <dd className="leading-relaxed text-slate-700 dark:text-slate-300">
                              {sample.commonSource}
                            </dd>
                          </div>
                        )}

                        {sample.bioIndicator && (
                          <div className="space-y-0.5">
                            <dt className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                              {t.ecoData.bioIndicatorLabel}
                            </dt>
                            <dd className="leading-relaxed text-slate-700 dark:text-slate-300">
                              {sample.bioIndicator}
                            </dd>
                          </div>
                        )}

                        {sample.bioremediatorAgent && (
                          <div className="space-y-0.5">
                            <dt className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                              {t.ecoData.bioremediatorAgentLabel}
                            </dt>
                            <dd className="leading-relaxed font-medium text-eco-800 dark:text-eco-300">
                              {sample.bioremediatorAgent}
                            </dd>
                          </div>
                        )}

                        {sample.bioremediation && (
                          <div className="space-y-0.5">
                            <dt className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                              {t.ecoData.bioremediationLabel}
                            </dt>
                            <dd className="leading-relaxed text-slate-700 dark:text-slate-300">
                              {sample.bioremediation}
                            </dd>
                          </div>
                        )}

                        {sample.edna && (
                          <div className="space-y-0.5">
                            <dt className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                              {t.ecoData.ednaLabel}
                            </dt>
                            <dd className="leading-relaxed text-slate-700 dark:text-slate-300">
                              {sample.edna}
                            </dd>
                          </div>
                        )}

                        {sample.ecoAiNote && (
                          <div className="space-y-0.5 rounded-xl border border-eco-200/70 bg-eco-50/55 p-2.5 dark:border-eco-900/50 dark:bg-eco-950/30 md:col-span-2">
                            <dt className="text-[11px] font-semibold text-eco-800 dark:text-eco-300">
                              {t.ecoData.ecoAiLabel}
                            </dt>
                            <dd className="leading-relaxed text-slate-800 dark:text-slate-200">
                              {sample.ecoAiNote}
                            </dd>
                          </div>
                        )}

                        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-2 dark:border-slate-800/70 md:col-span-2">
                          <div className="inline-flex items-center gap-2">
                            <span className="text-[11px] text-slate-500 dark:text-slate-400">
                              {t.ecoData.locationLabel}:
                            </span>
                            <span className="font-mono text-[11px] tabular-nums text-slate-800 dark:text-slate-200">
                              {coordsText}
                            </span>
                          </div>

                          <div className="inline-flex items-center gap-1.5">
                            <span
                              className="h-2.5 w-2.5 shrink-0 rounded-full"
                              style={{ backgroundColor: statusHex }}
                              aria-hidden="true"
                            />
                            <span className="font-mono text-[11px] text-slate-600 dark:text-slate-300">
                              {statusHex}
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center justify-between gap-3 md:col-span-2">
                          <dt className="inline-flex shrink-0 items-center gap-1 text-slate-500 dark:text-slate-400">
                            <Clock className="h-3.5 w-3.5" />
                            <span>{t.ecoData.colTimestamp}</span>
                          </dt>
                          <dd className="font-mono text-[11px] tabular-nums text-slate-700 dark:text-slate-300">
                            {formatSampleTimestamp(sample.recordedAt, language)}
                          </dd>
                        </div>

                        {sample.notes && (
                          <div className="pt-0.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400 md:col-span-2">
                            {sample.notes}
                          </div>
                        )}
                      </dl>
                    </div>

                    {/* Card Action Bar */}
                    <div className="flex items-center justify-between gap-2 border-t border-slate-100 px-3 py-2.5 dark:border-slate-800/80">
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => onViewOnMap(sample.id)}
                          className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium text-eco-700 transition-colors hover:bg-eco-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-eco-600 dark:text-eco-300 dark:hover:bg-eco-950/40 whitespace-nowrap"
                        >
                          <MapPin className="h-3.5 w-3.5 shrink-0" />
                          <span>{t.ecoData.viewOnMap}</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => onAnalyzeSample(sample)}
                          className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-eco-600 dark:text-slate-300 dark:hover:bg-slate-800 whitespace-nowrap"
                        >
                          <MessageSquare className="h-3.5 w-3.5 shrink-0" />
                          <span>{t.ecoData.analyzeWithAi}</span>
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => onDeleteSample(sample.id)}
                        title={t.ecoData.deleteSample}
                        aria-label={t.ecoData.deleteSample}
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-eco-600 dark:hover:bg-rose-950/40 dark:hover:text-rose-400"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* AppSheet-style Floating Action Buttons (Quick Add + & Refresh/Sync) */}
      <div className="pointer-events-none absolute bottom-4 end-4 z-20 flex flex-col items-center gap-3 sm:bottom-6 sm:end-6">
        <button
          type="button"
          onClick={() => void handleSyncClick()}
          title={t.ecoData.refreshSyncLabel}
          aria-label={t.ecoData.refreshSyncLabel}
          className="pointer-events-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-slate-200 bg-white text-slate-700 shadow-md transition-all hover:border-eco-500/50 hover:text-eco-700 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-eco-600 dark:border-slate-700 dark:bg-[#16202B] dark:text-slate-200 dark:hover:text-eco-300"
        >
          <RefreshCw
            className={`h-5 w-5 ${isSyncing ? 'animate-spin text-eco-600 dark:text-eco-400' : ''}`}
          />
        </button>

        <button
          type="button"
          onClick={onOpenAddModal}
          title={t.ecoData.quickAddLabel}
          aria-label={t.ecoData.quickAddLabel}
          className="pointer-events-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-eco-600 text-white shadow-lg transition-all hover:bg-eco-700 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-eco-600 focus-visible:ring-offset-2 dark:bg-eco-500 dark:text-slate-950 dark:hover:bg-eco-400"
        >
          <Plus className="h-6 w-6 stroke-[2.4]" />
        </button>
      </div>
    </div>
  );
}

