import { useEffect, useRef, useState } from 'react';
import {
  Database,
  Droplets,
  FlaskConical,
  ImagePlus,
  Leaf,
  MapPin,
  Menu,
  Microscope,
  Scale,
  Square,
  SquarePen,
  X,
} from 'lucide-react';
import { AboutModal } from './components/AboutModal';
import { AddSampleModal } from './components/AddSampleModal';
import { ChatMessageItem } from './components/ChatMessageItem';
import { EcoAiIcon } from './components/EcoAiIcon';
import { EcoBioTraceDataView } from './components/EcoBioTraceDataView';
import { EcoLogo } from './components/EcoLogo';
import { MonitoringMapView } from './components/MonitoringMapView';
import { SampleModal } from './components/SampleModal';
import { SheetsSyncModal } from './components/SheetsSyncModal';
import { Sidebar } from './components/Sidebar';
import { SplashScreen } from './components/SplashScreen';
import { ThresholdsModal } from './components/ThresholdsModal';
import { INITIAL_ECOBIOTRACE_SAMPLES } from './data/initialSamples';
import { TRANSLATIONS } from './i18n/translations';
import { formatSensorDisplayName } from './utils/riskLevel';
import type {
  AppTab,
  ChatMessage,
  Conversation,
  EcoBioTraceSample,
  ImageAttachment,
  Language,
  LiveSensorStatus,
  QuickPrompt,
  SheetsSyncResponse,
} from './types/chat';

const STORAGE_CHATS_KEY = 'eco_ai_conversations_v1';
const STORAGE_LANG_KEY = 'eco_ai_language_v1';
const STORAGE_THEME_KEY = 'eco_ai_theme_v1';
const STORAGE_SAMPLES_KEY = 'eco_ai_ecobiotrace_samples_v3';
const STORAGE_SHEETS_URL_KEY = 'eco_ai_sheets_sync_url_v1';
const PREVIOUS_APPS_SCRIPT_URL =
  'https://script.google.com/macros/s/AKfycbzdrWmwz-iocacgt-TkG0vVKLqTEwxbphGx4sjHYBQbRmkjbSsjkZoYZvcRNzWcYTs/exec';
const DEFAULT_APPS_SCRIPT_URL =
  'https://script.google.com/macros/s/AKfycbywTHjWWWHlue_Nl0m2j00nau1y_1Zp2xHCuA-3K7E20_nrqK6evUaXdMid_J7jM2AA/exec?action=getData';

function createId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function getPromptIcon(category: QuickPrompt['category']) {
  switch (category) {
    case 'nitrates':
      return <Droplets className="h-4 w-4 shrink-0 text-eco-600 dark:text-eco-400" />;
    case 'bioindicators':
      return <Leaf className="h-4 w-4 shrink-0 text-eco-600 dark:text-eco-400" />;
    case 'pollutants':
      return <Microscope className="h-4 w-4 shrink-0 text-eco-700 dark:text-eco-300" />;
    case 'standards':
      return <Scale className="h-4 w-4 shrink-0 text-slate-600 dark:text-slate-300" />;
  }
}

export default function App() {
  const [language, setLanguage] = useState<Language>(() => {
    const saved = localStorage.getItem(STORAGE_LANG_KEY);
    return saved === 'fr' || saved === 'ar' || saved === 'en' ? saved : 'en';
  });

  const [isDark, setIsDark] = useState<boolean>(() => {
    const saved = localStorage.getItem(STORAGE_THEME_KEY);
    if (saved === 'dark') return true;
    if (saved === 'light') return false;
    return false;
  });

  const [conversations, setConversations] = useState<Conversation[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_CHATS_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  const [activeTab, setActiveTab] = useState<AppTab>('chat');
  const [samples, setSamples] = useState<EcoBioTraceSample[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_SAMPLES_KEY);
      if (!raw) return INITIAL_ECOBIOTRACE_SAMPLES;
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return INITIAL_ECOBIOTRACE_SAMPLES;
      const defaultsById = new Map(INITIAL_ECOBIOTRACE_SAMPLES.map((s) => [s.id, s]));
      return parsed.map((item: EcoBioTraceSample) => {
        const def = defaultsById.get(item.id);
        if (!def) return item;
        return {
          ...def,
          ...item,
          toxicPollutant: item.toxicPollutant ?? def.toxicPollutant,
          commonSource: item.commonSource ?? def.commonSource,
          bioIndicator: item.bioIndicator ?? def.bioIndicator,
          bioremediatorAgent: item.bioremediatorAgent ?? def.bioremediatorAgent,
          environmentMedium: item.environmentMedium ?? def.environmentMedium,
          statusColorText: item.statusColorText ?? def.statusColorText,
          bioremediation: item.bioremediation ?? def.bioremediation,
          edna: item.edna ?? def.edna,
          ecoAiNote: item.ecoAiNote ?? def.ecoAiNote,
        };
      });
    } catch {
      return INITIAL_ECOBIOTRACE_SAMPLES;
    }
  });
  const [selectedMapSampleId, setSelectedMapSampleId] = useState<string | null>(null);
  const [addSampleModalOpen, setAddSampleModalOpen] = useState(false);
  const [sheetsSyncModalOpen, setSheetsSyncModalOpen] = useState(false);
  const [sheetsSyncUrl, setSheetsSyncUrl] = useState<string>(() => {
    const saved = localStorage.getItem(STORAGE_SHEETS_URL_KEY)?.trim();
    if (!saved || saved === PREVIOUS_APPS_SCRIPT_URL) {
      try {
        localStorage.setItem(STORAGE_SHEETS_URL_KEY, DEFAULT_APPS_SCRIPT_URL);
      } catch {
        // Ignore storage errors
      }
      return DEFAULT_APPS_SCRIPT_URL;
    }
    return saved;
  });
  const [liveSensorStatus, setLiveSensorStatus] = useState<LiveSensorStatus | null>(null);
  const [syncState, setSyncState] = useState<'idle' | 'syncing' | 'ok' | 'error'>('idle');
  const [aboutModalOpen, setAboutModalOpen] = useState(false);
  const [showSplash, setShowSplash] = useState(true);
  const [gmpQuotaExceeded, setGmpQuotaExceeded] = useState(false);

  const [activeId, setActiveId] = useState<string | null>(null);
  const [input, setInput] = useState('');
  const [attachment, setAttachment] = useState<ImageAttachment | null>(null);
  const [isStreaming, setIsStreaming] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState<boolean>(false);
  const [sampleModalOpen, setSampleModalOpen] = useState(false);
  const [thresholdsModalOpen, setThresholdsModalOpen] = useState(false);

  const abortRef = useRef<AbortController | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  const t = TRANSLATIONS[language];
  const isRtl = language === 'ar';

  const activeConversation = conversations.find((c) => c.id === activeId) ?? null;
  const messages = activeConversation?.messages ?? [];

  useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dir = isRtl ? 'rtl' : 'ltr';
    localStorage.setItem(STORAGE_LANG_KEY, language);
  }, [language, isRtl]);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
    localStorage.setItem(STORAGE_THEME_KEY, isDark ? 'dark' : 'light');
  }, [isDark]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_CHATS_KEY, JSON.stringify(conversations.slice(0, 40)));
    } catch {
      // Ignore storage quota errors
    }
  }, [conversations]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_SAMPLES_KEY, JSON.stringify(samples));
    } catch {
      // Ignore storage quota errors
    }
  }, [samples]);

  useEffect(() => {
    const onQuotaExceeded = () => setGmpQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', onQuotaExceeded);
    return () => window.removeEventListener('gmp-quota-exceeded', onQuotaExceeded);
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: isStreaming ? 'auto' : 'smooth' });
  }, [messages.length, isStreaming]);

  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 180)}px`;
  }, [input]);

  const handleNewChat = () => {
    if (isStreaming) {
      abortRef.current?.abort();
      setIsStreaming(false);
    }
    setActiveTab('chat');
    setActiveId(null);
    setInput('');
    setAttachment(null);
    textareaRef.current?.focus();
  };

  const handleAddSample = (
    draft: Omit<EcoBioTraceSample, 'id' | 'recordedAt'>
  ) => {
    const newSample: EcoBioTraceSample = {
      ...draft,
      id: createId(),
      recordedAt: new Date().toISOString(),
    };
    setSamples((prev) => [newSample, ...prev]);
    setSelectedMapSampleId(newSample.id);
  };

  const handleDeleteSample = (id: string) => {
    setSamples((prev) => prev.filter((s) => s.id !== id));
    if (selectedMapSampleId === id) {
      setSelectedMapSampleId(null);
    }
  };

  const handleViewSampleOnMap = (sampleId: string) => {
    setSelectedMapSampleId(sampleId);
    setActiveTab('map');
  };

  const applySheetsSyncResult = (json: SheetsSyncResponse) => {
    if (json.mode === 'stations' && Array.isArray(json.samples) && json.samples.length > 0) {
      setSamples(json.samples);
      setLiveSensorStatus(json.liveSensor ?? null);
      setSyncState('ok');
      return;
    }

    if (json.mode === 'sensor_status' && json.liveSensor) {
      const sensor = json.liveSensor;
      setLiveSensorStatus(sensor);
      setSyncState('ok');

      setSamples((prev) => {
        const targetIndex = prev.findIndex((s) =>
          (s.sensorDevice ?? '').toLowerCase().includes('eco sens')
        );
        const idxToUpdate = targetIndex >= 0 ? targetIndex : 0;
        if (prev.length === 0) return prev;

        return prev.map((s, idx) => {
          if (idx !== idxToUpdate) return s;
          const hasLiveNitrate = sensor.nitrateMgL !== null;
          const hasExplicitRisk =
            Boolean(sensor.explicitRiskLevel) && sensor.explicitRiskLevel !== 'pending';

          return {
            ...s,
            sensorDevice: formatSensorDisplayName(sensor.device || s.sensorDevice),
            nitrateMgL: hasLiveNitrate ? sensor.nitrateMgL : s.nitrateMgL,
            explicitRiskLevel: hasExplicitRisk
              ? sensor.explicitRiskLevel
              : hasLiveNitrate
                ? undefined
                : s.explicitRiskLevel,
            riskColor: sensor.riskColor || s.riskColor,
            recordedAt:
              hasLiveNitrate || hasExplicitRisk ? sensor.syncedAt : s.recordedAt,
          };
        });
      });
    }
  };

  const syncFromAppsScript = async (
    targetUrl: string,
    options?: { openModalOnError?: boolean }
  ): Promise<boolean> => {
    const trimmedUrl = targetUrl.trim();
    if (!trimmedUrl) {
      if (options?.openModalOnError) setSheetsSyncModalOpen(true);
      return false;
    }
    setSyncState('syncing');
    try {
      const resp = await fetch('/api/sync-sheets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: trimmedUrl }),
      });
      const json = (await resp.json()) as SheetsSyncResponse;
      const hasStations = json.mode === 'stations' && Array.isArray(json.samples);
      const hasLiveSensor = json.mode === 'sensor_status' && Boolean(json.liveSensor);
      if (resp.ok && (hasStations || hasLiveSensor)) {
        applySheetsSyncResult(json);
        return true;
      }
      setSyncState('error');
      if (options?.openModalOnError) setSheetsSyncModalOpen(true);
      return false;
    } catch {
      setSyncState('error');
      if (options?.openModalOnError) setSheetsSyncModalOpen(true);
      return false;
    }
  };

  useEffect(() => {
    void syncFromAppsScript(sheetsSyncUrl, { openModalOnError: false });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleRefreshSyncSamples = async (): Promise<boolean> => {
    return syncFromAppsScript(sheetsSyncUrl, { openModalOnError: true });
  };

  const handleDeleteConversation = (id: string) => {
    setConversations((prev) => prev.filter((c) => c.id !== id));
    if (activeId === id) {
      setActiveId(null);
    }
  };

  const handleClearAll = () => {
    if (isStreaming) {
      abortRef.current?.abort();
      setIsStreaming(false);
    }
    setConversations([]);
    setActiveId(null);
  };

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setAttachment({
          name: file.name,
          mimeType: file.type,
          data: reader.result,
        });
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const streamAssistantResponse = async (
    conversationId: string,
    historyMessages: ChatMessage[],
    assistantMessageId: string
  ) => {
    const controller = new AbortController();
    abortRef.current = controller;
    setIsStreaming(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          language,
          messages: historyMessages.map((m) => ({
            role: m.role,
            content: m.content,
            image: m.image
              ? {
                  mimeType: m.image.mimeType,
                  data: m.image.data,
                }
              : undefined,
          })),
        }),
      });

      if (!response.ok) {
        let errorText = `Request failed (${response.status})`;
        try {
          const errJson = (await response.json()) as { error?: string };
          if (errJson.error) errorText = errJson.error;
        } catch {
          // Ignore non-JSON error
        }
        throw new Error(errorText);
      }

      if (!response.body) {
        throw new Error('Streaming response body unavailable.');
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';
      let accumulatedText = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });

        const events = buffer.split('\n\n');
        buffer = events.pop() ?? '';

        for (const evt of events) {
          const lines = evt.split('\n');
          for (const line of lines) {
            if (!line.startsWith('data: ')) continue;
            const jsonStr = line.slice(6).trim();
            if (!jsonStr) continue;
            const parsed = JSON.parse(jsonStr) as {
              text?: string;
              error?: string;
              done?: boolean;
            };
            if (parsed.error) {
              throw new Error(parsed.error);
            }
            if (parsed.text) {
              accumulatedText += parsed.text;
              setConversations((prev) =>
                prev.map((conv) =>
                  conv.id === conversationId
                    ? {
                        ...conv,
                        updatedAt: Date.now(),
                        messages: conv.messages.map((m) =>
                          m.id === assistantMessageId
                            ? { ...m, content: accumulatedText }
                            : m
                        ),
                      }
                    : conv
                )
              );
            }
          }
        }
      }
    } catch (err) {
      if ((err as Error).name === 'AbortError') {
        return;
      }
      const messageText =
        err instanceof Error && err.message
          ? err.message
          : 'Unable to reach Eco AI right now.';
      setConversations((prev) =>
        prev.map((conv) =>
          conv.id === conversationId
            ? {
                ...conv,
                updatedAt: Date.now(),
                messages: conv.messages.map((m) =>
                  m.id === assistantMessageId
                    ? { ...m, content: messageText, isError: true }
                    : m
                ),
              }
            : conv
        )
      );
    } finally {
      abortRef.current = null;
      setIsStreaming(false);
    }
  };

  const sendMessage = async (overrideText?: string, forceNewChat = false) => {
    if (isStreaming) return;
    const rawText = (overrideText ?? input).trim();
    const currentAttachment = overrideText ? null : attachment;
    if (!rawText && !currentAttachment) return;

    const userContent = rawText || t.imageOnlyPromptFallback;
    const now = Date.now();
    const userMessage: ChatMessage = {
      id: createId(),
      role: 'user',
      content: userContent,
      timestamp: now,
      image: currentAttachment ?? undefined,
    };

    const assistantMessage: ChatMessage = {
      id: createId(),
      role: 'assistant',
      content: '',
      timestamp: now + 1,
    };

    let targetConversationId = forceNewChat ? null : activeId;
    let historyForApi: ChatMessage[] = [];

    if (!targetConversationId) {
      targetConversationId = createId();
      const titleCandidate = userContent.split('\n')[0].slice(0, 52);
      const newConv: Conversation = {
        id: targetConversationId,
        title: titleCandidate,
        language,
        createdAt: now,
        updatedAt: now,
        messages: [userMessage, assistantMessage],
      };
      historyForApi = [userMessage];
      setConversations((prev) => [newConv, ...prev]);
      setActiveId(targetConversationId);
    } else {
      const existing = conversations.find((c) => c.id === targetConversationId);
      const priorMessages = existing ? existing.messages.filter((m) => !m.isError) : [];
      historyForApi = [...priorMessages, userMessage];
      setConversations((prev) =>
        prev.map((conv) =>
          conv.id === targetConversationId
            ? {
                ...conv,
                updatedAt: now,
                messages: [...conv.messages, userMessage, assistantMessage],
              }
            : conv
        )
      );
    }

    if (!overrideText) {
      setInput('');
      setAttachment(null);
    }

    await streamAssistantResponse(targetConversationId, historyForApi, assistantMessage.id);
  };

  const handleRegenerate = async () => {
    if (isStreaming || !activeConversation) return;
    const msgs = activeConversation.messages;
    if (msgs.length < 2) return;

    const lastMsg = msgs[msgs.length - 1];
    if (lastMsg.role !== 'assistant') return;

    const priorWithoutLast = msgs.slice(0, -1).filter((m) => !m.isError);
    if (priorWithoutLast.length === 0) return;

    const replacementAssistant: ChatMessage = {
      id: createId(),
      role: 'assistant',
      content: '',
      timestamp: Date.now(),
    };

    setConversations((prev) =>
      prev.map((conv) =>
        conv.id === activeConversation.id
          ? {
              ...conv,
              updatedAt: Date.now(),
              messages: [...msgs.slice(0, -1), replacementAssistant],
            }
          : conv
      )
    );

    await streamAssistantResponse(
      activeConversation.id,
      priorWithoutLast,
      replacementAssistant.id
    );
  };

  const handleComposerKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      void sendMessage();
    }
  };

  const canSend = input.trim().length > 0 || attachment !== null;

  const handleAnalyzeSampleInChat = (sample: EcoBioTraceSample) => {
    const waterLabel = t.sampleWaterSources[sample.waterType];
    const pollutantLabel = t.pollutantCategories[sample.pollutantCategory];
    const coords = `${sample.latitude.toFixed(4)}, ${sample.longitude.toFixed(4)}`;
    const hasNitrate =
      sample.nitrateMgL !== null && Number.isFinite(sample.nitrateMgL);
    const nitrateText = hasNitrate
      ? `${sample.nitrateMgL!.toFixed(1)} mg/L`
      : `-- (${t.ecoData.awaitingSensor})`;
    const deviceLabel = formatSensorDisplayName(sample.sensorDevice);

    const pushOptional = (label: string, val?: string) => (val ? `\n- ${label}: ${val}` : '');

    let prompt = '';
    if (language === 'fr') {
      prompt = `Analyse EcoBioTrace du site "${sample.environmentMedium || sample.locationName}" (${coords}) :${pushOptional('Statut', sample.statusColorText)}${pushOptional('Polluant toxique', sample.toxicPollutant)}${pushOptional('Source fréquente', sample.commonSource)}${pushOptional('Bio-indicateur', sample.bioIndicator)}${pushOptional('Agent bioremédiateur', sample.bioremediatorAgent)}
- Capteur ESP32 : ${deviceLabel}
- Type d'eau : ${waterLabel}
- Catégorie de polluant : ${pollutantLabel}
- Nitrates (NO₃⁻) : ${nitrateText}${pushOptional('Mécanisme de bioremédiation', sample.bioremediation)}${pushOptional('Analyse eDNA / moléculaire', sample.edna)}${pushOptional('Rapport bioinformatique IA', sample.ecoAiNote)}${pushOptional('Observations', sample.notes)}

Évaluez les risques sanitaires et écologiques par rapport aux normes OMS/UE/EPA et recommandez des mesures de suivi ou de remédiation.`;
    } else if (language === 'ar') {
      prompt = `تحليل عينة EcoBioTrace للموقع "${sample.environmentMedium || sample.locationName}" (${coords}):${pushOptional('الحالة والخطورة', sample.statusColorText)}${pushOptional('الملوث السام', sample.toxicPollutant)}${pushOptional('المصدر الشائع', sample.commonSource)}${pushOptional('المؤشر الحيوي', sample.bioIndicator)}${pushOptional('المعالج الحيوي', sample.bioremediatorAgent)}
- جهاز الاستشعار ESP32: ${deviceLabel}
- نوع المياه: ${waterLabel}
- فئة الملوث: ${pollutantLabel}
- تركيز النترات (NO₃⁻): ${nitrateText}${pushOptional('آلية الحل الحيوي', sample.bioremediation)}${pushOptional('فحص الـ eDNA والتحليل الجزيئي', sample.edna)}${pushOptional('التقرير الجزيئي الآلي للذكاء الاصطناعي', sample.ecoAiNote)}${pushOptional('الملاحظات', sample.notes)}

يرجى تقييم المخاطر الصحية والبيئية مقارنة بمعايير منظمة الصحة العالمية (WHO) ووكالة حماية البيئة (EPA) وتقديم توصيات الرصد والمعالجة.`;
    } else {
      prompt = `EcoBioTrace field sample analysis for "${sample.environmentMedium || sample.locationName}" (${coords}):${pushOptional('Status', sample.statusColorText)}${pushOptional('Toxic Pollutant', sample.toxicPollutant)}${pushOptional('Common Source', sample.commonSource)}${pushOptional('Bio-indicator', sample.bioIndicator)}${pushOptional('Bioremediator Agent', sample.bioremediatorAgent)}
- ESP32 Sensor Device: ${deviceLabel}
- Water Type: ${waterLabel}
- Pollutant Category: ${pollutantLabel}
- Nitrate (NO₃⁻): ${nitrateText}${pushOptional('Bioremediation Mechanism', sample.bioremediation)}${pushOptional('eDNA & Molecular Analysis', sample.edna)}${pushOptional('AI Bioinformatics Report', sample.ecoAiNote)}${pushOptional('Notes', sample.notes)}

Evaluate health and ecological risks against WHO/EU/EPA limits and recommend monitoring or remediation steps.`;
    }
    setActiveTab('chat');
    void sendMessage(prompt, true);
  };

  const headerTitle =
    activeTab === 'data'
      ? t.nav.ecoBioTraceData
      : activeTab === 'map'
        ? t.nav.monitoringMap
        : t.brandName;

  const bottomTabs: Array<{
    id: AppTab;
    label: string;
    renderIcon: (active: boolean) => React.ReactNode;
  }> = [
    {
      id: 'chat',
      label: t.nav.bottomEcoAi,
      renderIcon: () => <EcoAiIcon size={22} />,
    },
    {
      id: 'data',
      label: t.nav.bottomEcoBioTrace,
      renderIcon: () => <Database className="h-5 w-5 shrink-0" />,
    },
    {
      id: 'map',
      label: t.nav.bottomMap,
      renderIcon: () => <MapPin className="h-5 w-5 shrink-0" />,
    },
  ];

  return (
    <div
      dir={isRtl ? 'rtl' : 'ltr'}
      className="flex h-dvh w-full flex-col overflow-hidden bg-[#F5F9F5] text-slate-900 dark:bg-[#09120B] dark:text-slate-100"
    >
      {showSplash && (
        <SplashScreen
          t={t}
          language={language}
          onChangeLanguage={setLanguage}
          isDark={isDark}
          onToggleTheme={() => setIsDark((d) => !d)}
          onEnterApp={(tab = 'chat') => {
            setActiveTab(tab);
            setShowSplash(false);
          }}
        />
      )}

      <Sidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        activeTab={activeTab}
        onChangeTab={setActiveTab}
        samplesCount={samples.length}
        conversations={conversations}
        activeId={activeId}
        onSelectConversation={(id) => {
          setActiveId(id);
          setActiveTab('chat');
        }}
        onNewChat={handleNewChat}
        onDeleteConversation={handleDeleteConversation}
        onClearAll={handleClearAll}
        onOpenThresholds={() => setThresholdsModalOpen(true)}
        onOpenAbout={() => setAboutModalOpen(true)}
        language={language}
        onChangeLanguage={setLanguage}
        isDark={isDark}
        onToggleTheme={() => setIsDark((d) => !d)}
        t={t}
      />

      {gmpQuotaExceeded && (
        <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2 text-xs md:text-sm text-center shrink-0 z-30 shadow-sm">
          <span>
            Google Maps Platform quota reached. If you are the app owner, visit{' '}
            <a
              href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-semibold text-amber-950 hover:text-amber-800"
            >
              maps developer site
            </a>{' '}
            for instructions to update your account.
          </span>
        </div>
      )}

      {/* AppSheet-style #2E7D32 Top App Bar */}
      <header className="flex h-14 shrink-0 items-center justify-between gap-3 border-b border-eco-800/30 bg-eco-600 px-3 text-white shadow-xs sm:px-5 dark:border-eco-900/60 dark:bg-[#0D1E10] dark:text-eco-50">
        <div className="flex min-w-0 items-center gap-2.5">
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            aria-label={t.openSidebar}
            title={t.openSidebar}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-white/90 transition-colors hover:bg-eco-700 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80 dark:text-eco-200 dark:hover:bg-eco-900/60 dark:hover:text-white"
          >
            <Menu className="h-5 w-5" />
          </button>

          <button
            type="button"
            onClick={() => setShowSplash(true)}
            title={t.splash.openCover}
            aria-label={t.splash.openCover}
            className="flex min-w-0 items-center gap-2.5 rounded-xl py-1 pe-2 text-start transition-colors hover:bg-eco-700/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80 dark:hover:bg-eco-900/50"
          >
            <div className="flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-full bg-white shadow-2xs ring-1 ring-white/40 dark:bg-white">
              <EcoLogo size={28} />
            </div>
            <div className="min-w-0">
              <span className="block truncate font-display text-base font-semibold tracking-tight text-white dark:text-eco-50">
                {headerTitle}
              </span>
              {activeTab !== 'chat' && (
                <span className="block truncate text-[10px] font-medium leading-none text-eco-100/95 dark:text-eco-300/85">
                  {t.brandName}
                </span>
              )}
            </div>
          </button>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <div
            role="group"
            aria-label="Language selector"
            className="flex items-center rounded-lg bg-eco-800/55 p-0.5 dark:bg-eco-950/80 dark:border dark:border-eco-900/60"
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
                  onClick={() => setLanguage(item.code)}
                  className={`min-h-[30px] rounded-md px-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80 ${
                    active
                      ? 'bg-white text-eco-700 shadow-2xs dark:bg-eco-500 dark:text-slate-950'
                      : 'text-eco-100 hover:text-white dark:text-eco-200/80 dark:hover:text-white'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>

          {activeTab === 'chat' && (
            <button
              type="button"
              onClick={handleNewChat}
              title={t.newChat}
              aria-label={t.newChat}
              className="flex h-9 items-center gap-1.5 rounded-lg border border-white/25 bg-eco-700/75 px-2.5 sm:px-3 text-xs font-medium text-white transition-colors hover:bg-eco-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80 dark:border-eco-800 dark:bg-[#142B18] dark:text-eco-100 dark:hover:bg-[#1A351F] whitespace-nowrap shrink-0"
            >
              <SquarePen className="h-3.5 w-3.5 text-eco-100 dark:text-eco-300" />
              <span className="hidden sm:inline">{t.newChat}</span>
            </button>
          )}
        </div>
      </header>

      {/* Main Content Workspace */}
      <div className="flex min-w-0 flex-1 min-h-0 flex-col">
        {activeTab === 'data' ? (
          <EcoBioTraceDataView
            samples={samples}
            liveSensorStatus={liveSensorStatus}
            syncState={syncState}
            onOpenAddModal={() => setAddSampleModalOpen(true)}
            onOpenSyncModal={() => setSheetsSyncModalOpen(true)}
            onRefreshSync={handleRefreshSyncSamples}
            onDeleteSample={handleDeleteSample}
            onViewOnMap={handleViewSampleOnMap}
            onAnalyzeSample={handleAnalyzeSampleInChat}
            language={language}
            t={t}
          />
        ) : activeTab === 'map' ? (
          <MonitoringMapView
            samples={samples}
            selectedSampleId={selectedMapSampleId}
            onSelectSampleId={setSelectedMapSampleId}
            onOpenAddModal={() => setAddSampleModalOpen(true)}
            onOpenDataLog={() => setActiveTab('data')}
            onAnalyzeSample={handleAnalyzeSampleInChat}
            language={language}
            t={t}
          />
        ) : (
          <>
            {/* Main Chat Canvas */}
            <main className="eco-scroll flex-1 overflow-y-auto px-4 sm:px-6">
              {messages.length === 0 ? (
                <div className="mx-auto flex min-h-full max-w-[760px] flex-col items-center justify-center py-10 text-center">
                  <div className="mb-5">
                    <EcoAiIcon size={64} className="shadow-md" />
                  </div>

                  <h1 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900 dark:text-slate-50 [text-wrap:balance] max-w-xl">
                    {t.welcomeTitle}
                  </h1>
                  <p className="mt-2.5 max-w-lg text-sm sm:text-[15px] leading-relaxed text-slate-600 dark:text-slate-400">
                    {t.welcomeSubtitle}
                  </p>

                  {/* Quick Prompt Chips */}
                  <div className="mt-8 w-full max-w-2xl">
                    <p className="mb-3 text-xs font-medium text-slate-500 dark:text-slate-400">
                      {t.quickPromptsLabel}
                    </p>
                    <div className="flex flex-wrap items-center justify-center gap-2">
                      {t.quickPrompts.map((qp) => (
                        <button
                          key={qp.id}
                          type="button"
                          onClick={() => void sendMessage(qp.prompt)}
                          className="inline-flex min-h-[40px] items-center gap-2 rounded-full border border-eco-200/80 bg-white px-4 py-2 text-start text-xs sm:text-sm font-medium text-slate-700 shadow-2xs transition-colors hover:border-eco-600/50 hover:bg-eco-50/90 hover:text-eco-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-eco-600 dark:border-eco-900/50 dark:bg-[#101C12] dark:text-slate-200 dark:hover:border-eco-500/50 dark:hover:bg-eco-950/45 dark:hover:text-eco-100"
                        >
                          {getPromptIcon(qp.category)}
                          <span>{qp.label}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="mx-auto max-w-[780px] space-y-7 py-6 sm:py-8">
                  {messages.map((msg, idx) => {
                    const isLast = idx === messages.length - 1;
                    return (
                      <ChatMessageItem
                        key={msg.id}
                        message={msg}
                        isStreaming={isStreaming && isLast && msg.role === 'assistant'}
                        canRegenerate={isLast && msg.role === 'assistant'}
                        onRegenerate={() => void handleRegenerate()}
                        t={t}
                      />
                    );
                  })}
                  <div ref={messagesEndRef} />
                </div>
              )}
            </main>

            {/* Bottom Composer Area */}
            <footer className="shrink-0 bg-[#F5F9F5]/95 px-4 pb-3 pt-2 sm:px-6 dark:bg-[#09120B]/95">
              <div className="mx-auto max-w-[780px] space-y-2">
                {messages.length > 0 && (
                  <div className="eco-scroll flex items-center gap-1.5 overflow-x-auto pb-1">
                    {t.quickPrompts.map((qp) => (
                      <button
                        key={qp.id}
                        type="button"
                        disabled={isStreaming}
                        onClick={() => void sendMessage(qp.prompt)}
                        className="inline-flex min-h-[34px] shrink-0 items-center gap-1.5 rounded-full border border-eco-200/80 bg-white px-3 py-1 text-xs font-medium text-slate-700 transition-colors hover:border-eco-600/50 hover:bg-eco-50/90 hover:text-eco-950 disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-eco-600 dark:border-eco-900/50 dark:bg-[#101C12] dark:text-slate-300 dark:hover:border-eco-500/50 dark:hover:bg-eco-950/45 whitespace-nowrap"
                      >
                        {getPromptIcon(qp.category)}
                        <span>{qp.label}</span>
                      </button>
                    ))}
                  </div>
                )}

                <div className="rounded-2xl border border-eco-900/12 bg-white p-2 shadow-xs transition-colors focus-within:border-eco-600/60 dark:border-eco-900/50 dark:bg-[#101C12] dark:focus-within:border-eco-500/60">
                  {attachment && (
                    <div className="mb-2 flex items-center gap-2.5 px-2 pt-1">
                      <div className="relative inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 p-1.5 dark:border-slate-700 dark:bg-slate-900">
                        <img
                          src={attachment.data}
                          alt={attachment.name}
                          referrerPolicy="no-referrer"
                          className="h-12 w-12 rounded-lg object-cover"
                        />
                        <span className="max-w-[160px] truncate text-xs font-medium text-slate-700 dark:text-slate-300">
                          {attachment.name}
                        </span>
                        <button
                          type="button"
                          onClick={() => setAttachment(null)}
                          aria-label={t.removeAttachment}
                          className="flex h-6 w-6 items-center justify-center rounded-md text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  )}

                  <textarea
                    ref={textareaRef}
                    rows={1}
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={handleComposerKeyDown}
                    placeholder={t.composerPlaceholder}
                    aria-label={t.composerPlaceholder}
                    className="w-full resize-none bg-transparent px-2.5 py-2 text-[15px] leading-relaxed text-slate-900 placeholder:text-slate-400 focus:outline-none dark:text-slate-100 dark:placeholder:text-slate-500"
                  />

                  <div className="mt-1 flex items-center justify-between gap-2 px-1">
                    <div className="flex items-center gap-1">
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/png,image/jpeg,image/webp"
                        onChange={handleImageSelect}
                        className="hidden"
                      />
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        title={t.attachImageBtn}
                        aria-label={t.attachImageBtn}
                        className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-xs font-medium text-slate-600 transition-colors hover:bg-eco-50 hover:text-eco-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-eco-600 dark:text-slate-400 dark:hover:bg-eco-950/50 dark:hover:text-eco-100 whitespace-nowrap"
                      >
                        <ImagePlus className="h-4 w-4 shrink-0" />
                        <span className="hidden sm:inline">{t.attachImageBtn}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setSampleModalOpen(true)}
                        className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-xs font-medium text-slate-600 transition-colors hover:bg-eco-50 hover:text-eco-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-eco-600 dark:text-slate-400 dark:hover:bg-eco-950/50 dark:hover:text-eco-100 whitespace-nowrap"
                      >
                        <FlaskConical className="h-4 w-4 shrink-0 text-eco-600 dark:text-eco-400" />
                        <span>{t.labSampleBtn}</span>
                      </button>
                    </div>

                    {isStreaming ? (
                      <button
                        type="button"
                        onClick={() => {
                          abortRef.current?.abort();
                          setIsStreaming(false);
                        }}
                        aria-label={t.stop}
                        title={t.stop}
                        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-slate-900 text-white transition-colors hover:bg-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-eco-600 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-slate-300"
                      >
                        <Square className="h-3.5 w-3.5 fill-current" />
                      </button>
                    ) : (
                      <button
                        type="button"
                        disabled={!canSend}
                        onClick={() => void sendMessage()}
                        aria-label={t.send}
                        title={t.send}
                        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-eco-600 text-white shadow-sm transition-colors hover:bg-eco-700 disabled:bg-slate-200 disabled:text-slate-400 disabled:shadow-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-eco-600 dark:bg-eco-600 dark:text-white dark:hover:bg-eco-500 dark:disabled:bg-slate-800 dark:disabled:text-slate-600"
                      >
                        <svg
                          width="18"
                          height="18"
                          viewBox="0 0 24 24"
                          fill="none"
                          xmlns="http://www.w3.org/2000/svg"
                          aria-hidden="true"
                        >
                          <path
                            d="M21.2 3.4L2.8 10.6C1.9 10.95 1.92 12.22 2.83 12.54L8.6 14.55L18.2 6.5L11.2 15.65L16.75 19.65C17.56 20.23 18.7 19.8 18.92 18.82L22.35 4.42C22.54 3.63 21.96 3.1 21.2 3.4Z"
                            fill="currentColor"
                          />
                        </svg>
                      </button>
                    )}
                  </div>
                </div>

                <p className="text-center text-[11px] text-slate-500 dark:text-slate-400">
                  {t.disclaimer}
                </p>
              </div>
            </footer>
          </>
        )}
      </div>

      {/* AppSheet-style Bottom Navigation Bar */}
      <nav
        aria-label={t.brandName}
        className="grid h-14 shrink-0 grid-cols-3 border-t border-eco-900/10 bg-white dark:border-eco-900/50 dark:bg-[#0D1E10]"
      >
        {bottomTabs.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`relative flex h-full min-h-[44px] flex-col items-center justify-center gap-0.5 px-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-eco-600 ${
                isActive
                  ? 'bg-eco-50/85 text-eco-700 dark:bg-eco-950/50 dark:text-eco-300'
                  : 'text-slate-500 hover:text-eco-700 dark:text-slate-400 dark:hover:text-eco-300'
              }`}
            >
              {isActive && (
                <span
                  aria-hidden="true"
                  className="absolute top-0 h-0.5 w-12 rounded-full bg-eco-600 dark:bg-eco-400"
                />
              )}
              {tab.renderIcon(isActive)}
              <span className="text-[11px] font-semibold tracking-tight whitespace-nowrap">
                {tab.label}
              </span>
            </button>
          );
        })}
      </nav>

      <SampleModal
        isOpen={sampleModalOpen}
        onClose={() => setSampleModalOpen(false)}
        onSubmitPrompt={(prompt) => void sendMessage(prompt)}
        language={language}
        t={t}
      />

      <AddSampleModal
        isOpen={addSampleModalOpen}
        onClose={() => setAddSampleModalOpen(false)}
        onAddSample={handleAddSample}
        t={t}
      />

      <SheetsSyncModal
        isOpen={sheetsSyncModalOpen}
        onClose={() => setSheetsSyncModalOpen(false)}
        savedUrl={sheetsSyncUrl}
        onSaveUrl={(url) => {
          setSheetsSyncUrl(url);
          try {
            localStorage.setItem(STORAGE_SHEETS_URL_KEY, url);
          } catch {
            // Ignore storage errors
          }
        }}
        onSyncResult={applySheetsSyncResult}
        t={t}
      />

      <ThresholdsModal
        isOpen={thresholdsModalOpen}
        onClose={() => setThresholdsModalOpen(false)}
        t={t}
      />

      <AboutModal
        isOpen={aboutModalOpen}
        onClose={() => setAboutModalOpen(false)}
        t={t}
      />
    </div>
  );
}
