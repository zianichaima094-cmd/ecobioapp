export type Language = 'en' | 'fr' | 'ar';

export type RiskLevel = 'pending' | 'low' | 'medium' | 'high' | 'critical';

export interface ImageAttachment {
  name: string;
  mimeType: string;
  data: string; // base64 data URL for preview & stripped on server
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: number;
  image?: ImageAttachment;
  isError?: boolean;
}

export interface Conversation {
  id: string;
  title: string;
  language: Language;
  createdAt: number;
  updatedAt: number;
  messages: ChatMessage[];
}

export interface QuickPrompt {
  id: string;
  category: 'nitrates' | 'bioindicators' | 'pollutants' | 'standards';
  label: string;
  prompt: string;
}

export interface LabSampleForm {
  waterType: 'drinking' | 'surface' | 'groundwater' | 'wastewater';
  nitrate: string;
  nitrite: string;
  ammonium: string;
  phosphate: string;
  dissolvedOxygen: string;
  ph: string;
  turbidity: string;
  eptIndex: string;
  notes: string;
}

export type AppTab = 'chat' | 'data' | 'map';

export type SampleWaterType = 'surface' | 'groundwater';

export type PollutantCategory =
  | 'heavy_metals'
  | 'hydrocarbons'
  | 'plastic_pet'
  | 'pesticides'
  | 'nitrates';

export interface EcoBioTraceSample {
  id: string;
  sheetRowId?: number;
  locationName: string;
  environmentMedium?: string;
  toxicPollutant?: string;
  commonSource?: string;
  bioIndicator?: string;
  bioremediatorAgent?: string;
  latitude: number;
  longitude: number;
  waterType: SampleWaterType;
  pollutantCategory: PollutantCategory;
  nitrateMgL: number | null;
  sensorDevice?: string;
  bioremediation?: string;
  edna?: string;
  ecoAiNote?: string;
  explicitRiskLevel?: RiskLevel;
  riskColor?: string;
  statusColorText?: string;
  recordedAt: string;
  notes?: string;
}

export interface LiveSensorStatus {
  status: string;
  device: string;
  environment?: string;
  nitrateMgL: number | null;
  explicitRiskLevel?: RiskLevel;
  riskColor?: string;
  readingsCount?: number;
  syncedAt: string;
}

export interface SheetsSyncResponse {
  mode: 'stations' | 'sensor_status';
  samples: EcoBioTraceSample[];
  count: number;
  liveSensor?: LiveSensorStatus | null;
  error?: string;
}
