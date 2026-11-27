import type { Language, QuickPrompt } from '../types/chat';

export interface ThresholdRow {
  parameter: string;
  symbol: string;
  whoLimit: string;
  ecologicalGood: string;
  concernNote: string;
}

export interface TranslationBundle {
  brandName: string;
  newChat: string;
  conversations: string;
  noConversations: string;
  deleteChat: string;
  referenceGuide: string;
  referenceGuideTitle: string;
  referenceGuideSubtitle: string;
  themeLight: string;
  themeDark: string;
  welcomeTitle: string;
  welcomeSubtitle: string;
  quickPromptsLabel: string;
  composerPlaceholder: string;
  send: string;
  stop: string;
  labSampleBtn: string;
  attachImageBtn: string;
  removeAttachment: string;
  copy: string;
  copied: string;
  regenerate: string;
  thinking: string;
  disclaimer: string;
  close: string;
  clearHistory: string;
  openSidebar: string;
  closeSidebar: string;
  today: string;
  earlier: string;
  sampleModalTitle: string;
  sampleModalSubtitle: string;
  sampleWaterType: string;
  waterTypes: {
    drinking: string;
    surface: string;
    groundwater: string;
    wastewater: string;
  };
  fields: {
    nitrate: string;
    nitrite: string;
    ammonium: string;
    phosphate: string;
    dissolvedOxygen: string;
    ph: string;
    turbidity: string;
    eptIndex: string;
    notes: string;
  };
  sampleSubmit: string;
  sampleFillExample: string;
  sampleEmptyHint: string;
  quickPrompts: QuickPrompt[];
  thresholds: ThresholdRow[];
  thresholdHeaders: {
    parameter: string;
    whoLimit: string;
    ecologicalGood: string;
    notes: string;
  };
  imageOnlyPromptFallback: string;
  nav: {
    ecoAiChat: string;
    ecoBioTraceData: string;
    monitoringMap: string;
    bottomEcoAi: string;
    bottomEcoBioTrace: string;
    bottomMap: string;
    sensorsDatabase: string;
    about: string;
  };
  splash: {
    tagline: string;
    motto: string;
    arabicMotto: string;
    description: string;
    water: string;
    earth: string;
    loading: string;
    enter: string;
    openCover: string;
  };
  aboutModal: {
    title: string;
    subtitle: string;
    description: string;
    sensorsTitle: string;
    sensorsBody: string;
    thresholdsTitle: string;
    thresholdsBody: string;
    aiTitle: string;
    aiBody: string;
  };
  pollutantCategories: {
    heavy_metals: string;
    hydrocarbons: string;
    plastic_pet: string;
    pesticides: string;
    nitrates: string;
  };
  sampleWaterSources: {
    surface: string;
    groundwater: string;
  };
  ecoData: {
    title: string;
    subtitle: string;
    addNewSample: string;
    quickAddLabel: string;
    refreshSyncLabel: string;
    syncedNotice: string;
    searchPlaceholder: string;
    filterAll: string;
    filterRiskAll: string;
    filterPending: string;
    filterLow: string;
    filterMedium: string;
    filterHigh: string;
    filterCritical: string;
    filterAllPollutants: string;
    totalSamples: string;
    lowRiskCount: string;
    mediumRiskCount: string;
    highRiskCount: string;
    criticalRiskCount: string;
    colLocation: string;
    colWaterType: string;
    colPollutant: string;
    colNitrate: string;
    nitrateSensorLabel: string;
    sensorDeviceLabel: string;
    toxicPollutantLabel: string;
    commonSourceLabel: string;
    bioIndicatorLabel: string;
    bioremediatorAgentLabel: string;
    bioremediationLabel: string;
    ednaLabel: string;
    ecoAiLabel: string;
    locationLabel: string;
    statusColorLabel: string;
    viewCardsLabel: string;
    viewListLabel: string;
    liveSensorConnected: string;
    liveSensorStandby: string;
    liveSensorError: string;
    awaitingSensor: string;
    colTimestamp: string;
    colStatus: string;
    colActions: string;
    badgePending: string;
    badgeLow: string;
    badgeMedium: string;
    badgeHigh: string;
    badgeCritical: string;
    whoReferenceNote: string;
    syncSheetsBtn: string;
    syncModalTitle: string;
    syncModalSubtitle: string;
    syncUrlLabel: string;
    syncUrlPlaceholder: string;
    syncAction: string;
    syncing: string;
    syncSuccess: string;
    syncError: string;
    syncHint: string;
    viewOnMap: string;
    analyzeWithAi: string;
    deleteSample: string;
    emptyTitle: string;
    emptySubtitle: string;
    resetFilters: string;
  };
  addSampleModal: {
    title: string;
    subtitle: string;
    locationName: string;
    locationPlaceholder: string;
    latitude: string;
    longitude: string;
    useCurrentLocation: string;
    locating: string;
    geoError: string;
    waterType: string;
    pollutantCategory: string;
    nitrateMgL: string;
    nitrateOptionalHint: string;
    sensorDevice: string;
    bioremediation: string;
    bioremediationPlaceholder: string;
    edna: string;
    ednaPlaceholder: string;
    ecoAiNote: string;
    ecoAiNotePlaceholder: string;
    notes: string;
    notesPlaceholder: string;
    submit: string;
    cancel: string;
    liveSafetyLabel: string;
    validationLocation: string;
    validationCoordinates: string;
    validationNitrate: string;
  };
  monitoringMap: {
    title: string;
    subtitle: string;
    legendPending: string;
    legendLow: string;
    legendMedium: string;
    legendHigh: string;
    legendCritical: string;
    fitAllPins: string;
    stationsTitle: string;
    noMatchingStations: string;
    loadingMap: string;
    mapAuthError: string;
    missingKeyNotice: string;
    coordinatesLabel: string;
    recordedLabel: string;
    openInDataLog: string;
    analyzeSite: string;
    tapPinHint: string;
  };
}

export const TRANSLATIONS: Record<Language, TranslationBundle> = {
  en: {
    brandName: 'EcoBioApp',
    newChat: 'New chat',
    conversations: 'Recent analyses',
    noConversations: 'Your water quality chats will appear here.',
    deleteChat: 'Delete conversation',
    referenceGuide: 'Water thresholds',
    referenceGuideTitle: 'Water Quality Reference Thresholds',
    referenceGuideSubtitle: 'Key nitrate (mg/L), pollutant, and bio-indicator benchmarks used by Eco AI.',
    themeLight: 'Light mode',
    themeDark: 'Dark mode',
    welcomeTitle: 'Environmental & water quality intelligence',
    welcomeSubtitle:
      'Ask about nitrate (mg/L) limits, aquatic pollutants, or macroinvertebrate bio-indicators in English, French, or Arabic.',
    quickPromptsLabel: 'Suggested prompts',
    composerPlaceholder: 'Ask Eco AI about nitrate mg/L, pollutants, or bio-indicators...',
    send: 'Send message',
    stop: 'Stop generating',
    labSampleBtn: 'Lab sample',
    attachImageBtn: 'Upload photo or test strip',
    removeAttachment: 'Remove image',
    copy: 'Copy',
    copied: 'Copied',
    regenerate: 'Regenerate',
    thinking: 'Analyzing water parameters...',
    disclaimer:
      'Eco AI provides environmental monitoring guidance. Confirm regulatory compliance with certified laboratory testing.',
    close: 'Close',
    clearHistory: 'Clear all',
    openSidebar: 'Open sidebar',
    closeSidebar: 'Close sidebar',
    today: 'Today',
    earlier: 'Previous',
    sampleModalTitle: 'Analyze Water Sample',
    sampleModalSubtitle: 'Enter available field or lab readings. Leave blank any parameter not measured.',
    sampleWaterType: 'Water source',
    waterTypes: {
      drinking: 'Drinking water',
      surface: 'River / Surface water',
      groundwater: 'Groundwater / Well',
      wastewater: 'Wastewater effluent',
    },
    fields: {
      nitrate: 'Nitrate NO₃⁻ (mg/L)',
      nitrite: 'Nitrite NO₂⁻ (mg/L)',
      ammonium: 'Ammonium NH₄⁺ (mg/L)',
      phosphate: 'Phosphate PO₄³⁻ (mg/L)',
      dissolvedOxygen: 'Dissolved O₂ (mg/L)',
      ph: 'pH',
      turbidity: 'Turbidity (NTU)',
      eptIndex: 'Bio-indicator (EPT / IBGN)',
      notes: 'Site observations (algal bloom, odor, runoff)',
    },
    sampleSubmit: 'Analyze with Eco AI',
    sampleFillExample: 'Load example reading',
    sampleEmptyHint: 'Enter at least one parameter or observation to run an analysis.',
    imageOnlyPromptFallback: 'Please analyze this water quality image or laboratory test strip.',
    quickPrompts: [
      {
        id: 'en-nitrate',
        category: 'nitrates',
        label: 'Nitrate 62 mg/L assessment',
        prompt:
          'A rural well sample measures 62 mg/L of Nitrate (NO₃⁻) and 0.4 mg/L of Nitrite (NO₂⁻). Evaluate the health risks against WHO and EU limits and recommend remediation options.',
      },
      {
        id: 'en-bio',
        category: 'bioindicators',
        label: 'EPT & IBGN bio-indicators',
        prompt:
          'Explain how benthic macroinvertebrates (EPT index, IBGN, and IBMWP) and diatom indices detect chronic nutrient and organic pollution in rivers.',
      },
      {
        id: 'en-eutrophication',
        category: 'pollutants',
        label: 'Nitrates, phosphates & algal blooms',
        prompt:
          'Compare Nitrate (mg/L), Phosphate (mg/L), and Dissolved Oxygen thresholds that trigger freshwater eutrophication and cyanobacterial blooms.',
      },
      {
        id: 'en-conversion',
        category: 'standards',
        label: 'Convert NO₃-N to NO₃⁻ (WHO vs EPA)',
        prompt:
          'How do I convert 10 mg/L of NO₃-N (US EPA standard) into mg/L as NO₃⁻ (WHO / EU standard), and why does this distinction matter in lab reports?',
      },
      {
        id: 'en-metals',
        category: 'pollutants',
        label: 'Heavy metals & PFAS screening',
        prompt:
          'Summarize key drinking water limits and ecological impacts for lead, arsenic, cadmium, and PFAS, plus common analytical detection methods.',
      },
    ],
    thresholdHeaders: {
      parameter: 'Parameter',
      whoLimit: 'Drinking limit',
      ecologicalGood: 'Healthy surface water',
      notes: 'Monitoring context',
    },
    thresholds: [
      {
        parameter: 'Nitrate (NO₃⁻)',
        symbol: 'mg/L',
        whoLimit: '≤ 50 mg/L (WHO / EU)',
        ecologicalGood: '< 10 mg/L',
        concernNote: '50 mg/L NO₃⁻ equals 11.3 mg/L NO₃-N (EPA MCL is 10 mg/L NO₃-N ≈ 44.3 mg/L NO₃⁻).',
      },
      {
        parameter: 'Nitrite (NO₂⁻)',
        symbol: 'mg/L',
        whoLimit: '≤ 3.0 mg/L (acute)',
        ecologicalGood: '< 0.05 mg/L',
        concernNote: '0.2 mg/L WHO chronic guideline; toxic to salmonids and infants (methemoglobinemia).',
      },
      {
        parameter: 'Ammonium (NH₄⁺)',
        symbol: 'mg/L',
        whoLimit: '≤ 0.50 mg/L (EU indicator)',
        ecologicalGood: '< 0.10 mg/L',
        concernNote: 'Shifts to toxic unionized ammonia (NH₃) as pH and temperature increase.',
      },
      {
        parameter: 'Phosphate (PO₄³⁻)',
        symbol: 'mg/L',
        whoLimit: 'No health MCL',
        ecologicalGood: '< 0.10 mg/L',
        concernNote: 'Primary driver of freshwater eutrophication and algal blooms.',
      },
      {
        parameter: 'Dissolved Oxygen (DO)',
        symbol: 'mg/L',
        whoLimit: 'Saturation preferred',
        ecologicalGood: '≥ 7.0 mg/L',
        concernNote: 'Below 4 mg/L stresses fish; below 2 mg/L causes hypoxia and fish kills.',
      },
      {
        parameter: 'EPT Bio-indicator',
        symbol: 'taxa',
        whoLimit: 'N/A (ecological)',
        ecologicalGood: '≥ 10 EPT taxa / IBGN ≥ 14',
        concernNote: 'Mayflies, stoneflies, and caddisflies disappear early under organic or pesticide stress.',
      },
    ],
    nav: {
      ecoAiChat: 'Eco AI',
      ecoBioTraceData: 'EcoBioTrace',
      monitoringMap: 'Map',
      bottomEcoAi: 'Eco AI',
      bottomEcoBioTrace: 'EcoBioTrace',
      bottomMap: 'Map',
      sensorsDatabase: 'Sensors Database',
      about: 'About',
    },
    splash: {
      tagline: 'Environmental Monitoring · EcoBioTrace · Eco AI',
      motto: 'Hand in Hand.. Protecting Our Planet',
      arabicMotto: 'يداً بيد.. نحمي كوكبنا',
      description:
        'Real-time water quality sensor tracking, interactive sampling station maps, and Eco AI environmental diagnostics.',
      water: 'Water',
      earth: 'Earth',
      loading: 'Ready for environmental monitoring',
      enter: 'Enter EcoBioApp',
      openCover: 'Show cover screen',
    },
    aboutModal: {
      title: 'About EcoBioApp',
      subtitle: 'Field Water Quality & Bio-Indicator Monitoring',
      description:
        'EcoBioApp combines structured EcoBioTrace field sensor records, interactive geospatial mapping, and the Eco AI assistant for environmental teams working in English, French, and Arabic.',
      sensorsTitle: 'Sensors Database (EcoBioTrace)',
      sensorsBody:
        'Logs surface and groundwater stations with pollutant categories (Heavy Metals, Hydrocarbons, PET Plastic, Organophosphate Pesticides, Nitrates) and nitrate sensor readings (mg/L).',
      thresholdsTitle: 'WHO / EPA Risk Classification',
      thresholdsBody:
        'Automatically flags readings as Low (< 25 mg/L), Medium (25–49.9 mg/L), High (50–99.9 mg/L, WHO limit), or Critical (≥ 100 mg/L).',
      aiTitle: 'Eco AI Diagnostics',
      aiBody:
        'Evaluates chemical readings, test-strip images, and benthic macroinvertebrate indices (EPT / IBGN) directly from any logged station.',
    },
    pollutantCategories: {
      heavy_metals: 'Heavy Metals: Lead / Cadmium / Mercury',
      hydrocarbons: 'Hydrocarbons & Petroleum',
      plastic_pet: 'Plastic Waste (PET)',
      pesticides: 'Organophosphate Pesticides',
      nitrates: 'Nitrates',
    },
    sampleWaterSources: {
      surface: 'Surface',
      groundwater: 'Groundwater',
    },
    ecoData: {
      title: 'EcoBioTrace',
      subtitle: 'Field water quality readings across surface and groundwater stations.',
      addNewSample: 'Add New Sample',
      quickAddLabel: 'Quick add sample',
      refreshSyncLabel: 'Refresh & sync records',
      syncedNotice: 'Records synced',
      searchPlaceholder: 'Search location, coordinates, notes, or pollutant...',
      filterAll: 'All sources',
      filterRiskAll: 'All levels',
      filterPending: 'Awaiting',
      filterLow: 'Low (< 25)',
      filterMedium: 'Medium (25–49)',
      filterHigh: 'High (50–99)',
      filterCritical: 'Critical (≥ 100)',
      filterAllPollutants: 'All pollutants',
      totalSamples: 'Logged samples',
      lowRiskCount: 'Low risk',
      mediumRiskCount: 'Medium risk',
      highRiskCount: 'High risk',
      criticalRiskCount: 'Critical risk',
      colLocation: 'Environment / Location',
      colWaterType: 'Water Type',
      colPollutant: 'Pollutant Category',
      colNitrate: 'Nitrate (mg/L)',
      nitrateSensorLabel: 'Nitrate Sensor / Nitrate mg/L',
      sensorDeviceLabel: 'ESP32 Sensor Device',
      toxicPollutantLabel: 'Toxic Pollutant',
      commonSourceLabel: 'Common Source',
      bioIndicatorLabel: 'Bio-indicator',
      bioremediatorAgentLabel: 'Bioremediator Agent',
      bioremediationLabel: 'Bioremediation Mechanism',
      ednaLabel: 'eDNA & Molecular Analysis',
      ecoAiLabel: 'AI Bioinformatics Report',
      locationLabel: 'Location',
      statusColorLabel: 'Status Color',
      viewCardsLabel: 'Cards',
      viewListLabel: 'List',
      liveSensorConnected: 'Google Sheets Sync Active',
      liveSensorStandby: 'Connected · Awaiting live nitrate reading',
      liveSensorError: 'Sync retry available via Refresh',
      awaitingSensor: 'Awaiting Eco Sense live data',
      colTimestamp: 'Timestamp',
      colStatus: 'Risk Level',
      colActions: 'Actions',
      badgePending: 'Awaiting',
      badgeLow: 'Low',
      badgeMedium: 'Medium',
      badgeHigh: 'High',
      badgeCritical: 'Critical',
      whoReferenceNote: 'Low < 25 · Medium 25–49.9 · High 50–99.9 · Critical ≥ 100 mg/L',
      syncSheetsBtn: 'Sync Eco Sense (Google Sheets)',
      syncModalTitle: 'Sync ESP32 "Eco Sense" (EcoSense)',
      syncModalSubtitle:
        'Connect your Google Apps Script Web App or published Google Sheets JSON/CSV endpoint to stream live nitrate readings.',
      syncUrlLabel: 'Google Sheets / Apps Script URL',
      syncUrlPlaceholder: 'https://script.google.com/macros/s/.../exec',
      syncAction: 'Sync live readings',
      syncing: 'Syncing...',
      syncSuccess: 'Synced live readings from Eco Sense',
      syncError: 'Unable to sync from that Google Sheets / Apps Script URL.',
      syncHint:
        'Leave nitrate fields empty until your ESP32 "Eco Sense" device publishes real values to your sheet.',
      viewOnMap: 'View on Map',
      analyzeWithAi: 'Analyze with Eco AI',
      deleteSample: 'Delete sample',
      emptyTitle: 'No matching water samples',
      emptySubtitle: 'Adjust your search or filters, or log a new field measurement.',
      resetFilters: 'Reset filters',
    },
    addSampleModal: {
      title: 'Add New EcoBioTrace Sample',
      subtitle: 'Record field coordinates, water source, dominant pollutant category, and optional nitrate reading.',
      locationName: 'Environment / Location Name',
      locationPlaceholder: 'e.g. Surface Water — Souk Ahras',
      latitude: 'Latitude',
      longitude: 'Longitude',
      useCurrentLocation: 'Use GPS',
      locating: 'Locating...',
      geoError: 'Unable to retrieve GPS coordinates.',
      waterType: 'Water Type',
      pollutantCategory: 'Pollutant Category',
      nitrateMgL: 'Nitrate Sensor / Nitrate mg/L',
      nitrateOptionalHint: 'Optional — leave empty while awaiting Eco Sense reading',
      sensorDevice: 'Sensor Device',
      bioremediation: 'Bioremediation (optional)',
      bioremediationPlaceholder: 'e.g. Phragmites wetland denitrification',
      edna: 'eDNA Markers (optional)',
      ednaPlaceholder: 'e.g. EPT taxa · Nitrospira 16S',
      ecoAiNote: 'Eco AI Assessment (optional)',
      ecoAiNotePlaceholder: 'Preliminary diagnostic note...',
      notes: 'Field Observations (optional)',
      notesPlaceholder: 'Turbidity, algal film, nearby runoff, or odor notes...',
      submit: 'Save Sample',
      cancel: 'Cancel',
      liveSafetyLabel: 'Risk Level Preview',
      validationLocation: 'Please enter a location name.',
      validationCoordinates: 'Enter valid coordinates (Latitude -90 to 90, Longitude -180 to 180).',
      validationNitrate: 'Enter a valid non-negative nitrate concentration in mg/L.',
    },
    monitoringMap: {
      title: 'Map',
      subtitle: 'Tap any station pin to inspect its EcoBioTrace summary card.',
      legendPending: 'Awaiting Eco Sense (--)',
      legendLow: 'Low (< 25 mg/L)',
      legendMedium: 'Medium (25–49.9 mg/L)',
      legendHigh: 'High (50–99.9 mg/L)',
      legendCritical: 'Critical (≥ 100 mg/L)',
      fitAllPins: 'Fit all stations',
      stationsTitle: 'Sampling Stations',
      noMatchingStations: 'No stations match the active filter.',
      loadingMap: 'Loading Google Maps...',
      mapAuthError: 'Unable to load Google Maps. Please verify your API key or network connection.',
      missingKeyNotice: 'Google Maps API key is not configured yet.',
      coordinatesLabel: 'Coordinates',
      recordedLabel: 'Recorded',
      openInDataLog: 'EcoBioTrace',
      analyzeSite: 'Analyze with Eco AI',
      tapPinHint: 'Tap a pin to open station details',
    },
  },
  fr: {
    brandName: 'EcoBioApp',
    newChat: 'Nouvelle discussion',
    conversations: 'Analyses récentes',
    noConversations: 'Vos échanges sur la qualité de l’eau apparaîtront ici.',
    deleteChat: 'Supprimer la discussion',
    referenceGuide: 'Seuils de référence',
    referenceGuideTitle: 'Seuils de Référence — Qualité de l’Eau',
    referenceGuideSubtitle: 'Repères clés pour les nitrates (mg/L), polluants chimiques et bio-indicateurs aquatiques.',
    themeLight: 'Mode clair',
    themeDark: 'Mode sombre',
    welcomeTitle: 'Veille environnementale et qualité de l’eau',
    welcomeSubtitle:
      'Posez vos questions sur les nitrates (mg/L), les polluants ou les bio-indicateurs en français, arabe ou anglais.',
    quickPromptsLabel: 'Suggestions rapides',
    composerPlaceholder: 'Interrogez Eco AI sur les nitrates (mg/L), polluants ou bio-indicateurs...',
    send: 'Envoyer',
    stop: 'Arrêter',
    labSampleBtn: 'Échantillon',
    attachImageBtn: 'Importer photo ou bandelette',
    removeAttachment: 'Retirer l’image',
    copy: 'Copier',
    copied: 'Copié',
    regenerate: 'Régénérer',
    thinking: 'Analyse des paramètres en cours...',
    disclaimer:
      'Eco AI fournit une aide au suivi environnemental. Validez la conformité réglementaire par un laboratoire accrédité.',
    close: 'Fermer',
    clearHistory: 'Tout effacer',
    openSidebar: 'Ouvrir le menu',
    closeSidebar: 'Fermer le menu',
    today: 'Aujourd’hui',
    earlier: 'Précédent',
    sampleModalTitle: 'Analyser un Échantillon d’Eau',
    sampleModalSubtitle: 'Saisissez les mesures disponibles (terrain ou laboratoire). Laissez vide si non mesuré.',
    sampleWaterType: 'Type d’eau',
    waterTypes: {
      drinking: 'Eau potable',
      surface: 'Rivière / Eau de surface',
      groundwater: 'Nappe phréatique / Puits',
      wastewater: 'Rejet / Eaux usées',
    },
    fields: {
      nitrate: 'Nitrates NO₃⁻ (mg/L)',
      nitrite: 'Nitrites NO₂⁻ (mg/L)',
      ammonium: 'Ammonium NH₄⁺ (mg/L)',
      phosphate: 'Phosphates PO₄³⁻ (mg/L)',
      dissolvedOxygen: 'Oxygène dissous O₂ (mg/L)',
      ph: 'pH',
      turbidity: 'Turbidité (NTU)',
      eptIndex: 'Bio-indicateur (IBGN / EPT)',
      notes: 'Observations (algues, odeur, ruissellement)',
    },
    sampleSubmit: 'Analyser avec Eco AI',
    sampleFillExample: 'Charger un exemple',
    sampleEmptyHint: 'Renseignez au moins un paramètre ou une observation pour lancer l’analyse.',
    imageOnlyPromptFallback: 'Veuillez analyser cette photo de qualité d’eau ou bandelette de test.',
    quickPrompts: [
      {
        id: 'fr-nitrate',
        category: 'nitrates',
        label: 'Nitrates à 62 mg/L : diagnostic',
        prompt:
          'Un puits agricole présente 62 mg/L de nitrates (NO₃⁻) et 0,4 mg/L de nitrites (NO₂⁻). Évaluez les risques selon les normes OMS et UE et proposez des solutions de traitement.',
      },
      {
        id: 'fr-bio',
        category: 'bioindicators',
        label: 'Bio-indicateurs IBGN, EPT et diatomées',
        prompt:
          'Comment les macro-invertébrés benthiques (indice IBGN, EPT) et l’indice biologique diatomées (IBD) révèlent-ils la pollution chronique d’un cours d’eau ?',
      },
      {
        id: 'fr-eutro',
        category: 'pollutants',
        label: 'Eutrophisation : nitrates et phosphates',
        prompt:
          'Quels seuils de nitrates (mg/L), orthophosphates (mg/L) et oxygène dissous déclenchent l’eutrophisation et les proliférations de cyanobactéries ?',
      },
      {
        id: 'fr-conv',
        category: 'standards',
        label: 'Convertir NO₃-N en mg/L de NO₃⁻',
        prompt:
          'Comment convertir 10 mg/L d’azote nitrique (NO₃-N) en mg/L de nitrates (NO₃⁻) et comparer les normes OMS, UE et EPA ?',
      },
      {
        id: 'fr-metals',
        category: 'pollutants',
        label: 'Métaux lourds et micropolluants',
        prompt:
          'Résumez les valeurs limites en eau potable et les méthodes de suivi pour le plomb, l’arsenic, les pesticides et les PFAS.',
      },
    ],
    thresholdHeaders: {
      parameter: 'Paramètre',
      whoLimit: 'Limite eau potable',
      ecologicalGood: 'Bon état écologique',
      notes: 'Contexte de suivi',
    },
    thresholds: [
      {
        parameter: 'Nitrates (NO₃⁻)',
        symbol: 'mg/L',
        whoLimit: '≤ 50 mg/L (OMS / UE)',
        ecologicalGood: '< 10 mg/L',
        concernNote: '50 mg/L de NO₃⁻ équivalent à 11,3 mg/L de NO₃-N.',
      },
      {
        parameter: 'Nitrites (NO₂⁻)',
        symbol: 'mg/L',
        whoLimit: '≤ 0,50 mg/L (UE) / 3 mg/L (OMS)',
        ecologicalGood: '< 0,05 mg/L',
        concernNote: 'Très toxiques pour la faune piscicole et les nourrissons.',
      },
      {
        parameter: 'Ammonium (NH₄⁺)',
        symbol: 'mg/L',
        whoLimit: '≤ 0,50 mg/L (indicateur UE)',
        ecologicalGood: '< 0,10 mg/L',
        concernNote: 'L’équilibre NH₄⁺ / NH₃ toxique dépend fortement du pH et de la température.',
      },
      {
        parameter: 'Phosphates (PO₄³⁻)',
        symbol: 'mg/L',
        whoLimit: 'Pas de seuil sanitaire',
        ecologicalGood: '< 0,10 mg/L',
        concernNote: 'Facteur limitant principal de l’eutrophisation en eau douce.',
      },
      {
        parameter: 'Oxygène dissous (O₂)',
        symbol: 'mg/L',
        whoLimit: 'Proche de la saturation',
        ecologicalGood: '≥ 7,0 mg/L',
        concernNote: 'Sous 4 mg/L : stress biologique ; sous 2 mg/L : hypoxie critique.',
      },
      {
        parameter: 'Bio-indicateur IBGN / EPT',
        symbol: 'indice',
        whoLimit: 'N/A (écologique)',
        ecologicalGood: 'IBGN ≥ 14 / EPT ≥ 10',
        concernNote: 'Les taxons polluo-sensibles (éphémères, plécoptères, trichoptères) régressent dès les premières perturbations.',
      },
    ],
    nav: {
      ecoAiChat: 'Eco AI',
      ecoBioTraceData: 'EcoBioTrace',
      monitoringMap: 'Carte',
      bottomEcoAi: 'Eco AI',
      bottomEcoBioTrace: 'EcoBioTrace',
      bottomMap: 'Carte',
      sensorsDatabase: 'Base de données capteurs',
      about: 'À propos',
    },
    splash: {
      tagline: 'Veille environnementale · EcoBioTrace · Eco AI',
      motto: 'Main dans la main.. protégeons notre planète',
      arabicMotto: 'يداً بيد.. نحمي كوكبنا',
      description:
        'Suivi des capteurs de qualité de l’eau, carte interactive des stations de prélèvement et diagnostics environnementaux Eco AI.',
      water: 'Eau',
      earth: 'Terre',
      loading: 'Prêt pour le suivi environnemental',
      enter: 'Entrer dans EcoBioApp',
      openCover: 'Afficher l’écran de couverture',
    },
    aboutModal: {
      title: 'À propos d’EcoBioApp',
      subtitle: 'Suivi terrain de la qualité de l’eau et des bio-indicateurs',
      description:
        'EcoBioApp réunit les relevés de capteurs EcoBioTrace, la cartographie interactive des stations et l’assistant Eco AI en français, arabe et anglais.',
      sensorsTitle: 'Base de données capteurs (EcoBioTrace)',
      sensorsBody:
        'Enregistre les stations d’eau de surface et souterraine avec catégorie de polluant (métaux lourds, hydrocarbures, plastique PET, pesticides organophosphorés, nitrates) et capteur nitrates (mg/L).',
      thresholdsTitle: 'Classification OMS / EPA',
      thresholdsBody:
        'Classe automatiquement chaque lecture en Faible (< 25 mg/L), Moyen (25–49,9 mg/L), Élevé (50–99,9 mg/L) ou Critique (≥ 100 mg/L).',
      aiTitle: 'Diagnostics Eco AI',
      aiBody:
        'Analyse les mesures physico-chimiques, les photos de bandelettes et les indices biologiques (IBGN / EPT) directement depuis chaque station.',
    },
    pollutantCategories: {
      heavy_metals: 'Métaux lourds : Plomb / Cadmium / Mercure',
      hydrocarbons: 'Hydrocarbures et pétrole',
      plastic_pet: 'Déchets plastiques (PET)',
      pesticides: 'Pesticides organophosphorés',
      nitrates: 'Nitrates',
    },
    sampleWaterSources: {
      surface: 'Surface',
      groundwater: 'Souterraine',
    },
    ecoData: {
      title: 'EcoBioTrace',
      subtitle: 'Relevés terrain des stations d’eau de surface et souterraine.',
      addNewSample: 'Ajouter un échantillon',
      quickAddLabel: 'Ajout rapide',
      refreshSyncLabel: 'Actualiser et synchroniser',
      syncedNotice: 'Données synchronisées',
      searchPlaceholder: 'Rechercher lieu, coordonnées, notes ou polluant...',
      filterAll: 'Toutes les eaux',
      filterRiskAll: 'Tous les niveaux',
      filterPending: 'En attente',
      filterLow: 'Faible (< 25)',
      filterMedium: 'Moyen (25–49)',
      filterHigh: 'Élevé (50–99)',
      filterCritical: 'Critique (≥ 100)',
      filterAllPollutants: 'Tous les polluants',
      totalSamples: 'Échantillons',
      lowRiskCount: 'Risque faible',
      mediumRiskCount: 'Risque moyen',
      highRiskCount: 'Risque élevé',
      criticalRiskCount: 'Risque critique',
      colLocation: 'Milieu / Localisation',
      colWaterType: 'Type d’eau',
      colPollutant: 'Catégorie de polluant',
      colNitrate: 'Nitrates (mg/L)',
      nitrateSensorLabel: 'Capteur Nitrates / Nitrate mg/L',
      sensorDeviceLabel: 'Capteur ESP32',
      toxicPollutantLabel: 'Polluant toxique',
      commonSourceLabel: 'Source courante',
      bioIndicatorLabel: 'Bio-indicateur',
      bioremediatorAgentLabel: 'Agent biorémédiateur',
      bioremediationLabel: 'Mécanisme de biorémédiation',
      ednaLabel: 'ADNe & Analyse moléculaire',
      ecoAiLabel: 'Rapport bio-informatique IA',
      locationLabel: 'Localisation',
      statusColorLabel: 'Couleur / Statut',
      viewCardsLabel: 'Cartes',
      viewListLabel: 'Liste',
      liveSensorConnected: 'Synchro Google Sheets active',
      liveSensorStandby: 'Connecté · En attente de mesure nitrates',
      liveSensorError: 'Nouvelle synchro disponible via Actualiser',
      awaitingSensor: 'En attente du capteur Eco Sense',
      colTimestamp: 'Horodatage',
      colStatus: 'Niveau de risque',
      colActions: 'Actions',
      badgePending: 'En attente',
      badgeLow: 'Faible',
      badgeMedium: 'Moyen',
      badgeHigh: 'Élevé',
      badgeCritical: 'Critique',
      whoReferenceNote: 'Faible < 25 · Moyen 25–49,9 · Élevé 50–99,9 · Critique ≥ 100 mg/L',
      syncSheetsBtn: 'Synchro Eco Sense (Google Sheets)',
      syncModalTitle: 'Synchroniser ESP32 « Eco Sense » (EcoSense)',
      syncModalSubtitle:
        'Connectez votre URL Google Apps Script ou Google Sheets JSON/CSV publiée pour recevoir les mesures réelles de nitrates.',
      syncUrlLabel: 'URL Google Sheets / Apps Script',
      syncUrlPlaceholder: 'https://script.google.com/macros/s/.../exec',
      syncAction: 'Synchroniser les mesures',
      syncing: 'Synchronisation...',
      syncSuccess: 'Mesures synchronisées depuis Eco Sense',
      syncError: 'Impossible de synchroniser depuis cette URL Google Sheets / Apps Script.',
      syncHint:
        'Les valeurs restent vides (--) tant que le capteur ESP32 « Eco Sense » n’a pas envoyé de mesures.',
      viewOnMap: 'Voir sur la carte',
      analyzeWithAi: 'Analyser avec Eco AI',
      deleteSample: 'Supprimer l’échantillon',
      emptyTitle: 'Aucun échantillon correspondant',
      emptySubtitle: 'Modifiez la recherche ou les filtres, ou enregistrez une nouvelle mesure.',
      resetFilters: 'Réinitialiser',
    },
    addSampleModal: {
      title: 'Ajouter un échantillon EcoBioTrace',
      subtitle: 'Saisissez le site, les coordonnées GPS, le type d’eau, le polluant et (optionnel) les nitrates.',
      locationName: 'Milieu / Nom du site',
      locationPlaceholder: 'ex. Eau de surface — Souk Ahras',
      latitude: 'Latitude',
      longitude: 'Longitude',
      useCurrentLocation: 'Position GPS',
      locating: 'Localisation...',
      geoError: 'Impossible d’obtenir la position GPS.',
      waterType: 'Type d’eau',
      pollutantCategory: 'Catégorie de polluant',
      nitrateMgL: 'Capteur Nitrates / Nitrate mg/L',
      nitrateOptionalHint: 'Optionnel — laisser vide en attente d’Eco Sense',
      sensorDevice: 'Capteur ESP32',
      bioremediation: 'Biorémédiation (optionnel)',
      bioremediationPlaceholder: 'ex. Dénitrification par zone humide / Phragmites',
      edna: 'Marqueurs ADNe (optionnel)',
      ednaPlaceholder: 'ex. Taxons EPT · Nitrospira 16S',
      ecoAiNote: 'Note Eco AI (optionnel)',
      ecoAiNotePlaceholder: 'Diagnostic environnemental préliminaire...',
      notes: 'Observations terrain (optionnel)',
      notesPlaceholder: 'Turbidité, algues, ruissellement agricole ou odeur...',
      submit: 'Enregistrer',
      cancel: 'Annuler',
      liveSafetyLabel: 'Niveau de risque',
      validationLocation: 'Veuillez saisir un nom de site.',
      validationCoordinates: 'Saisissez des coordonnées valides (Latitude -90 à 90, Longitude -180 à 180).',
      validationNitrate: 'Saisissez une concentration en nitrates valide (≥ 0 mg/L).',
    },
    monitoringMap: {
      title: 'Carte',
      subtitle: 'Touchez un repère pour ouvrir la fiche récapitulative de la station.',
      legendPending: 'En attente d’Eco Sense (--)',
      legendLow: 'Faible (< 25 mg/L)',
      legendMedium: 'Moyen (25–49,9 mg/L)',
      legendHigh: 'Élevé (50–99,9 mg/L)',
      legendCritical: 'Critique (≥ 100 mg/L)',
      fitAllPins: 'Tout centrer',
      stationsTitle: 'Stations de prélèvement',
      noMatchingStations: 'Aucune station ne correspond au filtre actif.',
      loadingMap: 'Chargement de Google Maps...',
      mapAuthError: 'Impossible de charger Google Maps. Vérifiez votre clé API ou la connexion.',
      missingKeyNotice: 'La clé API Google Maps n’est pas encore configurée.',
      coordinatesLabel: 'Coordonnées',
      recordedLabel: 'Date & heure',
      openInDataLog: 'EcoBioTrace',
      analyzeSite: 'Analyser avec Eco AI',
      tapPinHint: 'Touchez un repère sur la carte',
    },
  },
  ar: {
    brandName: 'EcoBioApp',
    newChat: 'محادثة جديدة',
    conversations: 'التحليلات السابقة',
    noConversations: 'ستظهر محادثات جودة المياه والبيئة هنا.',
    deleteChat: 'حذف المحادثة',
    referenceGuide: 'الحدود المرجعية',
    referenceGuideTitle: 'الحدود المرجعية لجودة المياه',
    referenceGuideSubtitle: 'المعايير القياسية للنترات (ملغ/لتر)، الملوثات الكيميائية، والمؤشرات الحيوية المائية.',
    themeLight: 'الوضع الفاتح',
    themeDark: 'الوضع الداكن',
    welcomeTitle: 'الذكاء البيئي ومراقبة جودة المياه',
    welcomeSubtitle:
      'اسأل عن تركيز النترات (mg/L)، الملوثات المائية، والمؤشرات الحيوية بالعربية أو الفرنسية أو الإنجليزية.',
    quickPromptsLabel: 'أسئلة سريعة مقترحة',
    composerPlaceholder: 'اسأل Eco AI عن النترات (mg/L) أو الملوثات أو المؤشرات الحيوية...',
    send: 'إرسال',
    stop: 'إيقاف التوليد',
    labSampleBtn: 'عينة مخبرية',
    attachImageBtn: 'إرفاق صورة أو شريط فحص',
    removeAttachment: 'إزالة الصورة',
    copy: 'نسخ',
    copied: 'تم النسخ',
    regenerate: 'إعادة التوليد',
    thinking: 'جارٍ تحليل معايير جودة المياه...',
    disclaimer:
      'يقدّم Eco AI إرشادات للرصد البيئي. يُنصح بالتحقق من المطابقة النظامية عبر مختبر معتمد.',
    close: 'إغلاق',
    clearHistory: 'مسح الكل',
    openSidebar: 'فتح القائمة',
    closeSidebar: 'إغلاق القائمة',
    today: 'اليوم',
    earlier: 'سابقاً',
    sampleModalTitle: 'تحليل عينة مياه',
    sampleModalSubtitle: 'أدخل القياسات المتوفرة من المختبر أو الحقل، واترك القيم غير المقاسة فارغة.',
    sampleWaterType: 'مصدر المياه',
    waterTypes: {
      drinking: 'مياه الشرب',
      surface: 'مياه سطحية / نهر',
      groundwater: 'مياه جوفية / بئر',
      wastewater: 'مياه صرف معالجة',
    },
    fields: {
      nitrate: 'النترات NO₃⁻ (ملغ/لتر)',
      nitrite: 'النتريت NO₂⁻ (ملغ/لتر)',
      ammonium: 'الأمونيوم NH₄⁺ (ملغ/لتر)',
      phosphate: 'الفوسفات PO₄³⁻ (ملغ/لتر)',
      dissolvedOxygen: 'الأكسجين المذاب O₂ (ملغ/لتر)',
      ph: 'الأس الهيدروجيني (pH)',
      turbidity: 'العكارة (NTU)',
      eptIndex: 'المؤشر الحيوي (EPT / IBGN)',
      notes: 'ملاحظات ميدانية (طحالب، رائحة، جريان زراعي)',
    },
    sampleSubmit: 'تحليل العينة عبر Eco AI',
    sampleFillExample: 'تعبئة مثال تجريبي',
    sampleEmptyHint: 'يرجى إدخال قيمة واحدة على الأقل أو ملاحظة ميدانية لبدء التحليل.',
    imageOnlyPromptFallback: 'يرجى تحليل هذه الصورة الخاصة بجودة المياه أو شريط الفحص.',
    quickPrompts: [
      {
        id: 'ar-nitrate',
        category: 'nitrates',
        label: 'تقييم نترات 62 ملغ/لتر',
        prompt:
          'عينة من بئر ريفي تحتوي على 62 ملغ/لتر من النترات (NO₃⁻) و 0.4 ملغ/لتر من النتريت (NO₂⁻). قيّم المخاطر الصحية وفق حدود منظمة الصحة العالمية واقترح حلول المعالجة.',
      },
      {
        id: 'ar-bio',
        category: 'bioindicators',
        label: 'المؤشرات الحيوية EPT والدياتومات',
        prompt:
          'كيف تُستخدم اللافقاريات القاعية (مؤشر EPT و IBGN) والدياتومات كمؤشرات حيوية للكشف عن التلوث العضوي والنيتروجيني في الأنهار؟',
      },
      {
        id: 'ar-eutro',
        category: 'pollutants',
        label: 'النترات والفوسفات والإثراء الغذائي',
        prompt:
          'ما هي عتبات النترات (mg/L) والفوسفات والأكسجين المذاب التي تؤدي إلى الإثراء الغذائي وازدهار البكتيريا الزرقاء في المياه العذبة؟',
      },
      {
        id: 'ar-conv',
        category: 'standards',
        label: 'التحويل بين NO₃-N و NO₃⁻',
        prompt:
          'كيف أحوّل 10 ملغ/لتر من نيتروجين النترات (NO₃-N) إلى ملغ/لتر كأيون نترات (NO₃⁻)، وما الفرق بين معيار WHO ومعيار EPA؟',
      },
      {
        id: 'ar-metals',
        category: 'pollutants',
        label: 'المعادن الثقيلة وملوثات PFAS',
        prompt:
          'لخّص الحدود المسموح بها في مياه الشرب وطرق الرصد المخبري للرصاص والزرنيخ والكادميوم والمبيدات ومركبات PFAS.',
      },
    ],
    thresholdHeaders: {
      parameter: 'المعيار',
      whoLimit: 'حد مياه الشرب',
      ecologicalGood: 'حالة بيئية جيدة',
      notes: 'ملاحظات الرصد',
    },
    thresholds: [
      {
        parameter: 'النترات (NO₃⁻)',
        symbol: 'mg/L',
        whoLimit: '≤ 50 ملغ/لتر (WHO / EU)',
        ecologicalGood: '< 10 ملغ/لتر',
        concernNote: '50 ملغ/لتر NO₃⁻ تعادل 11.3 ملغ/لتر NO₃-N.',
      },
      {
        parameter: 'النتريت (NO₂⁻)',
        symbol: 'mg/L',
        whoLimit: '≤ 3.0 ملغ/لتر (حاد) / 0.2 (مزمن)',
        ecologicalGood: '< 0.05 ملغ/لتر',
        concernNote: 'شديد السمّية للأحياء المائية والرضّع (ميتهيموغلوبين الدم).',
      },
      {
        parameter: 'الأمونيوم (NH₄⁺)',
        symbol: 'mg/L',
        whoLimit: '≤ 0.50 ملغ/لتر (مؤشر أوروبي)',
        ecologicalGood: '< 0.10 ملغ/لتر',
        concernNote: 'تزداد نسبة الأمونيا الحرة السامة NH₃ بارتفاع pH ودرجة الحرارة.',
      },
      {
        parameter: 'الفوسفات (PO₄³⁻)',
        symbol: 'mg/L',
        whoLimit: 'لا يوجد حد صحي مباشر',
        ecologicalGood: '< 0.10 ملغ/لتر',
        concernNote: 'المحرك الرئيسي لظاهرة الإثراء الغذائي وازدهار الطحالب.',
      },
      {
        parameter: 'الأكسجين المذاب (O₂)',
        symbol: 'mg/L',
        whoLimit: 'قريب من التشبع',
        ecologicalGood: '≥ 7.0 ملغ/لتر',
        concernNote: 'أقل من 4 ملغ/لتر يسبب إجهاداً للأسماك، وأقل من 2 ملغ/لتر نقص أكسجة حاد.',
      },
      {
        parameter: 'المؤشر الحيوي (EPT / IBGN)',
        symbol: 'رتب',
        whoLimit: 'معيار إيكولوجي',
        ecologicalGood: 'EPT ≥ 10 / IBGN ≥ 14',
        concernNote: 'تختفي الأنواع الحساسة للتلوث مبكراً عند ارتفاع النيتروجين والمبيدات.',
      },
    ],
    nav: {
      ecoAiChat: 'Eco AI',
      ecoBioTraceData: 'EcoBioTrace',
      monitoringMap: 'الخريطة',
      bottomEcoAi: 'Eco AI',
      bottomEcoBioTrace: 'EcoBioTrace',
      bottomMap: 'الخريطة',
      sensorsDatabase: 'قاعدة بيانات المستشعرات',
      about: 'حول التطبيق',
    },
    splash: {
      tagline: 'الرصد البيئي · EcoBioTrace · Eco AI',
      motto: 'يداً بيد.. نحمي كوكبنا',
      arabicMotto: 'يداً بيد.. نحمي كوكبنا',
      description:
        'توثيق قراءات جودة المياه الميدانية، خريطة محطات الرصد التفاعلية، وتشخيصات Eco AI الذكية باللغات العربية والفرنسية والإنجليزية.',
      water: 'الماء',
      earth: 'الأرض',
      loading: 'جاهز للرصد البيئي',
      enter: 'الدخول إلى التطبيق',
      openCover: 'عرض شاشة البداية',
    },
    aboutModal: {
      title: 'حول EcoBioApp',
      subtitle: 'منصة مراقبة جودة المياه والمؤشرات الحيوية',
      description:
        'يجمع EcoBioApp بين سجل مستشعرات EcoBioTrace الميداني والخريطة التفاعلية ومساعد Eco AI الذكي بالعربية والفرنسية والإنجليزية.',
      sensorsTitle: 'قاعدة بيانات المستشعرات (EcoBioTrace)',
      sensorsBody:
        'توثّق عينات المياه السطحية والجوفية مع تصنيف الملوثات (المعادن الثقيلة، الهيدروكربونات، النفايات البلاستيكية PET، المبيدات الفوسفاتية، النترات) وقراءة حساس النترات (mg/L).',
      thresholdsTitle: 'التقييم التلقائي (WHO / EPA)',
      thresholdsBody:
        'يصنّف القراءات تلقائياً إلى منخفض (< 25 mg/L)، متوسط (25–49.9 mg/L)، عالي (50–99.9 mg/L)، وشديد الخطورة (≥ 100 mg/L).',
      aiTitle: 'تشخيصات Eco AI',
      aiBody:
        'يحلل القراءات الكيميائية وصور أشرطة الفحص والمؤشرات الحيوية (EPT / IBGN) مباشرة من أي محطة مسجلة.',
    },
    pollutantCategories: {
      heavy_metals: 'المعادن الثقيلة: الرصاص / الكادميوم / الزئبق',
      hydrocarbons: 'الهيدروكربونات والمشتقات النفطية',
      plastic_pet: 'النفايات البلاستيكية (PET)',
      pesticides: 'المبيدات الفوسفاتية العضوية',
      nitrates: 'النترات',
    },
    sampleWaterSources: {
      surface: 'مياه سطحية',
      groundwater: 'مياه جوفية',
    },
    ecoData: {
      title: 'EcoBioTrace',
      subtitle: 'قراءات ميدانية لمحطات المياه السطحية والجوفية.',
      addNewSample: 'إضافة عينة جديدة',
      quickAddLabel: 'إضافة سريعة',
      refreshSyncLabel: 'تحديث ومزامنة السجل',
      syncedNotice: 'تمت مزامنة السجل',
      searchPlaceholder: 'ابحث باسم الموقع، الإحداثيات، الملاحظات أو الملوث...',
      filterAll: 'كل المصادر',
      filterRiskAll: 'كل المستويات',
      filterPending: 'في الانتظار',
      filterLow: 'منخفض (< 25)',
      filterMedium: 'متوسط (25–49)',
      filterHigh: 'عالي (50–99)',
      filterCritical: 'شديد الخطورة (≥ 100)',
      filterAllPollutants: 'كل الملوثات',
      totalSamples: 'إجمالي القراءات',
      lowRiskCount: 'خطر منخفض',
      mediumRiskCount: 'خطر متوسط',
      highRiskCount: 'خطر عالي',
      criticalRiskCount: 'شديد الخطورة',
      colLocation: 'البيئة / اسم الموقع',
      colWaterType: 'نوع المياه',
      colPollutant: 'فئة الملوث',
      colNitrate: 'النترات (mg/L)',
      nitrateSensorLabel: 'حساس النترات / Nitrate mg/L',
      sensorDeviceLabel: 'جهاز الاستشعار ESP32',
      toxicPollutantLabel: 'الملوث السام',
      commonSourceLabel: 'المصدر الشائع',
      bioIndicatorLabel: 'المؤشر الحيوي',
      bioremediatorAgentLabel: 'المعالج الحيوي',
      bioremediationLabel: 'آلية الحل الحيوي',
      ednaLabel: 'فحص الـ eDNA والتحليل الجزيئي',
      ecoAiLabel: 'التقرير الجزيئي للذكاء الاصطناعي',
      locationLabel: 'الموقع (Location)',
      statusColorLabel: 'حالة ولون الخطر',
      viewCardsLabel: 'بطاقات',
      viewListLabel: 'قائمة',
      liveSensorConnected: 'مزامنة Google Sheets متصلة',
      liveSensorStandby: 'الجهاز متصل · في انتظار قراءة النترات',
      liveSensorError: 'يمكنك إعادة المحاولة عبر زر التحديث',
      awaitingSensor: 'في انتظار بيانات حساس Eco Sense',
      colTimestamp: 'التاريخ والوقت',
      colStatus: 'مستوى الخطر',
      colActions: 'إجراءات',
      badgePending: 'في الانتظار',
      badgeLow: 'منخفض',
      badgeMedium: 'متوسط',
      badgeHigh: 'عالي',
      badgeCritical: 'شديد الخطورة',
      whoReferenceNote: 'منخفض < 25 · متوسط 25–49.9 · عالي 50–99.9 · شديد الخطورة ≥ 100 mg/L',
      syncSheetsBtn: 'مزامنة Eco Sense (Google Sheets)',
      syncModalTitle: 'مزامنة حساس ESP32 «Eco Sense» (EcoSense)',
      syncModalSubtitle:
        'اربط رابط Google Apps Script أو جدول Google Sheets المنشور (JSON / CSV) لاستقبال قراءات النترات الحقيقية مباشرة.',
      syncUrlLabel: 'رابط Google Sheets / Apps Script',
      syncUrlPlaceholder: 'https://script.google.com/macros/s/.../exec',
      syncAction: 'مزامنة القراءات الحية',
      syncing: 'جارٍ المزامنة...',
      syncSuccess: 'تمت مزامنة القراءات الحية من Eco Sense',
      syncError: 'تعذرت المزامنة من رابط Google Sheets / Apps Script المدخل.',
      syncHint:
        'تبقى قراءات النترات فارغة (--) حتى يرسل جهاز ESP32 «Eco Sense» قياسات حقيقية إلى جدولك.',
      viewOnMap: 'عرض على الخريطة',
      analyzeWithAi: 'تحليل عبر Eco AI',
      deleteSample: 'حذف العينة',
      emptyTitle: 'لا توجد عينات مطابقة',
      emptySubtitle: 'جرّب تعديل البحث أو الفلاتر، أو سجّل قياساً ميدانياً جديداً.',
      resetFilters: 'إعادة ضبط الفلاتر',
    },
    addSampleModal: {
      title: 'إضافة عينة EcoBioTrace جديدة',
      subtitle: 'سجّل اسم الموقع والإحداثيات ونوع المياه وفئة الملوث وتركيز النترات (اختياري).',
      locationName: 'البيئة / اسم الموقع',
      locationPlaceholder: 'مثال: المياه السطحية - سوق أهراس',
      latitude: 'خط العرض (Latitude)',
      longitude: 'خط الطول (Longitude)',
      useCurrentLocation: 'تحديد GPS',
      locating: 'جارٍ التحديد...',
      geoError: 'تعذّر الحصول على إحداثيات GPS.',
      waterType: 'نوع المياه',
      pollutantCategory: 'فئة الملوث',
      nitrateMgL: 'حساس النترات / Nitrate mg/L',
      nitrateOptionalHint: 'اختياري — اتركه فارغاً في انتظار قراءة Eco Sense',
      sensorDevice: 'جهاز الاستشعار',
      bioremediation: 'المعالجة الحيوية (اختياري)',
      bioremediationPlaceholder: 'مثال: إزالة النترات عبر النباتات المائية',
      edna: 'مؤشرات eDNA (اختياري)',
      ednaPlaceholder: 'مثال: رتب EPT · بكتيريا Nitrospira',
      ecoAiNote: 'ملاحظة Eco AI (اختياري)',
      ecoAiNotePlaceholder: 'تشخيص بيئي أولي للمحطة...',
      notes: 'ملاحظات ميدانية (اختياري)',
      notesPlaceholder: 'العكارة، الطحالب، الجريان الزراعي أو الرائحة...',
      submit: 'حفظ العينة',
      cancel: 'إلغاء',
      liveSafetyLabel: 'مستوى الخطر الفوري',
      validationLocation: 'يرجى إدخال اسم الموقع.',
      validationCoordinates: 'يرجى إدخال إحداثيات صحيحة (خط العرض بين -90 و 90، خط الطول بين -180 و 180).',
      validationNitrate: 'يرجى إدخال تركيز نترات صحيح (≥ 0 ملغ/لتر).',
    },
    monitoringMap: {
      title: 'الخريطة',
      subtitle: 'اضغط على أي دبوس لعرض بطاقة ملخص المحطة.',
      legendPending: 'في انتظار Eco Sense (--)',
      legendLow: 'منخفض (< 25 mg/L)',
      legendMedium: 'متوسط (25–49.9 mg/L)',
      legendHigh: 'عالي (50–99.9 mg/L)',
      legendCritical: 'شديد الخطورة (≥ 100 mg/L)',
      fitAllPins: 'عرض كل المواقع',
      stationsTitle: 'محطات القياس',
      noMatchingStations: 'لا توجد محطات مطابقة للتصفية الحالية.',
      loadingMap: 'جارٍ تحميل خرائط Google...',
      mapAuthError: 'تعذّر تحميل خرائط Google. يرجى التحقق من مفتاح API أو الاتصال.',
      missingKeyNotice: 'مفتاح Google Maps API غير مهيأ بعد.',
      coordinatesLabel: 'الإحداثيات',
      recordedLabel: 'التاريخ والوقت',
      openInDataLog: 'EcoBioTrace',
      analyzeSite: 'تحليل عبر Eco AI',
      tapPinHint: 'اضغط على أي دبوس على الخريطة',
    },
  },
};
