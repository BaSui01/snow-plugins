import type {
  DisplayMode,
  PluginRuntimeApi,
  SurfaceDisplayMode,
  TargetLangInfo,
  TranslatorSettings,
} from "./types";

export const SETTINGS_STORAGE_KEY = "settings_v1";
export const CACHE_STORAGE_KEY = "cache_v1";

export const SUPPORTED_LANGUAGES: readonly TargetLangInfo[] = [
  { lang: "zh-CN", google: "zh-CN", edge: "zh-Hans", label: "简体中文 (zh-CN)" },
  { lang: "zh-TW", google: "zh-TW", edge: "zh-Hant", label: "繁體中文 (zh-TW)" },
  { lang: "en", google: "en", edge: "en", label: "English (en)" },
  { lang: "ja", google: "ja", edge: "ja", label: "日本語 (ja)" },
  { lang: "ko", google: "ko", edge: "ko", label: "한국어 (ko)" },
  { lang: "fr", google: "fr", edge: "fr", label: "Français (fr)" },
  { lang: "de", google: "de", edge: "de", label: "Deutsch (de)" },
  { lang: "es", google: "es", edge: "es", label: "Español (es)" },
  { lang: "ru", google: "ru", edge: "ru", label: "Русский (ru)" },
  { lang: "pt-BR", google: "pt", edge: "pt", label: "Português (pt-BR)" },
  { lang: "vi", google: "vi", edge: "vi", label: "Tiếng Việt (vi)" },
  { lang: "tr", google: "tr", edge: "tr", label: "Türkçe (tr)" },
  { lang: "th", google: "th", edge: "th", label: "ไทย (th)" },
];

const LANG_BY_CODE = new Map<string, TargetLangInfo>(
  SUPPORTED_LANGUAGES.map((item) => [item.lang, item]),
);

export function mapTargetLang(raw?: string): TargetLangInfo {
  const input = typeof raw === "string" ? raw.trim() : "";
  if (!input) return LANG_BY_CODE.get("zh-CN")!;
  const direct = LANG_BY_CODE.get(input);
  if (direct) return direct;
  const lower = input.replaceAll("_", "-").toLowerCase();
  if (lower.startsWith("zh-tw") || lower.startsWith("zh-hk") || lower.startsWith("zh-hant")) {
    return LANG_BY_CODE.get("zh-TW")!;
  }
  if (lower.startsWith("zh")) return LANG_BY_CODE.get("zh-CN")!;
  if (lower.startsWith("pt")) return LANG_BY_CODE.get("pt-BR")!;
  const primary = lower.split("-")[0] ?? "";
  return LANG_BY_CODE.get(primary) ?? LANG_BY_CODE.get("zh-CN")!;
}

export function defaultSettings(appLocale = "zh-CN"): TranslatorSettings {
  const target = mapTargetLang(appLocale).lang;
  return {
    enabled: true,
    targetLang: target,
    displayMode: "bilingual",
    engine: "free",
    preferredFree: "google-gtx",
    thinkingEnabled: true,
    thinkingAuto: true,
    thinkingPreview: true,
    thinkingDisplayMode: "inherit",
    gitEnabled: true,
    gitAuto: true,
    gitPreservePrefix: true,
    gitDisplayMode: "replace",
    assistantEnabled: true,
    assistantAuto: false,
    assistantDisplayMode: "inherit",
    sidebarEnabled: true,
    sidebarAuto: false,
    sidebarDisplayMode: "replace",
    selectionEnabled: true,
    widgetsEnabled: true,
    widgetsAuto: true,
    widgetsDisplayMode: "inherit",
    markdownPreviewEnabled: true,
    markdownPreviewDisplayMode: "bilingual",
    draftTranslateEnabled: true,
    draftTargetLang: target === "en" ? "zh-CN" : "en",
    customGoogleHtmlUrl: "",
    customGoogleHtmlKey: "",
    aiProfile: "",
    aiModel: "",
    aiCustomPrompt: "",
  };
}

export function normalizeSettings(
  raw: unknown,
  appLocale = "zh-CN",
): TranslatorSettings {
  const base = defaultSettings(appLocale);
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return base;
  }
  const src = raw as Record<string, unknown>;
  const bool = (key: keyof TranslatorSettings, fallback: boolean): boolean =>
    typeof src[key] === "boolean" ? (src[key] as boolean) : fallback;
  const str = (key: keyof TranslatorSettings): string =>
    typeof src[key] === "string" ? (src[key] as string).trim() : "";
  const surfaceMode = (
    val: unknown,
    fallback: SurfaceDisplayMode,
  ): SurfaceDisplayMode =>
    val === "inherit" || val === "replace" || val === "bilingual" ? val : fallback;

  return {
    enabled: bool("enabled", base.enabled),
    targetLang: mapTargetLang(typeof src.targetLang === "string" ? src.targetLang : base.targetLang).lang,
    displayMode: src.displayMode === "replace" ? "replace" : "bilingual",
    engine: src.engine === "ai" ? "ai" : "free",
    preferredFree: src.preferredFree === "edge" ? "edge" : "google-gtx",
    thinkingEnabled: bool("thinkingEnabled", base.thinkingEnabled),
    thinkingAuto: bool("thinkingAuto", base.thinkingAuto),
    thinkingPreview: bool("thinkingPreview", base.thinkingPreview),
    thinkingDisplayMode: surfaceMode(src.thinkingDisplayMode, base.thinkingDisplayMode),
    gitEnabled: bool("gitEnabled", base.gitEnabled),
    gitAuto: bool("gitAuto", base.gitAuto),
    gitPreservePrefix: bool("gitPreservePrefix", base.gitPreservePrefix),
    gitDisplayMode: surfaceMode(src.gitDisplayMode, base.gitDisplayMode),
    assistantEnabled: bool("assistantEnabled", base.assistantEnabled),
    assistantAuto: bool("assistantAuto", base.assistantAuto),
    assistantDisplayMode: surfaceMode(src.assistantDisplayMode, base.assistantDisplayMode),
    sidebarEnabled: bool("sidebarEnabled", base.sidebarEnabled),
    sidebarAuto: bool("sidebarAuto", base.sidebarAuto),
    sidebarDisplayMode: surfaceMode(src.sidebarDisplayMode, base.sidebarDisplayMode),
    selectionEnabled: bool("selectionEnabled", base.selectionEnabled),
    widgetsEnabled: bool("widgetsEnabled", base.widgetsEnabled),
    widgetsAuto: bool("widgetsAuto", base.widgetsAuto),
    widgetsDisplayMode: surfaceMode(src.widgetsDisplayMode, base.widgetsDisplayMode),
    markdownPreviewEnabled: bool("markdownPreviewEnabled", base.markdownPreviewEnabled),
    markdownPreviewDisplayMode: surfaceMode(
      src.markdownPreviewDisplayMode,
      base.markdownPreviewDisplayMode,
    ),
    draftTranslateEnabled: bool("draftTranslateEnabled", base.draftTranslateEnabled),
    draftTargetLang: mapTargetLang(
      typeof src.draftTargetLang === "string" ? src.draftTargetLang : base.draftTargetLang,
    ).lang,
    customGoogleHtmlUrl: str("customGoogleHtmlUrl"),
    customGoogleHtmlKey: str("customGoogleHtmlKey"),
    aiProfile: str("aiProfile"),
    aiModel: str("aiModel"),
    aiCustomPrompt: str("aiCustomPrompt"),
  };
}

export async function loadSettings(api: PluginRuntimeApi): Promise<TranslatorSettings> {
  const saved = await api.storage.getJson<unknown>(SETTINGS_STORAGE_KEY, null);
  return normalizeSettings(saved, api.locale);
}

export async function saveSettings(
  api: PluginRuntimeApi,
  settings: TranslatorSettings,
): Promise<TranslatorSettings> {
  const normalized = normalizeSettings(settings, api.locale);
  await api.storage.setJson(SETTINGS_STORAGE_KEY, normalized);
  return normalized;
}

export function resolveSurfaceDisplayMode(
  settings: TranslatorSettings,
  surfaceMode: SurfaceDisplayMode,
): DisplayMode {
  return surfaceMode === "inherit" ? settings.displayMode : surfaceMode;
}
