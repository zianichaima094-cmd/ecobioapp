import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  APIProvider,
  APILoadingStatus,
  AdvancedMarker,
  Map as GoogleMap,
  Pin,
  useApiLoadingStatus,
  useMap,
} from '@vis.gl/react-google-maps';
import {
  AlertCircle,
  AlertTriangle,
  Clock,
  Database,
  Droplets,
  Layers,
  Maximize2,
  MessageSquare,
  OctagonAlert,
  Plus,
  Radio,
  ShieldCheck,
  X,
} from 'lucide-react';
import type { TranslationBundle } from '../i18n/translations';
import type { EcoBioTraceSample, Language } from '../types/chat';
import {
  formatNitrateReading,
  formatSampleTimestamp,
  formatSensorDisplayName,
  getEffectiveRiskLevel,
  getStatusHexColor,
  type RiskLevel,
} from '../utils/riskLevel';

interface MonitoringMapViewProps {
  samples: EcoBioTraceSample[];
  selectedSampleId: string | null;
  onSelectSampleId: (id: string | null) => void;
  onOpenAddModal: () => void;
  onOpenDataLog: () => void;
  onAnalyzeSample: (sample: EcoBioTraceSample) => void;
  language: Language;
  t: TranslationBundle;
}

const DEFAULT_CENTER = { lat: 35.2, lng: 1.0 };

function getPinColors(risk: RiskLevel, statusHex?: string) {
  if (statusHex === '#4A148C' || risk === 'critical') {
    return {
      background: '#4A148C',
      borderColor: '#24043D',
      glyphColor: '#ffffff',
    };
  }
  if (statusHex === '#FB8C00') {
    return {
      background: '#FB8C00',
      borderColor: '#B25E00',
      glyphColor: '#ffffff',
    };
  }
  switch (risk) {
    case 'pending':
      return {
        background: '#64748b',
        borderColor: '#334155',
        glyphColor: '#ffffff',
      };
    case 'high':
      return {
        background: '#E53935',
        borderColor: '#8E0000',
        glyphColor: '#ffffff',
      };
    case 'medium':
      return {
        background: '#F9A825',
        borderColor: '#9A6700',
        glyphColor: '#1e293b',
      };
    case 'low':
      return {
        background: '#2E7D32',
        borderColor: '#1B5E20',
        glyphColor: '#ffffff',
      };
  }
}

function RiskBadge({
  risk,
  statusHex,
  labelOverride,
  t,
}: {
  risk: RiskLevel;
  statusHex: string;
  labelOverride?: string;
  t: TranslationBundle;
}) {
  if (risk === 'pending' && !labelOverride) {
    return (
      <span className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-slate-200 bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-300">
        <Radio className="h-3.5 w-3.5 shrink-0" />
        <span>{t.ecoData.badgePending}</span>
      </span>
    );
  }
  if (statusHex === '#4A148C' || risk === 'critical') {
    return (
      <span className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-[#4A148C]/40 bg-[#F3E5F5] px-2.5 py-1 text-xs font-semibold text-[#4A148C] dark:border-[#9C4DCC]/60 dark:bg-[#2A0845] dark:text-[#E1BEE7]">
        <OctagonAlert className="h-3.5 w-3.5 shrink-0" />
        <span>{labelOverride || t.ecoData.badgeCritical}</span>
      </span>
    );
  }
  if (statusHex === '#FB8C00') {
    return (
      <span className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-[#FB8C00]/45 bg-[#FFF3E0] px-2.5 py-1 text-xs font-semibold text-[#E65100] dark:border-[#FB8C00]/55 dark:bg-[#331B00] dark:text-[#FFCC80]">
        <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
        <span>{labelOverride || t.ecoData.badgeHigh}</span>
      </span>
    );
  }
  if (risk === 'high') {
    return (
      <span className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-[#E53935]/35 bg-[#FFEBEE] px-2.5 py-1 text-xs font-semibold text-[#C62828] dark:border-[#E53935]/50 dark:bg-[#3A0D0D] dark:text-[#FFCDD2]">
        <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
        <span>{labelOverride || t.ecoData.badgeHigh}</span>
      </span>
    );
  }
  if (risk === 'medium') {
    return (
      <span className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-[#F9A825]/45 bg-[#FFF8E1] px-2.5 py-1 text-xs font-semibold text-[#8D5800] dark:border-[#F9A825]/50 dark:bg-[#332400] dark:text-[#FFE082]">
        <AlertCircle className="h-3.5 w-3.5 shrink-0" />
        <span>{labelOverride || t.ecoData.badgeMedium}</span>
      </span>
    );
  }
  return (
    <span className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-[#2E7D32]/35 bg-[#E8F5E9] px-2.5 py-1 text-xs font-semibold text-[#2E7D32] dark:border-[#66BB6A]/50 dark:bg-[#0D2610] dark:text-[#A5D6A7]">
      <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
      <span>{labelOverride || t.ecoData.badgeLow}</span>
    </span>
  );
}

interface BoundsControllerProps {
  samples: EcoBioTraceSample[];
  selectedSampleId: string | null;
  fitTrigger: number;
}

function MapViewportController({
  samples,
  selectedSampleId,
  fitTrigger,
}: BoundsControllerProps) {
  const map = useMap();

  useEffect(() => {
    if (!map || samples.length === 0) return;
    if (selectedSampleId) {
      const target = samples.find((s) => s.id === selectedSampleId);
      if (target) {
        map.panTo({ lat: target.latitude, lng: target.longitude });
        const currentZoom = map.getZoom() ?? 5;
        if (currentZoom < 9) {
          map.setZoom(9);
        }
        return;
      }
    }

    if (samples.length === 1) {
      map.setCenter({ lat: samples[0].latitude, lng: samples[0].longitude });
      map.setZoom(10);
    } else {
      let north = -90;
      let south = 90;
      let east = -180;
      let west = 180;
      for (const s of samples) {
        if (s.latitude > north) north = s.latitude;
        if (s.latitude < south) south = s.latitude;
        if (s.longitude > east) east = s.longitude;
        if (s.longitude < west) west = s.longitude;
      }
      map.fitBounds({ north, south, east, west }, 64);
    }
  }, [map, samples, selectedSampleId, fitTrigger]);

  return null;
}

function MapStatusOverlay({ t }: { t: TranslationBundle }) {
  const status = useApiLoadingStatus();

  if (
    status === APILoadingStatus.FAILED ||
    status === APILoadingStatus.AUTH_FAILURE
  ) {
    return (
      <div className="absolute inset-0 z-20 flex items-center justify-center bg-slate-50/95 p-6 text-center dark:bg-[#0F1720]/95">
        <div className="max-w-md space-y-2 rounded-2xl border border-rose-200 bg-white p-5 dark:border-rose-900/60 dark:bg-[#111922]">
          <AlertTriangle className="mx-auto h-6 w-6 text-rose-600 dark:text-rose-400" />
          <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
            {t.monitoringMap.mapAuthError}
          </p>
        </div>
      </div>
    );
  }

  if (status === APILoadingStatus.LOADING) {
    return (
      <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center bg-slate-50/60 dark:bg-[#0F1720]/60">
        <span className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-medium text-slate-700 shadow-xs dark:border-slate-800 dark:bg-[#111922] dark:text-slate-200">
          {t.monitoringMap.loadingMap}
        </span>
      </div>
    );
  }

  return null;
}

export function MonitoringMapView({
  samples,
  selectedSampleId,
  onSelectSampleId,
  onOpenAddModal,
  onOpenDataLog,
  onAnalyzeSample,
  language,
  t,
}: MonitoringMapViewProps) {
  const [riskFilter, setRiskFilter] = useState<'all' | RiskLevel>('all');
  const [fitTrigger, setFitTrigger] = useState(0);
  const [apiKey, setApiKey] = useState<string>(
    () => import.meta.env.VITE_GOOGLE_MAPS_API_KEY ?? ''
  );
  const [keyResolved, setKeyResolved] = useState<boolean>(
    () => Boolean(import.meta.env.VITE_GOOGLE_MAPS_API_KEY)
  );

  useEffect(() => {
    if (apiKey) {
      setKeyResolved(true);
      return;
    }
    let cancelled = false;
    fetch('/api/maps-config')
      .then((r) => (r.ok ? r.json() : { apiKey: '' }))
      .then((data: { apiKey?: string }) => {
        if (!cancelled) {
          setApiKey(data.apiKey ?? '');
          setKeyResolved(true);
        }
      })
      .catch(() => {
        if (!cancelled) setKeyResolved(true);
      });
    return () => {
      cancelled = true;
    };
  }, [apiKey]);

  const filteredSamples = useMemo(() => {
    const base = samples.filter((s) => {
      if (riskFilter === 'all') return true;
      return getEffectiveRiskLevel(s) === riskFilter;
    });
    return [...base].sort((a, b) => b.latitude - a.latitude);
  }, [samples, riskFilter]);

  const selectedSample = useMemo(
    () => filteredSamples.find((s) => s.id === selectedSampleId) ?? null,
    [filteredSamples, selectedSampleId]
  );

  const handleFitAll = useCallback(() => {
    onSelectSampleId(null);
    setFitTrigger((n) => n + 1);
  }, [onSelectSampleId]);

  const regionCode = language === 'fr' ? 'FR' : language === 'ar' ? 'DZ' : 'US';

  return (
    <div className="flex flex-1 min-h-0 flex-col overflow-hidden px-4 py-3 sm:px-6 sm:py-4">
      <div className="mx-auto flex w-full max-w-7xl flex-1 min-h-0 flex-col gap-3">
        {/* Header & Map Filter Controls */}
        <div className="flex flex-col gap-2.5 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h1 className="font-display text-xl sm:text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-50">
              {t.monitoringMap.title}
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
              {t.monitoringMap.subtitle}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div
              role="group"
              aria-label={t.ecoData.colStatus}
              className="flex items-center gap-1 rounded-xl bg-slate-100 p-1 dark:bg-slate-800/90"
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
                    onClick={() => {
                      setRiskFilter(item.key);
                      onSelectSampleId(null);
                    }}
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

            <button
              type="button"
              onClick={handleFitAll}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-eco-600 dark:border-slate-700 dark:bg-[#101C16] dark:text-slate-200 dark:hover:bg-slate-800 whitespace-nowrap"
            >
              <Maximize2 className="h-3.5 w-3.5 text-eco-600 dark:text-eco-400" />
              <span>{t.monitoringMap.fitAllPins}</span>
            </button>
          </div>
        </div>

        {/* Main Split: Interactive Google Map + AppSheet Station List */}
        <div className="grid flex-1 min-h-0 grid-cols-1 gap-4 lg:grid-cols-12">
          <div className="relative flex min-h-[380px] flex-col overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 dark:border-slate-800 dark:bg-[#0F1720] lg:col-span-8 xl:col-span-9">
            <div className="relative flex-1 min-h-[320px] w-full">
              {!keyResolved ? (
                <div className="flex h-full items-center justify-center p-6 text-sm text-slate-500 dark:text-slate-400">
                  {t.monitoringMap.loadingMap}
                </div>
              ) : !apiKey ? (
                <div className="flex h-full items-center justify-center p-6 text-center">
                  <div className="max-w-md space-y-2 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#101C16]">
                    <AlertTriangle className="mx-auto h-6 w-6 text-amber-500" />
                    <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                      {t.monitoringMap.missingKeyNotice}
                    </p>
                  </div>
                </div>
              ) : (
                <APIProvider
                  apiKey={apiKey}
                  libraries={['marker']}
                  language={language}
                  region={regionCode}
                >
                  <div className="relative h-full w-full">
                    <MapStatusOverlay t={t} />
                    <GoogleMap
                      mapId="DEMO_MAP_ID"
                      defaultCenter={DEFAULT_CENTER}
                      defaultZoom={5}
                      gestureHandling="greedy"
                      mapTypeControl={true}
                      streetViewControl={false}
                      fullscreenControl={true}
                      internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
                      onClick={() => onSelectSampleId(null)}
                      style={{ width: '100%', height: '100%' }}
                    >
                      <MapViewportController
                        samples={filteredSamples}
                        selectedSampleId={selectedSampleId}
                        fitTrigger={fitTrigger}
                      />
                      {filteredSamples.map((sample, idx) => {
                        const risk = getEffectiveRiskLevel(sample);
                        const statusHex = getStatusHexColor(sample);
                        const pinColors = getPinColors(risk, statusHex);
                        const isSelected = selectedSampleId === sample.id;
                        return (
                          <AdvancedMarker
                            key={sample.id}
                            position={{ lat: sample.latitude, lng: sample.longitude }}
                            zIndex={isSelected ? 1000 : idx + 1}
                            title={`${sample.toxicPollutant || sample.locationName} (${formatNitrateReading(sample.nitrateMgL)} mg/L)`}
                            onClick={() => onSelectSampleId(sample.id)}
                          >
                            <Pin
                              background={pinColors.background}
                              borderColor={pinColors.borderColor}
                              glyphColor={pinColors.glyphColor}
                              scale={isSelected ? 1.3 : 1.05}
                            />
                          </AdvancedMarker>
                        );
                      })}
                    </GoogleMap>
                  </div>
                </APIProvider>
              )}

              {/* Quick Add Floating Action Button on Map */}
              {!selectedSample && (
                <button
                  type="button"
                  onClick={onOpenAddModal}
                  title={t.ecoData.quickAddLabel}
                  aria-label={t.ecoData.quickAddLabel}
                  className="absolute bottom-3 end-3 z-10 flex h-12 w-12 items-center justify-center rounded-2xl bg-eco-600 text-white shadow-lg transition-all hover:bg-eco-700 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-eco-600 dark:bg-eco-500 dark:text-slate-950 dark:hover:bg-eco-400"
                >
                  <Plus className="h-5 w-5 stroke-[2.4]" />
                </button>
              )}

              {/* AppSheet-style Summary Card Overlay when a Pin is Tapped */}
              {selectedSample && (() => {
                const risk = getEffectiveRiskLevel(selectedSample);
                const statusHex = getStatusHexColor(selectedSample);
                const isPending = risk === 'pending';
                const nitrateDisplay = formatNitrateReading(selectedSample.nitrateMgL);
                const gaugePercent =
                  selectedSample.nitrateMgL !== null &&
                  Number.isFinite(selectedSample.nitrateMgL)
                    ? Math.min(100, Math.round((selectedSample.nitrateMgL / 120) * 100))
                    : 0;

                return (
                  <section
                    aria-label={selectedSample.locationName}
                    className="absolute inset-x-3 bottom-3 z-20 mx-auto max-w-lg rounded-2xl border border-slate-200 bg-white/98 p-4 shadow-xl backdrop-blur-xs dark:border-slate-700 dark:bg-[#101C16]/98"
                  >
                    <div className="mx-auto mb-2.5 h-1 w-10 rounded-full bg-slate-200 dark:bg-slate-700" />

                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0 flex-1">
                        <h2 className="font-display text-sm sm:text-base font-semibold leading-snug text-slate-900 dark:text-slate-100">
                          {selectedSample.toxicPollutant || selectedSample.locationName}
                        </h2>
                        <div className="mt-1 flex flex-wrap items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                          <span className="inline-flex items-center gap-1 font-medium text-slate-700 dark:text-slate-300">
                            {selectedSample.waterType === 'surface' ? (
                              <Droplets className="h-3.5 w-3.5 text-teal-600 dark:text-teal-400" />
                            ) : (
                              <Layers className="h-3.5 w-3.5 text-eco-600 dark:text-eco-400" />
                            )}
                            <span>{selectedSample.environmentMedium || t.sampleWaterSources[selectedSample.waterType]}</span>
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono text-[11px] tabular-nums">
                            {selectedSample.latitude.toFixed(4)}, {selectedSample.longitude.toFixed(4)}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <RiskBadge
                          risk={risk}
                          statusHex={statusHex}
                          labelOverride={selectedSample.statusColorText}
                          t={t}
                        />
                        <button
                          type="button"
                          onClick={() => onSelectSampleId(null)}
                          aria-label={t.close}
                          className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-eco-600 dark:hover:bg-slate-800 dark:hover:text-slate-200"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </div>
                    </div>

                    <div className="eco-scroll mt-3 max-h-48 space-y-2 overflow-y-auto rounded-xl border border-slate-100 bg-slate-50/80 p-2.5 dark:border-slate-800 dark:bg-[#0F1720]">
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="text-xs font-medium text-slate-600 dark:text-slate-400">
                          {t.ecoData.nitrateSensorLabel}
                        </span>
                        <span
                          className={`font-mono text-base font-semibold tabular-nums whitespace-nowrap ${
                            isPending || selectedSample.nitrateMgL === null
                              ? 'text-slate-400 dark:text-slate-500'
                              : 'text-slate-900 dark:text-slate-50'
                          }`}
                        >
                          {nitrateDisplay} mg/L
                        </span>
                      </div>
                      <div
                        className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200/80 dark:bg-slate-800"
                        aria-hidden="true"
                      >
                        {selectedSample.nitrateMgL !== null && (
                          <div
                            className="h-full rounded-full"
                            style={{
                              width: `${Math.max(4, gaugePercent)}%`,
                              backgroundColor: statusHex,
                            }}
                          />
                        )}
                      </div>
                      <div className="flex items-start justify-between gap-2 pt-1 text-[11px]">
                        <span className="text-slate-500 dark:text-slate-400">
                          {t.ecoData.sensorDeviceLabel}
                        </span>
                        <span className="text-end font-medium text-eco-700 dark:text-eco-400">
                          {formatSensorDisplayName(selectedSample.sensorDevice)}
                        </span>
                      </div>
                      {selectedSample.commonSource && (
                        <div className="flex items-start justify-between gap-2 text-[11px]">
                          <span className="shrink-0 text-slate-500 dark:text-slate-400">
                            {t.ecoData.commonSourceLabel}
                          </span>
                          <span className="text-end font-medium text-slate-800 dark:text-slate-200">
                            {selectedSample.commonSource}
                          </span>
                        </div>
                      )}
                      {selectedSample.bioIndicator && (
                        <div className="flex items-start justify-between gap-2 text-[11px]">
                          <span className="shrink-0 text-slate-500 dark:text-slate-400">
                            {t.ecoData.bioIndicatorLabel}
                          </span>
                          <span className="text-end font-medium text-slate-800 dark:text-slate-200">
                            {selectedSample.bioIndicator}
                          </span>
                        </div>
                      )}
                      {selectedSample.bioremediatorAgent && (
                        <div className="flex items-start justify-between gap-2 text-[11px]">
                          <span className="shrink-0 text-slate-500 dark:text-slate-400">
                            {t.ecoData.bioremediatorAgentLabel}
                          </span>
                          <span className="text-end font-medium text-eco-700 dark:text-eco-300">
                            {selectedSample.bioremediatorAgent}
                          </span>
                        </div>
                      )}
                      {selectedSample.bioremediation && (
                        <div className="flex items-start justify-between gap-2 text-[11px]">
                          <span className="shrink-0 text-slate-500 dark:text-slate-400">
                            {t.ecoData.bioremediationLabel}
                          </span>
                          <span className="text-end font-medium text-slate-800 dark:text-slate-200">
                            {selectedSample.bioremediation}
                          </span>
                        </div>
                      )}
                      {selectedSample.edna && (
                        <div className="flex items-start justify-between gap-2 text-[11px]">
                          <span className="shrink-0 text-slate-500 dark:text-slate-400">
                            {t.ecoData.ednaLabel}
                          </span>
                          <span className="text-end font-medium text-slate-800 dark:text-slate-200">
                            {selectedSample.edna}
                          </span>
                        </div>
                      )}
                      {selectedSample.ecoAiNote && (
                        <div className="flex items-start justify-between gap-2 text-[11px]">
                          <span className="shrink-0 text-slate-500 dark:text-slate-400">
                            {t.ecoData.ecoAiLabel}
                          </span>
                          <span className="text-end font-medium text-eco-700 dark:text-eco-300">
                            {selectedSample.ecoAiNote}
                          </span>
                        </div>
                      )}
                      <div className="flex items-center justify-between gap-2 text-[11px]">
                        <span className="inline-flex items-center gap-1 text-slate-500 dark:text-slate-400">
                          <Clock className="h-3 w-3" />
                          <span>{t.monitoringMap.recordedLabel}</span>
                        </span>
                        <span className="font-mono tabular-nums text-slate-700 dark:text-slate-300">
                          {formatSampleTimestamp(selectedSample.recordedAt, language)}
                        </span>
                      </div>
                    </div>

                    {selectedSample.notes && (
                      <p className="mt-2 line-clamp-2 text-xs text-slate-600 dark:text-slate-400">
                        {selectedSample.notes}
                      </p>
                    )}

                    <div className="mt-3 flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onAnalyzeSample(selectedSample)}
                        className="inline-flex flex-1 min-h-[38px] items-center justify-center gap-1.5 rounded-xl bg-eco-600 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-eco-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-eco-600 dark:bg-eco-500 dark:text-slate-950 dark:hover:bg-eco-400 whitespace-nowrap"
                      >
                        <MessageSquare className="h-3.5 w-3.5 shrink-0" />
                        <span>{t.monitoringMap.analyzeSite}</span>
                      </button>
                      <button
                        type="button"
                        onClick={onOpenDataLog}
                        className="inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-eco-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 whitespace-nowrap"
                      >
                        <Database className="h-3.5 w-3.5 shrink-0 text-eco-600 dark:text-eco-400" />
                        <span>{t.monitoringMap.openInDataLog}</span>
                      </button>
                    </div>
                  </section>
                );
              })()}
            </div>

            {/* 3-Tier Risk Map Legend Footer */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 bg-white/95 px-4 py-2 text-xs dark:border-slate-800 dark:bg-[#101C16]/95">
              <div className="flex flex-wrap items-center gap-4">
                <span className="inline-flex items-center gap-1.5 font-medium text-slate-600 dark:text-slate-300">
                  <Radio className="h-3.5 w-3.5 shrink-0" />
                  <span>{t.monitoringMap.legendPending}</span>
                </span>
                <span className="inline-flex items-center gap-1.5 font-medium text-[#2E7D32] dark:text-[#81C784]">
                  <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
                  <span>{t.monitoringMap.legendLow}</span>
                </span>
                <span className="inline-flex items-center gap-1.5 font-medium text-[#B27300] dark:text-[#FFD54F]">
                  <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                  <span>{t.monitoringMap.legendMedium}</span>
                </span>
                <span className="inline-flex items-center gap-1.5 font-medium text-[#E53935] dark:text-[#EF9A9A]">
                  <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                  <span>{t.monitoringMap.legendHigh}</span>
                </span>
                <span className="inline-flex items-center gap-1.5 font-medium text-[#4A148C] dark:text-[#CE93D8]">
                  <OctagonAlert className="h-3.5 w-3.5 shrink-0" />
                  <span>{t.monitoringMap.legendCritical}</span>
                </span>
              </div>
              <span className="font-mono text-[11px] tabular-nums text-slate-500 dark:text-slate-400">
                {filteredSamples.length} / {samples.length}
              </span>
            </div>
          </div>

          {/* AppSheet-style Station Directory Panel (Desktop Sidebar) */}
          <aside className="hidden lg:flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-[#101C16] lg:col-span-4 xl:col-span-3">
            <div className="border-b border-slate-200 px-4 py-3 dark:border-slate-800">
              <h2 className="font-display text-sm font-semibold text-slate-900 dark:text-slate-100">
                {t.monitoringMap.stationsTitle}
              </h2>
              <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                {t.monitoringMap.tapPinHint}
              </p>
            </div>

            <div className="eco-scroll flex-1 divide-y divide-slate-200 overflow-y-auto dark:divide-slate-800">
              {filteredSamples.length === 0 ? (
                <p className="p-4 text-xs text-slate-500 dark:text-slate-400">
                  {t.monitoringMap.noMatchingStations}
                </p>
              ) : (
                filteredSamples.map((sample) => {
                  const risk = getEffectiveRiskLevel(sample);
                  const statusHex = getStatusHexColor(sample);
                  const active = selectedSampleId === sample.id;

                  return (
                    <button
                      key={sample.id}
                      type="button"
                      onClick={() => onSelectSampleId(sample.id)}
                      className={`w-full px-4 py-3 text-start transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-eco-600 ${
                        active
                          ? 'bg-eco-50/80 dark:bg-eco-950/35'
                          : 'hover:bg-slate-50 dark:hover:bg-slate-900/50'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <span className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                          {sample.toxicPollutant || sample.locationName}
                        </span>
                        <RiskBadge
                          risk={risk}
                          statusHex={statusHex}
                          labelOverride={sample.statusColorText}
                          t={t}
                        />
                      </div>

                      <div className="mt-1.5 flex items-center justify-between gap-2 text-xs">
                        <span className="inline-flex items-center gap-1 text-[11px] text-slate-500 dark:text-slate-400">
                          {sample.waterType === 'surface' ? (
                            <Droplets className="h-3 w-3 text-teal-600 dark:text-teal-400" />
                          ) : (
                            <Layers className="h-3 w-3 text-eco-600 dark:text-eco-400" />
                          )}
                          <span>{t.sampleWaterSources[sample.waterType]}</span>
                        </span>
                        <span className="font-mono text-xs font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                          {formatNitrateReading(sample.nitrateMgL)} mg/L
                        </span>
                      </div>

                      <div className="mt-1 font-mono text-[10px] tabular-nums text-slate-400 dark:text-slate-500">
                        {formatSampleTimestamp(sample.recordedAt, language)}
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
