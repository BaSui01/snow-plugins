export type ReactLike = {
  createElement: (
    type: unknown,
    props?: Record<string, unknown> | null,
    ...children: unknown[]
  ) => unknown;
  Fragment: unknown;
  useState: <T>(initial: T | (() => T)) => [T, (next: T | ((prev: T) => T)) => void];
  useEffect: (effect: () => void | (() => void), deps?: readonly unknown[]) => void;
  useCallback: <T extends (...args: never[]) => unknown>(fn: T, deps: readonly unknown[]) => T;
  useMemo: <T>(factory: () => T, deps: readonly unknown[]) => T;
  useRef: <T>(initial: T) => { current: T };
};

export type PluginStorageApi = {
  get: (key: string) => Promise<string | null>;
  set: (key: string, value: string) => Promise<void>;
  remove: (key: string) => Promise<void>;
  all: () => Promise<Record<string, string>>;
  getJson: <T>(key: string, fallback: T) => Promise<T>;
  setJson: (key: string, value: unknown) => Promise<void>;
  reload?: () => Promise<void>;
};

export type PluginNetResponse = {
  ok: boolean;
  status: number;
  statusText: string;
  headers: Record<string, string>;
  body: string;
  bodyBase64?: string;
  url: string;
  error: string | null;
};

export type PluginNetApi = {
  fetch: (
    url: string,
    options?: {
      method?: string;
      headers?: Record<string, string>;
      body?: string;
      timeoutMs?: number;
      responseType?: "text" | "arraybuffer";
    },
  ) => Promise<PluginNetResponse>;
};

export type PluginMetadataApi = {
  get: (
    domain: string | string[],
    options?: { params?: Record<string, unknown> },
  ) => Promise<{
    domains?: Record<string, unknown>;
    denied?: Record<string, unknown>;
    unknown?: string[];
  }>;
};

export type PluginWriteApi = {
  run: (
    actionId: string,
    params?: Record<string, unknown>,
  ) => Promise<{
    ok: boolean;
    data?: Record<string, unknown>;
    error?: string;
  }>;
};

export type PluginAiApi = {
  capabilities?: {
    textCompletion?: 1;
  };
  completeText?: (options: {
    prompt: string;
    systemPrompt?: string;
    apiProfile?: string;
    model?: string;
    thinkingStrength?: string;
    signal?: AbortSignal;
  }) => Promise<{ content: string; model: string; status: string }>;
};

export type PluginRuntimeApi = {
  id: string;
  version: string;
  name: string;
  installPath: string;
  locale: string;
  t: (
    key: string,
    options?: { defaultValue?: string; values?: Record<string, string | number> },
  ) => string;
  metadata?: PluginMetadataApi;
  write?: PluginWriteApi;
  ai?: PluginAiApi;
  storage: PluginStorageApi;
  net: PluginNetApi;
  ui: {
    React: ReactLike;
    icon: (name: string) => unknown;
    rendererHookVersion?: number;
  };
  log: (...args: unknown[]) => void;
};

export type RendererHookContext = {
  hookId: string;
  signal: AbortSignal;
  onStorageChange: (listener: () => void) => () => void;
};

export type DisplayMode = "bilingual" | "replace";
export type SurfaceDisplayMode = "inherit" | DisplayMode;
export type EngineMode = "free" | "ai";
export type FreeTransportName = "google-gtx" | "edge" | "google-html";
export type PreferredFreeTransport = "google-gtx" | "edge";

export type TargetLangInfo = {
  lang: string;
  google: string;
  edge: string;
  label: string;
};

export type TranslatorSettings = {
  enabled: boolean;
  targetLang: string;
  displayMode: DisplayMode;
  engine: EngineMode;
  preferredFree: PreferredFreeTransport;
  thinkingEnabled: boolean;
  thinkingAuto: boolean;
  thinkingPreview: boolean;
  thinkingDisplayMode: SurfaceDisplayMode;
  gitEnabled: boolean;
  gitAuto: boolean;
  gitPreservePrefix: boolean;
  gitDisplayMode: SurfaceDisplayMode;
  assistantEnabled: boolean;
  assistantAuto: boolean;
  assistantDisplayMode: SurfaceDisplayMode;
  sidebarEnabled: boolean;
  sidebarAuto: boolean;
  sidebarDisplayMode: SurfaceDisplayMode;
  selectionEnabled: boolean;
  widgetsEnabled: boolean;
  widgetsAuto: boolean;
  widgetsDisplayMode: SurfaceDisplayMode;
  markdownPreviewEnabled: boolean;
  markdownPreviewDisplayMode: SurfaceDisplayMode;
  draftTranslateEnabled: boolean;
  draftTargetLang: string;
  customGoogleHtmlUrl: string;
  customGoogleHtmlKey: string;
  aiProfile: string;
  aiModel: string;
  aiCustomPrompt: string;
};

export type TranslateResult = {
  ok: boolean;
  text: string;
  engine: EngineMode;
  transport: string;
  targetLang: string;
  cached: boolean;
  skipped: boolean;
  tokensIntact: boolean;
  error?: string;
};

export type BatchTranslateItem = {
  text: string;
  cached: boolean;
  skipped: boolean;
  tokensIntact: boolean;
};

export type BatchTranslateResult = {
  ok: boolean;
  results: BatchTranslateItem[];
  engine: EngineMode;
  transport: string;
  targetLang: string;
  error?: string;
};

export type EngineStats = {
  cacheEntries: number;
  stickyTransport: string;
};

export type TranslatorBridge = {
  translate: (text: string, settings: TranslatorSettings) => Promise<TranslateResult>;
  clearCache: () => Promise<void>;
  getStats: () => EngineStats;
  refreshSidebarNow: () => void;
  subscribeStats: (listener: () => void) => () => void;
};

export type ChatInputActionContext = {
  api: PluginRuntimeApi;
  signal: AbortSignal;
  onStatus: (message: string) => void;
  confirm: (message: string) => Promise<boolean>;
};

export type ChatInputActionResult = {
  message?: string;
  preview?: string;
  apply?: () => Promise<ChatInputActionResult>;
  undo?: () => Promise<void>;
  details?: {
    originalText: string;
    warnings?: string[];
  };
};
