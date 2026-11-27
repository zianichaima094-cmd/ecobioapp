import type { RiskLevel } from '../types/chat';

export type { RiskLevel };

export function getRiskLevel(nitrateMgL: number | null | undefined): RiskLevel {
  if (nitrateMgL === null || nitrateMgL === undefined || !Number.isFinite(nitrateMgL)) {
    return 'pending';
  }
  if (nitrateMgL >= 100) return 'critical';
  if (nitrateMgL >= 50) return 'high';
  if (nitrateMgL >= 25) return 'medium';
  return 'low';
}

export function parseRiskLevelFromSheet(
  riskLevel?: string | null,
  riskColor?: string | null
): RiskLevel | undefined {
  const combined = `${riskLevel ?? ''} ${riskColor ?? ''}`.trim().toLowerCase();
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

export function getEffectiveRiskLevel(sample: {
  nitrateMgL: number | null | undefined;
  explicitRiskLevel?: RiskLevel;
  riskColor?: string;
  statusColorText?: string;
}): RiskLevel {
  const parsed =
    sample.explicitRiskLevel ??
    parseRiskLevelFromSheet(sample.statusColorText, sample.riskColor);
  if (parsed && parsed !== 'pending') {
    return parsed;
  }
  const byNitrate = getRiskLevel(sample.nitrateMgL);
  if (byNitrate !== 'pending') {
    return byNitrate;
  }
  return parsed ?? 'pending';
}

export function getStatusHexColor(sample: {
  nitrateMgL: number | null | undefined;
  explicitRiskLevel?: RiskLevel;
  riskColor?: string;
  statusColorText?: string;
}): string {
  const raw = `${sample.riskColor ?? ''} ${sample.statusColorText ?? ''}`.toLowerCase();
  if (raw.includes('#4a148c') || raw.includes('purple') || raw.includes('شديد الخطورة')) {
    return '#4A148C';
  }
  if (raw.includes('orange') || raw.includes('#fb8c00') || raw.includes('خطر مرتفع')) {
    return '#FB8C00';
  }
  if (raw.includes('#e53935') || raw.includes('red') || raw.includes('خطير جداً')) {
    return '#E53935';
  }
  if (raw.includes('#f9a825') || raw.includes('yellow') || raw.includes('تحذير متوسط')) {
    return '#F9A825';
  }
  if (raw.includes('#2e7d32') || raw.includes('green') || raw.includes('منخفض')) {
    return '#2E7D32';
  }
  const level = getEffectiveRiskLevel(sample);
  switch (level) {
    case 'critical':
      return '#4A148C';
    case 'high':
      return '#E53935';
    case 'medium':
      return '#F9A825';
    case 'low':
      return '#2E7D32';
    default:
      return '#64748B';
  }
}

export function formatNitrateReading(nitrateMgL: number | null | undefined): string {
  if (nitrateMgL === null || nitrateMgL === undefined || !Number.isFinite(nitrateMgL)) {
    return '--';
  }
  return nitrateMgL.toFixed(1);
}

export function formatSampleTimestamp(
  isoString: string,
  language: 'en' | 'fr' | 'ar'
): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return isoString;
  const locale = language === 'ar' ? 'ar-DZ' : language === 'fr' ? 'fr-FR' : 'en-US';
  try {
    return new Intl.DateTimeFormat(locale, {
      year: 'numeric',
      month: 'short',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    }).format(date);
  } catch {
    return date.toLocaleString();
  }
}

export function formatSensorDisplayName(device?: string | null): string {
  const trimmed = (device ?? '').trim();
  if (!trimmed) return 'Eco Sense';
  return trimmed.replace(/\beco\s*sens\b/gi, 'Eco Sense');
}
