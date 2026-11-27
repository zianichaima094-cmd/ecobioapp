import { useState } from 'react';
import { FlaskConical, X } from 'lucide-react';
import type { TranslationBundle } from '../i18n/translations';
import type { LabSampleForm, Language } from '../types/chat';

interface SampleModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmitPrompt: (prompt: string) => void;
  language: Language;
  t: TranslationBundle;
}

const INITIAL_FORM: LabSampleForm = {
  waterType: 'groundwater',
  nitrate: '',
  nitrite: '',
  ammonium: '',
  phosphate: '',
  dissolvedOxygen: '',
  ph: '',
  turbidity: '',
  eptIndex: '',
  notes: '',
};

export function SampleModal({
  isOpen,
  onClose,
  onSubmitPrompt,
  language,
  t,
}: SampleModalProps) {
  const [form, setForm] = useState<LabSampleForm>(INITIAL_FORM);
  const [validationError, setValidationError] = useState(false);

  if (!isOpen) return null;

  const handleLoadExample = () => {
    setValidationError(false);
    setForm({
      waterType: 'surface',
      nitrate: '54.5',
      nitrite: '0.28',
      ammonium: '0.65',
      phosphate: '0.42',
      dissolvedOxygen: '5.1',
      ph: '7.8',
      turbidity: '14.2',
      eptIndex: '4 EPT taxa (IBGN 9/20)',
      notes:
        language === 'ar'
          ? 'قرب أراضٍ زراعية مع ازدهار طحلبي خفيف'
          : language === 'fr'
            ? 'Proche de parcelles agricoles, léger développement algal'
            : 'Downstream of agricultural fields with early algal film',
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const hasAnyValue =
      form.nitrate.trim() ||
      form.nitrite.trim() ||
      form.ammonium.trim() ||
      form.phosphate.trim() ||
      form.dissolvedOxygen.trim() ||
      form.ph.trim() ||
      form.turbidity.trim() ||
      form.eptIndex.trim() ||
      form.notes.trim();

    if (!hasAnyValue) {
      setValidationError(true);
      return;
    }

    const lines: string[] = [];
    const sourceLabel = t.waterTypes[form.waterType];

    if (language === 'fr') {
      lines.push(`Analyse d'échantillon d'eau (${sourceLabel}) :`);
    } else if (language === 'ar') {
      lines.push(`تحليل عينة مياه (${sourceLabel}):`);
    } else {
      lines.push(`Water quality sample analysis (${sourceLabel}):`);
    }

    if (form.nitrate.trim()) lines.push(`- ${t.fields.nitrate}: ${form.nitrate.trim()}`);
    if (form.nitrite.trim()) lines.push(`- ${t.fields.nitrite}: ${form.nitrite.trim()}`);
    if (form.ammonium.trim()) lines.push(`- ${t.fields.ammonium}: ${form.ammonium.trim()}`);
    if (form.phosphate.trim()) lines.push(`- ${t.fields.phosphate}: ${form.phosphate.trim()}`);
    if (form.dissolvedOxygen.trim())
      lines.push(`- ${t.fields.dissolvedOxygen}: ${form.dissolvedOxygen.trim()}`);
    if (form.ph.trim()) lines.push(`- ${t.fields.ph}: ${form.ph.trim()}`);
    if (form.turbidity.trim()) lines.push(`- ${t.fields.turbidity}: ${form.turbidity.trim()}`);
    if (form.eptIndex.trim()) lines.push(`- ${t.fields.eptIndex}: ${form.eptIndex.trim()}`);
    if (form.notes.trim()) lines.push(`- ${t.fields.notes}: ${form.notes.trim()}`);

    if (language === 'fr') {
      lines.push(
        '\nVeuillez évaluer chaque paramètre par rapport aux normes OMS/UE et aux seuils écologiques, identifier les risques principaux et proposer des actions correctives.'
      );
    } else if (language === 'ar') {
      lines.push(
        '\nيرجى تقييم كل معيار مقارنة بحدود منظمة الصحة العالمية والعتبات البيئية، وتحديد المخاطر الرئيسية واقتراح إجراءات المعالجة والمتابعة.'
      );
    } else {
      lines.push(
        '\nPlease evaluate each reading against WHO/EU/EPA and ecological thresholds, summarize key risks, and recommend monitoring or remediation steps.'
      );
    }

    onSubmitPrompt(lines.join('\n'));
    setForm(INITIAL_FORM);
    setValidationError(false);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/45 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="sample-modal-title"
    >
      <div className="w-full max-w-xl rounded-2xl border border-slate-200 bg-white shadow-xl dark:border-slate-800 dark:bg-[#111922]">
        <div className="flex items-start justify-between gap-4 border-b border-slate-200 px-5 py-4 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-eco-50 text-eco-700 dark:bg-eco-950/60 dark:text-eco-300">
              <FlaskConical className="h-4 w-4" />
            </div>
            <div>
              <h2
                id="sample-modal-title"
                className="font-display text-base font-semibold text-slate-900 dark:text-slate-100"
              >
                {t.sampleModalTitle}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {t.sampleModalSubtitle}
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

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-1.5" role="group" aria-label={t.sampleWaterType}>
              {(['groundwater', 'surface', 'drinking', 'wastewater'] as const).map((typeKey) => {
                const selected = form.waterType === typeKey;
                return (
                  <button
                    key={typeKey}
                    type="button"
                    onClick={() => setForm((prev) => ({ ...prev, waterType: typeKey }))}
                    className={`min-h-[34px] rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-eco-600 ${
                      selected
                        ? 'bg-eco-600 text-white dark:bg-eco-500 dark:text-slate-950'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
                    }`}
                  >
                    {t.waterTypes[typeKey]}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={handleLoadExample}
              className="text-xs font-medium text-eco-700 hover:text-eco-800 underline underline-offset-2 dark:text-eco-400 dark:hover:text-eco-300 whitespace-nowrap"
            >
              {t.sampleFillExample}
            </button>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {(
              [
                { key: 'nitrate', placeholder: 'e.g. 50.0' },
                { key: 'nitrite', placeholder: 'e.g. 0.25' },
                { key: 'ammonium', placeholder: 'e.g. 0.40' },
                { key: 'phosphate', placeholder: 'e.g. 0.15' },
                { key: 'dissolvedOxygen', placeholder: 'e.g. 6.8' },
                { key: 'ph', placeholder: 'e.g. 7.4' },
                { key: 'turbidity', placeholder: 'e.g. 5.0' },
                { key: 'eptIndex', placeholder: 'e.g. 8 EPT / IBGN 13' },
              ] as const
            ).map((field) => (
              <label key={field.key} className="block space-y-1">
                <span className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                  {t.fields[field.key]}
                </span>
                <input
                  type="text"
                  value={form[field.key]}
                  onChange={(e) => {
                    setValidationError(false);
                    setForm((prev) => ({ ...prev, [field.key]: e.target.value }));
                  }}
                  placeholder={field.placeholder}
                  className="w-full min-h-[40px] rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 font-mono text-sm text-slate-900 placeholder:font-sans placeholder:text-slate-400 focus:border-eco-600 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-900/80 dark:text-slate-100 dark:focus:border-eco-500"
                />
              </label>
            ))}
          </div>

          <label className="block space-y-1">
            <span className="block text-xs font-medium text-slate-700 dark:text-slate-300">
              {t.fields.notes}
            </span>
            <input
              type="text"
              value={form.notes}
              onChange={(e) => {
                setValidationError(false);
                setForm((prev) => ({ ...prev, notes: e.target.value }));
              }}
              className="w-full min-h-[40px] rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-eco-600 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-900/80 dark:text-slate-100 dark:focus:border-eco-500"
            />
          </label>

          {validationError && (
            <p className="text-xs font-medium text-rose-600 dark:text-rose-400">
              {t.sampleEmptyHint}
            </p>
          )}

          <div className="flex items-center justify-end gap-2.5 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[40px] rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-eco-600 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800 whitespace-nowrap"
            >
              {t.close}
            </button>
            <button
              type="submit"
              className="min-h-[40px] rounded-xl bg-eco-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-eco-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-eco-600 dark:bg-eco-500 dark:text-slate-950 dark:hover:bg-eco-400 whitespace-nowrap"
            >
              {t.sampleSubmit}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
