import 'dotenv/config';
import express from 'express';
import type { Request, Response } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';
import type { Content, Part } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const MODEL_NAME = 'gemini-4-hydrogen';

interface IncomingImage {
  mimeType: string;
  data: string;
}

interface IncomingMessage {
  role: 'user' | 'assistant';
  content: string;
  image?: IncomingImage;
}

interface ChatRequestBody {
  messages: IncomingMessage[];
  language?: 'en' | 'fr' | 'ar';
}

function getSystemInstruction(language: 'en' | 'fr' | 'ar'): string {
  const languageLabel =
    language === 'ar' ? 'Arabic (العربية)' : language === 'fr' ? 'French (Français)' : 'English';

  return `You are Eco AI, a specialized environmental monitoring and water quality intelligence assistant.

Domain Expertise:
1. Nitrates & Nitrogen Cycle:
   - Interpret Nitrate concentrations carefully, always distinguishing Nitrate as NO3- (mg/L) vs Nitrate-Nitrogen as NO3-N (mg/L), where 1 mg/L NO3-N = 4.4268 mg/L NO3-.
   - Reference international benchmarks accurately: WHO Drinking Water Guideline (50 mg/L as NO3- / ~11.3 mg/L as NO3-N), EU Nitrates Directive 91/676/EEC (50 mg/L trigger), US EPA MCL (10 mg/L as NO3-N / ~44.3 mg/L as NO3-), and ecological eutrophication thresholds for surface waters.
   - Analyze Nitrite (NO2-, WHO 3 mg/L short-term / 0.2 mg/L long-term provisional) and Ammonium (NH4+ / NH3 toxicity linked to pH and temperature).
2. Chemical & Physical Pollutants:
   - Orthophosphates (PO4^3-) and total phosphorus, Dissolved Oxygen (DO mg/L and % saturation), BOD5, COD, pH, electrical conductivity (µS/cm), turbidity (NTU), heavy metals (Pb, As, Cd, Cr, Hg, Cu), agricultural pesticides, PFAS, and microplastics.
3. Aquatic Bio-Indicators:
   - Benthic macroinvertebrates and biotic indices: EPT richness (Ephemeroptera, Plecoptera, Trichoptera), IBGN (Indice Biologique Global Normalisé), IBMWP, ASPT, and BMWP.
   - Diatom indices (IPS / IBD), aquatic macrophytes (IBMR), phytoplankton / chlorophyll-a, and cyanobacteria / harmful algal blooms (HABs).
   - Explain how physicochemical pollutants (e.g., high nitrate/phosphate loading, low DO) shift sensitive bio-indicator taxa toward tolerant species (e.g., Chironomidae, Oligochaeta).

Language & Tone Rules:
- The user's interface language is currently set to ${languageLabel}.
- Always reply in the language of the user's latest prompt (Arabic, French, or English). If the user prompt uses mixed terms or is a short numeric reading, respond in ${languageLabel}.
- Maintain a clear, authoritative, helpful scientific tone—structured like a crisp modern assistant.
- Use Markdown headings, concise bullet points, and Markdown tables with explicit units (mg/L, µg/L, NTU, µS/cm) whenever comparing thresholds, classifying water status, or summarizing multi-parameter lab readings.
- When evaluating user-provided water readings, clearly state the status tier (e.g., Safe / Good, Moderate / Watch, Exceeds Limit / Critical), explain ecological and health implications, and recommend practical verification or remediation steps (riparian buffer strips, denitrification, ion exchange, reverse osmosis, source control).
- Never fabricate measurement data or claim laboratory certification; remind users when appropriate to verify regulatory compliance with an accredited laboratory.`;
}

function extractErrorDetails(err: unknown): { status: number; message: string } {
  const rawMessage = err instanceof Error ? err.message : String(err);
  const lower = rawMessage.toLowerCase();

  if (lower.includes('api_key_invalid') || lower.includes('api key not valid') || lower.includes('400')) {
    return {
      status: 400,
      message: 'Invalid Gemini API key configuration. Please check your key in Settings > Secrets.',
    };
  }
  if (lower.includes('permission_denied') || lower.includes('403')) {
    return {
      status: 403,
      message: 'Permission denied for the Gemini API key. Please verify your key in Settings > Secrets.',
    };
  }
  if (lower.includes('resource_exhausted') || lower.includes('429') || lower.includes('quota')) {
    return {
      status: 429,
      message: 'API rate limit or quota reached. Please wait a moment and try again.',
    };
  }
  if (lower.includes('not_found') || lower.includes('404')) {
    return {
      status: 404,
      message: 'Requested AI model is unavailable. Please verify model configuration.',
    };
  }
  return {
    status: 500,
    message: rawMessage || 'Unexpected error while generating environmental analysis.',
  };
}

interface SheetRowInput {
  [key: string]: unknown;
}

function normalizeWaterType(val: unknown): 'surface' | 'groundwater' {
  const s = String(val ?? '').toLowerCase();
  if (
    s.includes('ground') ||
    s.includes('well') ||
    s.includes('souterraine') ||
    s.includes('nappe') ||
    s.includes('جوفية')
  ) {
    return 'groundwater';
  }
  return 'surface';
}

function normalizePollutant(
  val: unknown
): 'heavy_metals' | 'hydrocarbons' | 'plastic_pet' | 'pesticides' | 'nitrates' {
  const s = String(val ?? '').toLowerCase();
  if (s.includes('heavy') || s.includes('metal') || s.includes('lead') || s.includes('معادن')) {
    return 'heavy_metals';
  }
  if (s.includes('hydro') || s.includes('petrol') || s.includes('oil') || s.includes('هيدرو') || s.includes('نفط')) {
    return 'hydrocarbons';
  }
  if (s.includes('plastic') || s.includes('pet') || s.includes('بلاستيك')) {
    return 'plastic_pet';
  }
  if (s.includes('pesticide') || s.includes('organo') || s.includes('مبيد') || s.includes('فوسفور')) {
    return 'pesticides';
  }
  return 'nitrates';
}

function parseOptionalNumber(val: unknown): number | null {
  if (val === null || val === undefined) return null;
  const trimmed = String(val).trim();
  if (!trimmed || trimmed === '--' || trimmed.toLowerCase() === 'null' || trimmed.toLowerCase() === 'n/a') {
    return null;
  }
  const num = Number.parseFloat(trimmed.replace(',', '.'));
  return Number.isFinite(num) && num >= 0 ? Number(num.toFixed(2)) : null;
}

function splitCsvLine(line: string): string[] {
  const result: string[] = [];
  let current = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i += 1;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === ',' && !inQuotes) {
      result.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  result.push(current.trim());
  return result;
}

type ServerRiskLevel = 'pending' | 'low' | 'medium' | 'high' | 'critical';

function parseServerRiskLevel(
  riskLevelVal: unknown,
  riskColorVal: unknown
): ServerRiskLevel | undefined {
  const combined = `${String(riskLevelVal ?? '')} ${String(riskColorVal ?? '')}`
    .trim()
    .toLowerCase();
  if (!combined) return undefined;

  if (
    combined.includes('#4a148c') ||
    combined.includes('#6a1b9a') ||
    combined.includes('purple') ||
    combined.includes('violet') ||
    combined.includes('بنفسجي') ||
    combined.includes('شديد الخطورة') ||
    combined.includes('critical') ||
    combined.includes('extreme') ||
    combined.includes('critique') ||
    combined.includes('حرج')
  ) {
    return 'critical';
  }
  if (
    combined.includes('#e53935') ||
    combined.includes('#dc2626') ||
    combined.includes('#fb8c00') ||
    combined.includes('red') ||
    combined.includes('orange') ||
    combined.includes('أحمر') ||
    combined.includes('برتقالي') ||
    combined.includes('خطير جداً') ||
    combined.includes('خطر مرتفع') ||
    combined.includes('high') ||
    combined.includes('élevé') ||
    combined.includes('eleve') ||
    combined.includes('عالي') ||
    combined.includes('مرتفع')
  ) {
    return 'high';
  }
  if (
    combined.includes('#f9a825') ||
    combined.includes('#eab308') ||
    combined.includes('yellow') ||
    combined.includes('amber') ||
    combined.includes('أصفر') ||
    combined.includes('تحذير متوسط') ||
    combined.includes('medium') ||
    combined.includes('moyen') ||
    combined.includes('متوسط')
  ) {
    return 'medium';
  }
  if (
    combined.includes('#2e7d32') ||
    combined.includes('#43a047') ||
    combined.includes('green') ||
    combined.includes('أخضر') ||
    combined.includes('آمن') ||
    combined.includes('low') ||
    combined.includes('faible') ||
    combined.includes('منخفض')
  ) {
    return 'low';
  }
  if (
    combined.includes('pending') ||
    combined.includes('awaiting') ||
    combined.includes('attente') ||
    combined.includes('الانتظار')
  ) {
    return 'pending';
  }
  return undefined;
}

function resolveStatusHexColor(statusText: unknown, riskLevel?: ServerRiskLevel): string | undefined {
  const s = String(statusText ?? '').toLowerCase();
  if (s.includes('#4a148c') || s.includes('purple') || s.includes('شديد الخطورة')) {
    return '#4A148C';
  }
  if (s.includes('orange') || s.includes('خطر مرتفع')) {
    return '#FB8C00';
  }
  if (s.includes('#e53935') || s.includes('red') || s.includes('خطير جداً')) {
    return '#E53935';
  }
  if (s.includes('#f9a825') || s.includes('yellow') || s.includes('تحذير متوسط')) {
    return '#F9A825';
  }
  if (s.includes('#2e7d32') || s.includes('green') || s.includes('منخفض')) {
    return '#2E7D32';
  }
  if (riskLevel === 'critical') return '#4A148C';
  if (riskLevel === 'high') return '#E53935';
  if (riskLevel === 'medium') return '#F9A825';
  if (riskLevel === 'low') return '#2E7D32';
  return undefined;
}

function createLowerLookup(row: SheetRowInput) {
  const byLower: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(row)) {
    byLower[k.trim().toLowerCase()] = v;
  }
  return (...keys: string[]) => {
    for (const k of keys) {
      if (byLower[k] !== undefined && String(byLower[k]).trim() !== '') {
        return byLower[k];
      }
    }
    return undefined;
  };
}

function parseCoordinatePair(raw: unknown): { lat: number; lng: number } | null {
  if (raw === undefined || raw === null) return null;
  const match = String(raw).match(/(-?\d+(?:\.\d+)?)\s*[,;\s]\s*(-?\d+(?:\.\d+)?)/);
  if (!match) return null;
  const lat = Number.parseFloat(match[1]);
  const lng = Number.parseFloat(match[2]);
  if (
    Number.isFinite(lat) &&
    Number.isFinite(lng) &&
    lat >= -90 &&
    lat <= 90 &&
    lng >= -180 &&
    lng <= 180
  ) {
    return { lat, lng };
  }
  return null;
}

function normalizeRowRecord(row: SheetRowInput, index: number, fallbackTimestamp?: string) {
  const pick = createLowerLookup(row);

  const idRaw = pick('id', '_row');
  const parsedId = idRaw !== undefined ? Number.parseInt(String(idRaw), 10) : NaN;
  const sheetRowId = Number.isFinite(parsedId) ? parsedId : index + 1;

  const envMediumRaw = pick(
    'الوسط البيئي(environment / medium)',
    'environment / medium',
    'environmentmedium',
    'الوسط البيئي',
    'watertype',
    'water_type'
  );
  const environmentMedium = envMediumRaw ? String(envMediumRaw).trim() : undefined;

  const toxicPollutantRaw = pick(
    'الملوث السام(toxic pollutant)',
    'toxic pollutant',
    'toxicpollutant',
    'الملوث السام',
    'pollutantcategory',
    'pollutant',
    'category'
  );
  const toxicPollutant = toxicPollutantRaw ? String(toxicPollutantRaw).trim() : undefined;

  const commonSourceRaw = pick(
    'المصدر الشائع(common source)',
    'common source',
    'commonsource',
    'المصدر الشائع',
    'source'
  );
  const commonSource = commonSourceRaw ? String(commonSourceRaw).trim() : undefined;

  const bioIndicatorRaw = pick(
    'المؤشر الحيوي(bio-indicator)',
    'bio-indicator',
    'bioindicator',
    'المؤشر الحيوي'
  );
  const bioIndicator = bioIndicatorRaw ? String(bioIndicatorRaw).trim() : undefined;

  const bioremediatorAgentRaw = pick(
    'المعالج(bioremediator agent)',
    'bioremediator agent',
    'bioremediatoragent',
    'المعالج الحيوي',
    'المعالج'
  );
  const bioremediatorAgent = bioremediatorAgentRaw
    ? String(bioremediatorAgentRaw).trim()
    : undefined;

  const bioremediationRaw = pick(
    'آلية الحل الحيوي(bioremediation mechanism)',
    'bioremediation mechanism',
    'bioremediation',
    'bioremediation_method',
    'remediation',
    'treatment',
    'آلية الحل الحيوي',
    'المعالجة الحيوية',
    'المعالجة'
  );

  const ednaRaw = pick(
    'فحص الـ edna والتحليل الجزيئي(edna & molecular analysis)',
    'edna & molecular analysis',
    'edna',
    'e_dna',
    'edna_markers',
    'dna',
    'الحمض النووي البيئي'
  );

  const ecoAiRaw = pick(
    'التقرير الجزيئي الآلي للذكاء الاصطناعي(ai bioinformatics report)',
    'ai bioinformatics report',
    'ecoai',
    'eco_ai',
    'ecoainote',
    'eco_ai_note',
    'eco_ai_analysis',
    'aianalysis',
    'ai_analysis',
    'التقرير الجزيئي الآلي للذكاء الاصطناعي',
    'تشخيص eco ai',
    'ملاحظة eco ai',
    'تحليل eco ai'
  );

  const locationRaw = pick('locationname', 'location', 'site', 'station', 'name', 'الموقع', 'المحطة');
  const coordPair = parseCoordinatePair(locationRaw);

  const latExplicit = Number.parseFloat(String(pick('latitude', 'lat', 'خط العرض') ?? ''));
  const lngExplicit = Number.parseFloat(String(pick('longitude', 'lng', 'lon', 'long', 'خط الطول') ?? ''));

  const latitude =
    Number.isFinite(latExplicit) && latExplicit >= -90 && latExplicit <= 90
      ? latExplicit
      : coordPair?.lat ?? 36.2864;
  const longitude =
    Number.isFinite(lngExplicit) && lngExplicit >= -180 && lngExplicit <= 180
      ? lngExplicit
      : coordPair?.lng ?? 7.9536;

  const locationText =
    locationRaw && !coordPair
      ? String(locationRaw).trim()
      : toxicPollutant
        ? `#${sheetRowId} · ${toxicPollutant}`
        : `Station #${sheetRowId} (${latitude.toFixed(4)}, ${longitude.toFixed(4)})`;

  const nitrateMgL = parseOptionalNumber(
    pick(
      'nitratemgl',
      'nitrate_mg_l',
      'nitrate mg/l',
      '(حساس النترات / nitrate mg/l)',
      'nitrate',
      'no3',
      'ecobiotrace_nitrate',
      'النترات'
    )
  );

  const deviceRaw = pick('sensordevice', 'device', 'sensor', 'devicename', 'جهاز', 'الحساس');
  const sensorDevice = deviceRaw ? String(deviceRaw).trim() : 'Eco sens';

  const statusColorRaw = pick(
    'status color',
    'statuscolor',
    'riskcolor',
    'risk_color',
    'color',
    'badgecolor',
    'لون الخطر'
  );
  const riskLevelRaw = pick(
    'risklevel',
    'risk_level',
    'مستوى الخطر (risk level)',
    'risk',
    'level',
    'مستوى الخطر',
    'الخطورة'
  );
  const statusColorText = statusColorRaw ? String(statusColorRaw).trim() : undefined;
  const explicitRiskLevel = parseServerRiskLevel(riskLevelRaw ?? statusColorText, statusColorText);
  const riskColor = resolveStatusHexColor(statusColorText, explicitRiskLevel);

  const tsRaw = pick(
    'recordedat',
    'timestamp',
    '(التاريخ والوقت / timestamp)',
    'date',
    'time',
    'updatedat',
    'التاريخ'
  );
  let recordedAt = fallbackTimestamp || new Date().toISOString();
  if (tsRaw) {
    const d = new Date(String(tsRaw));
    if (!Number.isNaN(d.getTime())) {
      recordedAt = d.toISOString();
    }
  }

  const notesRaw = pick('notes', 'note', 'observations', 'ملاحظات');

  return {
    id: `ecobio-${sheetRowId}-${index}`,
    sheetRowId,
    locationName: locationText,
    environmentMedium,
    toxicPollutant,
    commonSource,
    bioIndicator,
    bioremediatorAgent,
    latitude,
    longitude,
    waterType: normalizeWaterType(environmentMedium ?? pick('watertype', 'water_type', 'source', 'نوع المياه')),
    pollutantCategory: normalizePollutant(toxicPollutant ?? pick('pollutantcategory', 'pollutant', 'category', 'الملوث')),
    nitrateMgL,
    sensorDevice,
    bioremediation: bioremediationRaw ? String(bioremediationRaw).trim() : undefined,
    edna: ednaRaw ? String(ednaRaw).trim() : undefined,
    ecoAiNote: ecoAiRaw ? String(ecoAiRaw).trim() : undefined,
    explicitRiskLevel,
    riskColor,
    statusColorText,
    recordedAt,
    notes: notesRaw ? String(notesRaw).trim() : undefined,
  };
}

function extractLiveSensorFromCollections(
  readingsList: SheetRowInput[] | null,
  databaseList: SheetRowInput[] | null
) {
  let latestReading: SheetRowInput | null = null;
  if (readingsList && readingsList.length > 0) {
    for (let i = readingsList.length - 1; i >= 0; i -= 1) {
      const r = readingsList[i];
      if (!r || typeof r !== 'object') continue;
      latestReading = r;
      const pick = createLowerLookup(r);
      if (parseOptionalNumber(pick('nitrate mg/l', 'nitratemgl', 'nitrate', 'no3')) !== null) {
        break;
      }
    }
  }

  let latestDb: SheetRowInput | null = null;
  if (databaseList && databaseList.length > 0) {
    latestDb = databaseList[0] ?? null;
  }

  if (!latestReading && !latestDb) return null;

  const pickR = latestReading ? createLowerLookup(latestReading) : null;
  const pickD = latestDb ? createLowerLookup(latestDb) : null;

  const device = String(pickR?.('device', 'sensordevice', 'sensor') ?? 'Eco sens').trim();
  const nitrateMgL =
    parseOptionalNumber(pickR?.('nitrate mg/l', 'nitratemgl', 'nitrate_mg_l', 'nitrate', 'no3')) ??
    parseOptionalNumber(pickD?.('(حساس النترات / nitrate mg/l)', 'nitrate mg/l', 'nitrate'));
  const riskLevelRaw =
    pickR?.('risk level', 'risklevel', 'risk_level') ??
    pickD?.('مستوى الخطر (risk level)', 'risk level', 'risklevel');
  const envRaw =
    pickR?.('environment', 'column_6', 'البيئة') ??
    pickD?.('(منطقة الدراسة / environment)', 'environment');
  const tsRaw =
    pickR?.('timestamp', 'recordedat', 'date') ??
    pickD?.('(التاريخ والوقت / timestamp)', 'timestamp');

  let syncedAt = new Date().toISOString();
  if (tsRaw) {
    const d = new Date(String(tsRaw));
    if (!Number.isNaN(d.getTime())) {
      syncedAt = d.toISOString();
    }
  }

  const explicitRiskLevel = parseServerRiskLevel(riskLevelRaw, undefined);

  return {
    status: 'ok',
    device: device || 'Eco sens',
    environment: envRaw ? String(envRaw).trim() : undefined,
    nitrateMgL,
    explicitRiskLevel,
    riskColor: resolveStatusHexColor(riskLevelRaw, explicitRiskLevel),
    readingsCount: readingsList?.length ?? 0,
    syncedAt,
  };
}

function parseSheetPayload(rawText: string) {
  const trimmed = rawText.trim();
  if (!trimmed) {
    return { mode: 'stations' as const, samples: [], liveSensor: null };
  }

  if (trimmed.startsWith('{') || trimmed.startsWith('[')) {
    const parsed = JSON.parse(trimmed) as
      | SheetRowInput[]
      | (SheetRowInput & {
          ecoBioTrace?: SheetRowInput[];
          ecobiotrace?: SheetRowInput[];
          stations?: SheetRowInput[];
          samples?: SheetRowInput[];
          data?: SheetRowInput[];
          rows?: SheetRowInput[];
          records?: SheetRowInput[];
          items?: SheetRowInput[];
          readings?: SheetRowInput[];
          database?: SheetRowInput[];
        });

    const readingsList =
      !Array.isArray(parsed) && Array.isArray(parsed.readings) ? parsed.readings : null;
    const databaseList =
      !Array.isArray(parsed) && Array.isArray(parsed.database) ? parsed.database : null;
    const liveSensor = extractLiveSensorFromCollections(readingsList, databaseList);

    const list = Array.isArray(parsed)
      ? parsed
      : Array.isArray(parsed.ecoBioTrace)
        ? parsed.ecoBioTrace
        : Array.isArray(parsed.ecobiotrace)
          ? parsed.ecobiotrace
          : Array.isArray(parsed.stations)
            ? parsed.stations
            : Array.isArray(parsed.samples)
              ? parsed.samples
              : Array.isArray(parsed.data)
                ? parsed.data
                : Array.isArray(parsed.rows)
                  ? parsed.rows
                  : Array.isArray(parsed.records)
                    ? parsed.records
                    : Array.isArray(parsed.items)
                      ? parsed.items
                      : null;

    if (list) {
      const normalized = list
        .filter((r) => r && typeof r === 'object')
        .map((r, idx) => normalizeRowRecord(r, idx, liveSensor?.syncedAt));

      if (liveSensor && liveSensor.nitrateMgL !== null && normalized.length > 0) {
        const nitrateIdx = normalized.findIndex((s) => s.pollutantCategory === 'nitrates');
        const targetIdx = nitrateIdx >= 0 ? nitrateIdx : 0;
        normalized[targetIdx] = {
          ...normalized[targetIdx],
          nitrateMgL: liveSensor.nitrateMgL,
          sensorDevice: liveSensor.device || normalized[targetIdx].sensorDevice,
        };
      }

      return {
        mode: 'stations' as const,
        samples: normalized,
        liveSensor,
      };
    }

    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      const pick = createLowerLookup(parsed);
      const hasStationIdentity = Boolean(
        pick('locationname', 'location', 'station', 'latitude', 'lat')
      );
      if (hasStationIdentity) {
        return {
          mode: 'stations' as const,
          samples: [normalizeRowRecord(parsed, 0, liveSensor?.syncedAt)],
          liveSensor,
        };
      }

      const statusRaw = pick('status', 'state');
      const deviceRaw = pick('device', 'sensordevice', 'sensor', 'devicename');
      const nitrateVal = parseOptionalNumber(
        pick('nitrate', 'nitratemgl', 'nitrate_mg_l', 'no3')
      );
      const riskLevelRaw = pick('risklevel', 'risk_level', 'risk');
      const riskColorRaw = pick('riskcolor', 'risk_color', 'color');
      const explicitRiskLevel = parseServerRiskLevel(riskLevelRaw, riskColorRaw);

      return {
        mode: 'sensor_status' as const,
        samples: [],
        liveSensor: liveSensor ?? {
          status: statusRaw ? String(statusRaw).trim() : 'ok',
          device: deviceRaw ? String(deviceRaw).trim() : 'Eco sens',
          nitrateMgL: nitrateVal,
          explicitRiskLevel,
          riskColor: riskColorRaw ? String(riskColorRaw).trim() : undefined,
          syncedAt: new Date().toISOString(),
        },
      };
    }
  }

  const lines = trimmed.split(/\r?\n/).filter((l) => l.trim().length > 0);
  if (lines.length < 2) {
    return { mode: 'stations' as const, samples: [], liveSensor: null };
  }
  const headers = splitCsvLine(lines[0]);
  const rows: SheetRowInput[] = [];
  for (let i = 1; i < lines.length; i += 1) {
    const values = splitCsvLine(lines[i]);
    const obj: SheetRowInput = {};
    headers.forEach((h, idx) => {
      if (h) obj[h] = values[idx] ?? '';
    });
    rows.push(obj);
  }
  return {
    mode: 'stations' as const,
    samples: rows.map((r, idx) => normalizeRowRecord(r, idx)),
    liveSensor: null,
  };
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '10mb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true, model: MODEL_NAME });
  });

  app.get('/api/maps-config', (_req: Request, res: Response) => {
    const apiKey =
      process.env.VITE_GOOGLE_MAPS_API_KEY ||
      process.env.GOOGLE_MAPS_API_KEY ||
      '';
    res.json({ apiKey });
  });

  app.post('/api/sync-sheets', async (req: Request, res: Response) => {
    const rawUrl = typeof req.body?.url === 'string' ? req.body.url.trim() : '';
    if (!rawUrl) {
      res.status(400).json({ error: 'Google Sheets or Apps Script URL is required.' });
      return;
    }

    let parsedUrl: URL;
    try {
      parsedUrl = new URL(rawUrl);
    } catch {
      res.status(400).json({ error: 'Invalid URL format.' });
      return;
    }

    const allowedHosts = new Set([
      'script.google.com',
      'script.googleusercontent.com',
      'docs.google.com',
    ]);
    if (parsedUrl.protocol !== 'https:' || !allowedHosts.has(parsedUrl.hostname.toLowerCase())) {
      res.status(400).json({
        error: 'Only HTTPS Google Apps Script (script.google.com) or Google Sheets (docs.google.com) URLs are allowed.',
      });
      return;
    }

    try {
      const upstream = await fetch(parsedUrl.toString(), {
        method: 'GET',
        headers: { Accept: 'application/json, text/csv, text/plain' },
        signal: AbortSignal.timeout(10000),
      });

      if (!upstream.ok) {
        res.status(502).json({ error: `Upstream sheet responded with status ${upstream.status}.` });
        return;
      }

      const rawText = await upstream.text();
      const parsedPayload = parseSheetPayload(rawText);
      res.json({
        mode: parsedPayload.mode,
        samples: parsedPayload.samples,
        count: parsedPayload.samples.length,
        liveSensor: parsedPayload.liveSensor,
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to fetch Google Sheets data.';
      res.status(502).json({ error: msg });
    }
  });

  app.post('/api/chat', async (req: Request, res: Response) => {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      res.status(500).json({
        error: 'GEMINI_API_KEY is not configured on the server. Add it in Settings > Secrets.',
      });
      return;
    }

    const body = req.body as ChatRequestBody | undefined;
    if (!body || !Array.isArray(body.messages) || body.messages.length === 0) {
      res.status(400).json({ error: 'Request must include at least one message.' });
      return;
    }

    const language: 'en' | 'fr' | 'ar' =
      body.language === 'ar' || body.language === 'fr' ? body.language : 'en';

    const contents: Content[] = [];
    for (const msg of body.messages.slice(-20)) {
      if (!msg || (msg.role !== 'user' && msg.role !== 'assistant')) continue;
      const parts: Part[] = [];
      if (msg.image && typeof msg.image.data === 'string' && typeof msg.image.mimeType === 'string') {
        const cleanedBase64 = msg.image.data.replace(/^data:[^;]+;base64,/, '');
        if (cleanedBase64.length > 0) {
          parts.push({
            inlineData: {
              mimeType: msg.image.mimeType,
              data: cleanedBase64,
            },
          });
        }
      }
      if (typeof msg.content === 'string' && msg.content.trim().length > 0) {
        parts.push({ text: msg.content });
      }
      if (parts.length > 0) {
        contents.push({
          role: msg.role === 'assistant' ? 'model' : 'user',
          parts,
        });
      }
    }

    if (contents.length === 0) {
      res.status(400).json({ error: 'No valid message content found.' });
      return;
    }

    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });

    res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
    res.setHeader('Cache-Control', 'no-cache, no-transform');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders?.();

    const abortController = new AbortController();
    req.on('close', () => {
      abortController.abort();
    });

    try {
      const stream = await ai.models.generateContentStream({
        model: MODEL_NAME,
        contents,
        config: {
          systemInstruction: getSystemInstruction(language),
        },
      });

      for await (const chunk of stream) {
        if (abortController.signal.aborted) break;
        const textChunk = chunk.text;
        if (textChunk) {
          res.write(`data: ${JSON.stringify({ text: textChunk })}\n\n`);
        }
      }

      if (!abortController.signal.aborted) {
        res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
        res.end();
      }
    } catch (err) {
      if (abortController.signal.aborted) {
        return;
      }
      const { status, message } = extractErrorDetails(err);
      res.write(`data: ${JSON.stringify({ error: message, status })}\n\n`);
      res.end();
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: process.env.DISABLE_HMR !== 'true',
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      const indexPath = path.join(distDir, 'index.html');
      if (fs.existsSync(indexPath)) {
        res.sendFile(indexPath);
      } else {
        res.status(404).send('Build output not found. Run npm run build first.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Eco AI server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start Eco AI server:', err);
  process.exit(1);
});
