import { useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  Crosshair,
  FlaskConical,
  OctagonAlert,
  ShieldCheck,
  X,
} from 'lucide-react';
import type { TranslationBundle } from '../i18n/translations';
import type {
  EcoBioTraceSample,
  PollutantCategory,
  SampleWaterType,
} from '../types/chat';
import { getRiskLevel } from '../utils/riskLevel';

interface AddSampleModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddSample: (sample: Omit<EcoBioTraceSample, 'id' | 'recordedAt'>) => void;
  t: TranslationBundle;
}

const POLLUTANT_OPTIONS: PollutantCategory[] = [
  'nitrates',
  'heavy_metals',
  'hydrocarbons',
  'plastic_pet',
  'pesticides',
];

export function AddSampleModal({
  isOpen,
  onClose,
  onAddSample,
  t,
}: AddSampleModalProps) {
  const [locationName, setLocationName] = useState('');
  const [latitude, setLatitude] = useState('');
  const [longitude, setLongitude] = useState('');
  const [waterType, setWaterType] = useState<SampleWaterType>('surface');
  const [pollutantCategory, setPollutantCategory] =
    useState<PollutantCategory>('nitrates');
  const [nitrateMgL, setNitrateMgL] = useState('');
  const [sensorDevice, setSensorDevice] = useState('Eco Sense');
  const [bioremediation, setBioremediation] = useState('');
  const [edna, setEdna] = useState('');
  const [ecoAiNote, setEcoAiNote] = useState('');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [locating, setLocating] = useState(false);

  if (!isOpen) return null;

  const trimmedNitrate = nitrateMgL.trim();
  const parsedNitrate = Number.parseFloat(trimmedNitrate);
  const hasValidPreviewNitrate =
    trimmedNitrate !== '' && Number.isFinite(parsedNitrate) && parsedNitrate >= 0;
  const previewRisk = hasValidPreviewNitrate ? getRiskLevel(parsedNitrate) : null;

  const handleUseGps = () => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setError(t.addSampleModal.geoError);
      return;
    }
    setLocating(true);
    setError(null);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLatitude(pos.coords.latitude.toFixed(4));
        setLongitude(pos.coords.longitude.toFixed(4));
        setLocating(false);
      },
      () => {
        setError(t.addSampleModal.geoError);
        setLocating(false);
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  const resetForm = () => {
    setLocationName('');
    setLatitude('');
    setLongitude('');
    setWaterType('surface');
    setPollutantCategory('nitrates');
    setNitrateMgL('');
    setSensorDevice('Eco Sense');
    setBioremediation('');
    setEdna('');
    setEcoAiNote('');
    setNotes('');
    setError(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = locationName.trim();
    if (!trimmedName) {
      setError(t.addSampleModal.validationLocation);
      return;
    }

    const latNum = Number.parseFloat(latitude);
    const lngNum = Number.parseFloat(longitude);
    if (
      !Number.isFinite(latNum) ||
      !Number.isFinite(lngNum) ||
      latNum < -90 ||
      latNum > 90 ||
      lngNum < -180 ||
      lngNum > 180
    ) {
      setError(t.addSampleModal.validationCoordinates);
      return;
    }

    let finalNitrate: number | null = null;
    if (trimmedNitrate !== '') {
      const nitrateNum = Number.parseFloat(trimmedNitrate);
      if (!Number.isFinite(nitrateNum) || nitrateNum < 0) {
        setError(t.addSampleModal.validationNitrate);
        return;
      }
      finalNitrate = Number(nitrateNum.toFixed(2));
    }

    onAddSample({
      locationName: trimmedName,
      latitude: Number(latNum.toFixed(5)),
      longitude: Number(lngNum.toFixed(5)),
      waterType,
      pollutantCategory,
      nitrateMgL: finalNitrate,
      sensorDevice: sensorDevice.trim() || 'Eco Sense',
      bioremediation: bioremediation.trim() || undefined,
      edna: edna.trim() || undefined,
      ecoAiNote: ecoAiNote.trim() || undefined,
      notes: notes.trim() || undefined,
    });

    resetForm();
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/45 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-sample-modal-title"
    >
      <div className="w-full max-w-xl rounded-2xl border border-slate-200 bg-white shadow-xl dark:border-slate-800 dark:bg-[#111922]">
        <div className="flex items-start justify-between gap-4 border-b border-slate-200 px-5 py-4 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-eco-50 text-eco-700 dark:bg-eco-950/60 dark:text-eco-300">
              <FlaskConical className="h-4 w-4" />
            </div>
            <div>
              <h2
                id="add-sample-modal-title"
                className="font-display text-base font-semibold text-slate-900 dark:text-slate-100"
              >
                {t.addSampleModal.title}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {t.addSampleModal.subtitle}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              setError(null);
              onClose();
            }}
            aria-label={t.close}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-eco-600 dark:hover:bg-slate-800 dark:hover:text-slate-200"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="max-h-[80vh] overflow-y-auto p-5 space-y-4 eco-scroll">
          <label className="block space-y-1.5">
            <span className="block text-xs font-medium text-slate-700 dark:text-slate-300">
              {t.addSampleModal.locationName}
            </span>
            <input
              type="text"
              value={locationName}
              onChange={(e) => {
                setError(null);
                setLocationName(e.target.value);
              }}
              placeholder={t.addSampleModal.locationPlaceholder}
              className="w-full min-h-[40px] rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-eco-600 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-900/80 dark:text-slate-100 dark:focus:border-eco-500"
            />
          </label>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
                {t.monitoringMap.coordinatesLabel}
              </span>
              <button
                type="button"
                onClick={handleUseGps}
                disabled={locating}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-eco-700 hover:text-eco-800 disabled:opacity-60 dark:text-eco-400 dark:hover:text-eco-300 whitespace-nowrap"
              >
                <Crosshair className="h-3.5 w-3.5" />
                <span>{locating ? t.addSampleModal.locating : t.addSampleModal.useCurrentLocation}</span>
              </button>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <label className="block space-y-1">
                <span className="block text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  {t.addSampleModal.latitude}
                </span>
                <input
                  type="number"
                  step="any"
                  value={latitude}
                  onChange={(e) => {
                    setError(null);
                    setLatitude(e.target.value);
                  }}
                  placeholder="36.2864"
                  className="w-full min-h-[40px] rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 font-mono text-sm tabular-nums text-slate-900 placeholder:text-slate-400 focus:border-eco-600 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-900/80 dark:text-slate-100 dark:focus:border-eco-500"
                />
              </label>

              <label className="block space-y-1">
                <span className="block text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  {t.addSampleModal.longitude}
                </span>
                <input
                  type="number"
                  step="any"
                  value={longitude}
                  onChange={(e) => {
                    setError(null);
                    setLongitude(e.target.value);
                  }}
                  placeholder="7.9511"
                  className="w-full min-h-[40px] rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 font-mono text-sm tabular-nums text-slate-900 placeholder:text-slate-400 focus:border-eco-600 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-900/80 dark:text-slate-100 dark:focus:border-eco-500"
                />
              </label>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <span className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                {t.addSampleModal.waterType}
              </span>
              <div
                role="group"
                aria-label={t.addSampleModal.waterType}
                className="grid grid-cols-2 gap-1 rounded-xl bg-slate-100 p-1 dark:bg-slate-800/80"
              >
                {(['surface', 'groundwater'] as const).map((typeKey) => {
                  const selected = waterType === typeKey;
                  return (
                    <button
                      key={typeKey}
                      type="button"
                      onClick={() => setWaterType(typeKey)}
                      className={`min-h-[36px] rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-eco-600 ${
                        selected
                          ? 'bg-white text-eco-700 shadow-2xs dark:bg-slate-900 dark:text-eco-300'
                          : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-slate-100'
                      }`}
                    >
                      {t.sampleWaterSources[typeKey]}
                    </button>
                  );
                })}
              </div>
            </div>

            <label className="block space-y-1.5">
              <span className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                {t.addSampleModal.pollutantCategory}
              </span>
              <select
                value={pollutantCategory}
                onChange={(e) =>
                  setPollutantCategory(e.target.value as PollutantCategory)
                }
                className="w-full min-h-[42px] rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-sm text-slate-900 focus:border-eco-600 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-900/80 dark:text-slate-100 dark:focus:border-eco-500"
              >
                {POLLUTANT_OPTIONS.map((cat) => (
                  <option key={cat} value={cat}>
                    {t.pollutantCategories[cat]}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="block space-y-1.5">
                <span className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                  {t.addSampleModal.nitrateMgL}
                </span>
                <input
                  type="number"
                  step="0.1"
                  min="0"
                  value={nitrateMgL}
                  onChange={(e) => {
                    setError(null);
                    setNitrateMgL(e.target.value);
                  }}
                  placeholder="--"
                  className="w-full min-h-[40px] rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 font-mono text-sm tabular-nums text-slate-900 placeholder:text-slate-400 focus:border-eco-600 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-900/80 dark:text-slate-100 dark:focus:border-eco-500"
                />
              </label>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                {t.addSampleModal.nitrateOptionalHint}
              </p>
            </div>

            <label className="block space-y-1.5">
              <span className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                {t.addSampleModal.sensorDevice}
              </span>
              <input
                type="text"
                value={sensorDevice}
                onChange={(e) => setSensorDevice(e.target.value)}
                placeholder="Eco Sense (EcoSense)"
                className="w-full min-h-[40px] rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-eco-600 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-900/80 dark:text-slate-100 dark:focus:border-eco-500"
              />
            </label>
          </div>

          {previewRisk && (
            <div className="flex items-center justify-between gap-2 rounded-xl border border-slate-200/90 bg-slate-50 px-3 py-2 text-xs dark:border-slate-800 dark:bg-slate-900/60">
              <span className="text-slate-500 dark:text-slate-400">
                {t.addSampleModal.liveSafetyLabel}
              </span>
              {previewRisk === 'critical' ? (
                <span className="inline-flex items-center gap-1.5 rounded-md border border-[#4A148C]/40 bg-[#F3E5F5] px-2.5 py-0.5 font-semibold text-[#4A148C] dark:border-[#9C4DCC]/60 dark:bg-[#2A0845] dark:text-[#E1BEE7] whitespace-nowrap">
                  <OctagonAlert className="h-3.5 w-3.5 shrink-0" />
                  <span>{t.ecoData.badgeCritical}</span>
                </span>
              ) : previewRisk === 'high' ? (
                <span className="inline-flex items-center gap-1.5 rounded-md border border-[#E53935]/35 bg-[#FFEBEE] px-2.5 py-0.5 font-semibold text-[#C62828] dark:border-[#E53935]/50 dark:bg-[#3A0D0D] dark:text-[#FFCDD2] whitespace-nowrap">
                  <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                  <span>{t.ecoData.badgeHigh}</span>
                </span>
              ) : previewRisk === 'medium' ? (
                <span className="inline-flex items-center gap-1.5 rounded-md border border-[#F9A825]/45 bg-[#FFF8E1] px-2.5 py-0.5 font-semibold text-[#8D5800] dark:border-[#F9A825]/50 dark:bg-[#332400] dark:text-[#FFE082] whitespace-nowrap">
                  <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                  <span>{t.ecoData.badgeMedium}</span>
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 rounded-md border border-[#2E7D32]/35 bg-[#E8F5E9] px-2.5 py-0.5 font-semibold text-[#2E7D32] dark:border-[#66BB6A]/50 dark:bg-[#0D2610] dark:text-[#A5D6A7] whitespace-nowrap">
                  <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
                  <span>{t.ecoData.badgeLow}</span>
                </span>
              )}
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <label className="block space-y-1.5">
              <span className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                {t.addSampleModal.bioremediation}
              </span>
              <input
                type="text"
                value={bioremediation}
                onChange={(e) => setBioremediation(e.target.value)}
                placeholder={t.addSampleModal.bioremediationPlaceholder}
                className="w-full min-h-[40px] rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-eco-600 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-900/80 dark:text-slate-100 dark:focus:border-eco-500"
              />
            </label>

            <label className="block space-y-1.5">
              <span className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                {t.addSampleModal.edna}
              </span>
              <input
                type="text"
                value={edna}
                onChange={(e) => setEdna(e.target.value)}
                placeholder={t.addSampleModal.ednaPlaceholder}
                className="w-full min-h-[40px] rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-eco-600 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-900/80 dark:text-slate-100 dark:focus:border-eco-500"
              />
            </label>
          </div>

          <label className="block space-y-1.5">
            <span className="block text-xs font-medium text-slate-700 dark:text-slate-300">
              {t.addSampleModal.ecoAiNote}
            </span>
            <input
              type="text"
              value={ecoAiNote}
              onChange={(e) => setEcoAiNote(e.target.value)}
              placeholder={t.addSampleModal.ecoAiNotePlaceholder}
              className="w-full min-h-[40px] rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-eco-600 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-900/80 dark:text-slate-100 dark:focus:border-eco-500"
            />
          </label>

          <label className="block space-y-1.5">
            <span className="block text-xs font-medium text-slate-700 dark:text-slate-300">
              {t.addSampleModal.notes}
            </span>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder={t.addSampleModal.notesPlaceholder}
              className="w-full min-h-[40px] rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-eco-600 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-900/80 dark:text-slate-100 dark:focus:border-eco-500"
            />
          </label>

          {error && (
            <p className="text-xs font-medium text-rose-600 dark:text-rose-400">
              {error}
            </p>
          )}

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => {
                setError(null);
                onClose();
              }}
              className="min-h-[40px] rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-eco-600 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800 whitespace-nowrap"
            >
              {t.addSampleModal.cancel}
            </button>
            <button
              type="submit"
              className="min-h-[40px] rounded-xl bg-eco-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-eco-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-eco-600 dark:bg-eco-500 dark:text-slate-950 dark:hover:bg-eco-400 whitespace-nowrap"
            >
              {t.addSampleModal.submit}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
