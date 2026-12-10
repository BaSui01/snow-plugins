// Generated from src/ by scripts/build.mjs — edit the TypeScript sources, not this file.

// src/jsx.ts
var react = null;
var bindReact = (value) => {
  react = value;
  return value;
};
var getReact = () => {
  if (!react) {
    throw new Error("Plugin React runtime is unavailable");
  }
  return react;
};
var h = (type, props, ...children) => getReact().createElement(type, props, ...children);

// src/settings.ts
var SETTINGS_STORAGE_KEY = "settings_v1";
var CACHE_STORAGE_KEY = "cache_v1";
var SUPPORTED_LANGUAGES = [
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
  { lang: "th", google: "th", edge: "th", label: "ไทย (th)" }
];
var LANG_BY_CODE = new Map(
  SUPPORTED_LANGUAGES.map((item) => [item.lang, item])
);
function mapTargetLang(raw) {
  const input = typeof raw === "string" ? raw.trim() : "";
  if (!input) return LANG_BY_CODE.get("zh-CN");
  const direct = LANG_BY_CODE.get(input);
  if (direct) return direct;
  const lower = input.replaceAll("_", "-").toLowerCase();
  if (lower.startsWith("zh-tw") || lower.startsWith("zh-hk") || lower.startsWith("zh-hant")) {
    return LANG_BY_CODE.get("zh-TW");
  }
  if (lower.startsWith("zh")) return LANG_BY_CODE.get("zh-CN");
  if (lower.startsWith("pt")) return LANG_BY_CODE.get("pt-BR");
  const primary = lower.split("-")[0] ?? "";
  return LANG_BY_CODE.get(primary) ?? LANG_BY_CODE.get("zh-CN");
}
function defaultSettings(appLocale = "zh-CN") {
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
    aiCustomPrompt: ""
  };
}
function normalizeSettings(raw, appLocale = "zh-CN") {
  const base = defaultSettings(appLocale);
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return base;
  }
  const src = raw;
  const bool = (key, fallback) => typeof src[key] === "boolean" ? src[key] : fallback;
  const str = (key) => typeof src[key] === "string" ? src[key].trim() : "";
  const surfaceMode = (val, fallback) => val === "inherit" || val === "replace" || val === "bilingual" ? val : fallback;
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
      base.markdownPreviewDisplayMode
    ),
    draftTranslateEnabled: bool("draftTranslateEnabled", base.draftTranslateEnabled),
    draftTargetLang: mapTargetLang(
      typeof src.draftTargetLang === "string" ? src.draftTargetLang : base.draftTargetLang
    ).lang,
    customGoogleHtmlUrl: str("customGoogleHtmlUrl"),
    customGoogleHtmlKey: str("customGoogleHtmlKey"),
    aiProfile: str("aiProfile"),
    aiModel: str("aiModel"),
    aiCustomPrompt: str("aiCustomPrompt")
  };
}
async function loadSettings(api) {
  const saved = await api.storage.getJson(SETTINGS_STORAGE_KEY, null);
  return normalizeSettings(saved, api.locale);
}
async function saveSettings(api, settings) {
  const normalized = normalizeSettings(settings, api.locale);
  await api.storage.setJson(SETTINGS_STORAGE_KEY, normalized);
  return normalized;
}

// src/masking.ts
var HR_LINE_RE = /^[ \t]*(?:(?:\*[ \t]*){3,}|(?:-[ \t]*){3,}|(?:_[ \t]*){3,})[ \t]*\r?$/;
var FENCE_OPEN_RE = /^([ \t]*)(`{3,}|~{3,})([^\n]*)$/;
var INLINE_CODE_RE = /(`+)([^\n]*?)\1/g;
var URL_RE = /https?:\/\/[^\s<>"'`\])]+/g;
var WIN_PATH_RE = /\b[A-Za-z]:\\(?:[^\s"'`<>|*?]+\\)*[^\s"'`<>|*?]+|\b[A-Za-z]:\/(?:[^\s"'`<>|*?]+\/)+[^\s"'`<>|*?]+/g;
var POSIX_OR_REL_PATH_RE = /(?<![A-Za-z0-9_.:])(?:(?:\.\.?|~)\/[^\s"'`<>),;:!?]+|\/(?:Users|home|etc|var|tmp|opt|usr|bin|lib|src|app|mnt|proc|dev|Applications|Library|System|Volumes)(?:\/[^\s"'`<>),;:!?]+)+|(?:[A-Za-z0-9_.-]+\/)+[A-Za-z0-9_.-]+\.[A-Za-z][A-Za-z0-9]{0,7})(?![A-Za-z0-9_/-])/g;
var TECHNICAL_FILE_EXTENSIONS = [
  "js|mjs|cjs|ts|tsx|jsx|json|jsonc|jsonl|md|txt|yml|yaml|toml|ini|env",
  "sh|ps1|cmd|bat|py|rb|go|mod|rs|java|kt|c|cc|cpp|h|hpp|cs|php|sql",
  "css|scss|less|html|htm|xml|svg|vue|svelte|wasm|lock|cfg|conf|log|db|sqlite",
  "csv|proto|gradle|cmake|mk|plist|lnk"
].join("|");
var SCOPED_PACKAGE = String.raw`[a-z0-9][a-z0-9._-]*/[a-z0-9](?:[a-z0-9._-]*[a-z0-9_-])?`;
var SCOPED_PACKAGE_PATH_RE = new RegExp(`^${SCOPED_PACKAGE}$`);
var TECHNICAL_TOKEN_RE = new RegExp(
  [
    String.raw`(?<![\w\p{Script=Latin}\p{M}.$@%/\\-])(?:`,
    String.raw`[A-Za-z_$][\w$]*\.[A-Za-z_$][\w$]*\((?:(?!\{\{\s*\d+\s*\}\})[^()\r\n]){0,40}\)|`,
    String.raw`[\w-]+(?:\.[\w-]+)*\.(?:${TECHNICAL_FILE_EXTENSIONS})(?::\d+(?::\d+)?|#L\d+(?:-L\d+)?)?|`,
    String.raw`--[A-Za-z0-9][\w-]*|\$[A-Z][A-Z0-9_]+|%[A-Z][A-Z0-9_]+%|@${SCOPED_PACKAGE}|`,
    String.raw`[A-Za-z][A-Za-z0-9]*_\w+|[a-z][a-z0-9]*[A-Z][A-Za-z0-9]*`,
    String.raw`)(?![\w\p{Script=Latin}\p{M}$@%/\\-]|\.+\w)`
  ].join(""),
  "gu"
);
function trimUrlTrailingPunctuation(rawUrl) {
  let url = rawUrl;
  let suffix = "";
  while (url.length > 0) {
    const last = url[url.length - 1] ?? "";
    if (/[.,;:!?]/.test(last)) {
      suffix = last + suffix;
      url = url.slice(0, -1);
      continue;
    }
    if (last === ")") {
      const opens = (url.match(/\(/g) || []).length;
      const closes = (url.match(/\)/g) || []).length;
      if (closes > opens) {
        suffix = last + suffix;
        url = url.slice(0, -1);
        continue;
      }
    }
    break;
  }
  return { url, suffix };
}
function maskTechnicalMarkdown(text) {
  const input = String(text ?? "");
  if (!input) {
    return { masked: "", tokens: [] };
  }
  const usedIndices = /* @__PURE__ */ new Set();
  for (const match of input.matchAll(/\{\{\s*(\d+)\s*\}\}/g)) {
    usedIndices.add(Number(match[1]));
  }
  let nextIdx = 0;
  const tokens = [];
  const register = (value, kind) => {
    while (usedIndices.has(nextIdx)) nextIdx += 1;
    const index = nextIdx;
    usedIndices.add(index);
    nextIdx += 1;
    const placeholder = `{{${index}}}`;
    tokens.push({ index, placeholder, value, kind });
    return placeholder;
  };
  const lines = input.split("\n");
  const outLines = [];
  let i = 0;
  while (i < lines.length) {
    const line = lines[i] ?? "";
    const openMatch = FENCE_OPEN_RE.exec(line);
    if (openMatch) {
      const fenceToken = openMatch[2] ?? "```";
      const fenceChar = fenceToken[0] ?? "`";
      const fenceLen = fenceToken.length;
      const closeRe = new RegExp(`^[ \\t]*${fenceChar}{${fenceLen},}[ \\t]*\\r?$`);
      const blockLines = [line];
      i += 1;
      while (i < lines.length) {
        const current = lines[i] ?? "";
        blockLines.push(current);
        if (closeRe.test(current)) {
          i += 1;
          break;
        }
        i += 1;
      }
      outLines.push(register(blockLines.join("\n"), "fenced-code"));
      continue;
    }
    if (HR_LINE_RE.test(line)) {
      outLines.push(register(line, "hr"));
      i += 1;
      continue;
    }
    outLines.push(line);
    i += 1;
  }
  let masked = outLines.join("\n");
  masked = masked.replace(INLINE_CODE_RE, (match) => register(match, "inline-code"));
  masked = masked.replace(URL_RE, (match) => {
    const { url, suffix } = trimUrlTrailingPunctuation(match);
    if (!url) return match;
    return `${register(url, "url")}${suffix}`;
  });
  masked = masked.replace(WIN_PATH_RE, (match) => register(match, "file-path"));
  masked = masked.replace(POSIX_OR_REL_PATH_RE, (match, offset) => {
    if (masked[offset - 1] === "@" && SCOPED_PACKAGE_PATH_RE.test(match)) return match;
    return register(match, "file-path");
  });
  masked = masked.replace(TECHNICAL_TOKEN_RE, (match) => register(match, "technical"));
  return { masked, tokens };
}
function unmaskTechnicalMarkdown(text, tokens = []) {
  const input = String(text ?? "");
  if (!tokens.length) {
    return { text: input, ok: true, missing: [], restoredCount: 0, totalCount: 0 };
  }
  const byIndex = /* @__PURE__ */ new Map();
  for (const item of tokens) {
    byIndex.set(item.index, item);
  }
  const found = /* @__PURE__ */ new Set();
  const restored = input.replace(
    /(?:\{|｛)\s*(?:\{|｛)\s*([0-9\uFF10-\uFF19]+)\s*(?:\}|｝)\s*(?:\}|｝)/g,
    (full, rawIndex) => {
      const normalizedDigits = rawIndex.replace(
        /[\uFF10-\uFF19]/g,
        (ch) => String.fromCharCode(ch.charCodeAt(0) - 65248)
      );
      const idx = Number(normalizedDigits);
      const entry = byIndex.get(idx);
      if (!entry) return full;
      found.add(idx);
      return entry.value;
    }
  );
  const missing = tokens.filter((item) => !found.has(item.index));
  return {
    text: restored,
    ok: missing.length === 0,
    missing,
    restoredCount: found.size,
    totalCount: tokens.length
  };
}
var ENGLISH_HINT_RE = /\b(?:the|and|that|with|this|from|have|will|should|would|could|into|about|check|need|using|there|their|which|when|where|because|before|after)\b/i;
var FRENCH_HINT_RE = /\b(?:les|des|une|pour|dans|avec|nous|vous|est|sont|mais|comme|aussi|être|cette|chez)\b|[àâæçéèêëîïôœùûüÿ]/i;
var GERMAN_HINT_RE = /\b(?:der|die|das|und|ist|nicht|mit|auf|für|eine|einen|einem|werden|kann|auch|oder|über)\b|[äöüß]/i;
var SPANISH_HINT_RE = /\b(?:los|las|una|para|por|con|como|pero|más|este|esta|entre|sobre|desde|está|son)\b|[áéíóúñ¿¡]/i;
var PORTUGUESE_HINT_RE = /\b(?:para|como|mais|uma|isso|este|esta|entre|sobre|desde|pelo|pela|dos|das|nos|nas|sem|mas|porque|quando|onde|pode|aqui|fazer|agora|muito|tudo|cada|outro|outra|ainda)\b|(?<!\.)\bcom\b|[ãõçáéíóúâêôà]/i;
var VIETNAMESE_CHAR_RE = /[ăâđêôơưĂÂĐÊÔƠƯàáảãạằắẳẵặầấẩẫậèéẻẽẹềếểễệìíỉĩịòóỏõọồốổỗộờớởỡợùúủũụừứửữựỳýỷỹỵ]/g;
var VIETNAMESE_UNIQUE_RE = /[ăâđơưĂÂĐƠƯằắẳẵặầấẩẫậềếểễệồốổỗộờớởỡợừứửữự]/;
var TURKISH_UNIQUE_RE = /[ğĞıİşŞ]/;
var TURKISH_HINT_RE = /(?<![\p{L}'’.])(?:ve|ile|bir|bu|için|gibi|olarak|daha|olan|veya|ancak|fakat|çünkü|eğer|değil|üzerinde|sonra|önce|hata|dosya|komut|işlem|kontrol|tamamlandı|güncelleme|ayarlar|başarılı|çalışıyor|bekleniyor|yapılandırma|sonuç)(?!\p{L})/iu;
function isTargetLanguage(unmaskedProse, targetLang) {
  const prose = unmaskedProse.replace(/[^\p{L}]+/gu, " ").trim();
  const hanCount = (prose.match(/\p{Script=Han}/gu) || []).length;
  const kanaCount = (prose.match(/[\p{Script=Hiragana}\p{Script=Katakana}]/gu) || []).length;
  const hangulCount = (prose.match(/\p{Script=Hangul}/gu) || []).length;
  const cyrillicCount = (prose.match(/\p{Script=Cyrillic}/gu) || []).length;
  const thaiCount = (prose.match(/\p{Script=Thai}/gu) || []).length;
  const latinCount = (prose.match(/\p{Script=Latin}/gu) || []).length;
  const totalLetters = hanCount + kanaCount + hangulCount + cyrillicCount + thaiCount + latinCount;
  if (totalLetters === 0) return false;
  const proseNoAcronyms = unmaskedProse.replace(/\b[A-Z]{2,6}\b/g, " ").replace(/[^\p{L}]+/gu, " ").trim();
  const nonAcronymLatin = (proseNoAcronyms.match(/\p{Script=Latin}/gu) || []).length;
  const effectiveTotalForNonLatin = hanCount + kanaCount + hangulCount + cyrillicCount + thaiCount + nonAcronymLatin;
  const target = mapTargetLang(targetLang).lang;
  if (target === "zh-CN" || target === "zh-TW") {
    if (kanaCount > 0 && kanaCount / (hanCount + kanaCount) >= 0.1) return false;
    if (hangulCount > 0 && hangulCount / (hanCount + hangulCount) >= 0.1) return false;
    return hanCount >= 2 && effectiveTotalForNonLatin > 0 && hanCount / effectiveTotalForNonLatin >= 0.4;
  }
  if (target === "ja") {
    return kanaCount >= 2 && effectiveTotalForNonLatin > 0 && (kanaCount + hanCount) / effectiveTotalForNonLatin >= 0.5;
  }
  if (target === "ko") {
    return hangulCount >= 2 && effectiveTotalForNonLatin > 0 && hangulCount / effectiveTotalForNonLatin >= 0.45;
  }
  if (target === "ru") {
    return cyrillicCount >= 3 && effectiveTotalForNonLatin > 0 && cyrillicCount / effectiveTotalForNonLatin >= 0.6;
  }
  if (target === "th") {
    return thaiCount >= 3 && effectiveTotalForNonLatin > 0 && thaiCount / effectiveTotalForNonLatin >= 0.5;
  }
  if (target === "vi") {
    const viChars = (prose.match(VIETNAMESE_CHAR_RE) || []).length;
    return latinCount >= 4 && latinCount / totalLetters >= 0.7 && VIETNAMESE_UNIQUE_RE.test(prose) && viChars >= 2;
  }
  if (target === "en") {
    if (latinCount < 4 || latinCount / totalLetters < 0.85) return false;
    const asciiLatin = (prose.match(/[A-Za-z]/g) || []).length;
    if (asciiLatin / latinCount < 0.97) return false;
    if (VIETNAMESE_UNIQUE_RE.test(prose)) return false;
    if (TURKISH_UNIQUE_RE.test(unmaskedProse)) return false;
    if (ENGLISH_HINT_RE.test(unmaskedProse)) return true;
    return !FRENCH_HINT_RE.test(unmaskedProse) && !GERMAN_HINT_RE.test(unmaskedProse) && !SPANISH_HINT_RE.test(unmaskedProse) && !PORTUGUESE_HINT_RE.test(unmaskedProse) && !TURKISH_HINT_RE.test(unmaskedProse);
  }
  if (target === "fr") {
    return latinCount >= 8 && latinCount / totalLetters >= 0.85 && FRENCH_HINT_RE.test(unmaskedProse) && !ENGLISH_HINT_RE.test(unmaskedProse);
  }
  if (target === "de") {
    return latinCount >= 8 && latinCount / totalLetters >= 0.85 && GERMAN_HINT_RE.test(unmaskedProse) && !ENGLISH_HINT_RE.test(unmaskedProse);
  }
  if (target === "es") {
    return latinCount >= 8 && latinCount / totalLetters >= 0.85 && SPANISH_HINT_RE.test(unmaskedProse) && !ENGLISH_HINT_RE.test(unmaskedProse);
  }
  if (target === "pt-BR") {
    return latinCount >= 8 && latinCount / totalLetters >= 0.85 && PORTUGUESE_HINT_RE.test(unmaskedProse) && !ENGLISH_HINT_RE.test(unmaskedProse);
  }
  if (target === "tr") {
    if (latinCount < 4 || latinCount / totalLetters < 0.75) return false;
    if (ENGLISH_HINT_RE.test(unmaskedProse)) return false;
    if (TURKISH_UNIQUE_RE.test(unmaskedProse)) return true;
    return latinCount >= 6 && TURKISH_HINT_RE.test(unmaskedProse);
  }
  return false;
}
function shouldSkipTranslation(text, targetLang = "zh-CN") {
  if (typeof text !== "string") return true;
  const trimmed = text.trim();
  if (!trimmed) return true;
  const { masked, tokens } = maskTechnicalMarkdown(trimmed);
  const unmaskedProse = masked.replace(/\{\{\d+\}\}/g, " ");
  if (!/\p{L}/u.test(unmaskedProse)) return true;
  if (!isTargetLanguage(unmaskedProse, targetLang)) return false;
  const technicalTokens = tokens.filter((token) => token.kind === "technical");
  return !technicalTokens.length || isTargetLanguage(unmaskTechnicalMarkdown(masked, technicalTokens).text, targetLang);
}
function splitTextIntoSegments(text, maxChunkChars = 3200) {
  const normalized = String(text ?? "").replace(/\r\n/g, "\n");
  const rawParts = normalized.split(/(\n{2,})/);
  const segments = [];
  for (let i = 0; i < rawParts.length; i += 2) {
    const para = rawParts[i] ?? "";
    const sep = rawParts[i + 1] ?? "";
    if (para.length <= maxChunkChars) {
      segments.push({ text: para, separator: sep });
      continue;
    }
    const subPieces = [];
    const lines = para.split("\n");
    let current = "";
    for (let li = 0; li < lines.length; li++) {
      const line = lines[li] ?? "";
      const prefix = current ? "\n" : "";
      if (current.length + prefix.length + line.length <= maxChunkChars) {
        current += prefix + line;
        continue;
      }
      if (current) {
        subPieces.push({ text: current, separator: "\n" });
        current = "";
      }
      if (line.length <= maxChunkChars) {
        current = line;
        continue;
      }
      let pos = 0;
      while (pos < line.length) {
        let end = Math.min(pos + maxChunkChars, line.length);
        if (end < line.length) {
          const openBrace = line.lastIndexOf("{{", end);
          const closeBrace = openBrace !== -1 ? line.indexOf("}}", openBrace) : -1;
          if (openBrace !== -1 && openBrace < end && (closeBrace === -1 || closeBrace + 2 > end)) {
            if (openBrace > pos) end = openBrace;
            else if (closeBrace !== -1) end = closeBrace + 2;
          } else {
            const windowStr = line.slice(pos, end);
            const boundary = Math.max(
              windowStr.lastIndexOf(". "),
              windowStr.lastIndexOf("! "),
              windowStr.lastIndexOf("? "),
              windowStr.lastIndexOf("。"),
              windowStr.lastIndexOf("；"),
              windowStr.lastIndexOf(" ")
            );
            if (boundary > Math.floor(maxChunkChars * 0.4)) {
              end = pos + boundary + 1;
            }
          }
        }
        subPieces.push({ text: line.slice(pos, end), separator: "" });
        pos = end;
      }
      if (li < lines.length - 1 && subPieces.length > 0) {
        const tail = subPieces[subPieces.length - 1];
        if (tail) tail.separator = "\n";
      }
    }
    if (current) {
      subPieces.push({ text: current, separator: "" });
    }
    if (subPieces.length > 0) {
      const lastPiece = subPieces[subPieces.length - 1];
      if (lastPiece) lastPiece.separator = sep;
      segments.push(...subPieces);
    }
  }
  return segments;
}
var CONVENTIONAL_RE = /^([a-z][a-z0-9_-]*(?:\([^)\r\n]{1,48}\))?!?:\s+)(.+?)(\s*\(#\d+\))?$/s;
function extractConventionalCommitParts(subject) {
  const match = CONVENTIONAL_RE.exec(subject.trim());
  if (!match) {
    return { prefix: "", body: subject, suffix: "" };
  }
  return {
    prefix: match[1] ?? "",
    body: match[2] ?? subject,
    suffix: match[3] ?? ""
  };
}

// src/transports.ts
var GOOGLE_GTX_BASE_URL = "https://translate.googleapis.com/translate_a/single";
var EDGE_TRANSLATE_BASE_URL = "https://edge.microsoft.com/translate/translatetext";
var DEFAULT_UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/134.0.0.0 Safari/537.36";
var NAMED_HTML_ENTITIES = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
  nbsp: " "
};
function escapeHtml(text) {
  return String(text || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}
function unescapeHtmlOnce(text) {
  return String(text || "").replace(
    /&(amp|lt|gt|quot|apos|nbsp|#(\d+)|#x([0-9a-fA-F]+));/gi,
    (full, body, dec, hex) => {
      if (dec !== void 0) {
        const code = Number.parseInt(dec, 10);
        if (Number.isFinite(code) && code >= 0 && code <= 1114111) {
          try {
            return String.fromCodePoint(code);
          } catch {
            return full;
          }
        }
        return full;
      }
      if (hex !== void 0) {
        const code = Number.parseInt(hex, 16);
        if (Number.isFinite(code) && code >= 0 && code <= 1114111) {
          try {
            return String.fromCodePoint(code);
          } catch {
            return full;
          }
        }
        return full;
      }
      const lower = String(body || "").toLowerCase();
      return Object.hasOwn(NAMED_HTML_ENTITIES, lower) ? NAMED_HTML_ENTITIES[lower] ?? full : full;
    }
  );
}
function parseJsonBody(body, label) {
  try {
    return JSON.parse(body);
  } catch {
    throw new Error(`${label} returned invalid JSON`);
  }
}
async function translateGoogleGtx(net, text, targetLang, timeoutMs = 1e4) {
  const { google } = mapTargetLang(targetLang);
  const normalized = String(text ?? "").replace(/\r\n/g, "\n");
  const url = `${GOOGLE_GTX_BASE_URL}?client=gtx&sl=auto&tl=${encodeURIComponent(google)}&dt=t`;
  const res = await net.fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded;charset=UTF-8",
      "User-Agent": DEFAULT_UA
    },
    body: `q=${encodeURIComponent(normalized)}`,
    timeoutMs
  });
  if (!res.ok) {
    throw new Error(res.error || `Google GTX failed with HTTP ${res.status}`);
  }
  const data = parseJsonBody(res.body, "Google GTX");
  if (!Array.isArray(data) || !Array.isArray(data[0])) {
    throw new Error("Google GTX returned an unexpected payload");
  }
  let out = "";
  for (const seg of data[0]) {
    if (Array.isArray(seg) && typeof seg[0] === "string") {
      out += seg[0];
    }
  }
  return out;
}
async function translateMicrosoftEdge(net, text, targetLang, timeoutMs = 1e4) {
  const { edge } = mapTargetLang(targetLang);
  const normalized = String(text ?? "").replace(/\r\n/g, "\n");
  const escapedText = escapeHtml(normalized);
  const url = `${EDGE_TRANSLATE_BASE_URL}?from=&to=${encodeURIComponent(edge)}&isEnterpriseClient=false`;
  const res = await net.fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "User-Agent": DEFAULT_UA
    },
    body: JSON.stringify([escapedText]),
    timeoutMs
  });
  if (!res.ok) {
    throw new Error(res.error || `Microsoft Edge failed with HTTP ${res.status}`);
  }
  const data = parseJsonBody(res.body, "Microsoft Edge");
  let raw = null;
  if (Array.isArray(data)) {
    const first = data[0];
    if (typeof first === "string") {
      raw = first;
    } else if (first && typeof first === "object") {
      const translations = first.translations;
      if (typeof translations?.[0]?.text === "string") {
        raw = translations[0].text;
      }
    }
  }
  if (typeof raw !== "string") {
    throw new Error("Microsoft Edge returned an unexpected payload");
  }
  return unescapeHtmlOnce(raw);
}
async function translateMicrosoftEdgeBatch(net, texts, targetLang, timeoutMs = 1e4) {
  if (texts.length === 0) return [];
  const { edge } = mapTargetLang(targetLang);
  const escaped = texts.map((t) => escapeHtml(String(t ?? "").replace(/\r\n/g, "\n")));
  const url = `${EDGE_TRANSLATE_BASE_URL}?from=&to=${encodeURIComponent(edge)}&isEnterpriseClient=false`;
  const res = await net.fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "User-Agent": DEFAULT_UA
    },
    body: JSON.stringify(escaped),
    timeoutMs
  });
  if (!res.ok) {
    throw new Error(res.error || `Microsoft Edge batch failed with HTTP ${res.status}`);
  }
  const data = parseJsonBody(res.body, "Microsoft Edge batch");
  if (!Array.isArray(data) || data.length !== texts.length) {
    throw new Error("Microsoft Edge batch returned an unexpected payload");
  }
  const out = [];
  for (const entry of data) {
    let raw = null;
    if (typeof entry === "string") {
      raw = entry;
    } else if (entry && typeof entry === "object") {
      const translations = entry.translations;
      if (typeof translations?.[0]?.text === "string") {
        raw = translations[0].text;
      }
    }
    if (typeof raw !== "string") {
      throw new Error("Microsoft Edge batch returned an invalid item");
    }
    out.push(unescapeHtmlOnce(raw));
  }
  return out;
}
async function translateCustomGoogleHtml(net, text, targetLang, endpointUrl, apiKey, timeoutMs = 1e4) {
  const { google } = mapTargetLang(targetLang);
  const normalized = String(text ?? "").replace(/\r\n/g, "\n");
  const escaped = escapeHtml(normalized).replace(/\n/g, "<br>");
  const res = await net.fetch(endpointUrl, {
    method: "POST",
    headers: {
      "Content-Type": "application/json+protobuf",
      ...apiKey ? { "X-Goog-API-Key": apiKey } : {},
      "User-Agent": DEFAULT_UA
    },
    body: JSON.stringify([[[escaped], "auto", google], "wt_lib"]),
    timeoutMs
  });
  if (!res.ok) {
    throw new Error(res.error || `Custom Google HTML failed with HTTP ${res.status}`);
  }
  const data = parseJsonBody(res.body, "Custom Google HTML");
  const first = Array.isArray(data) ? data[0] : null;
  const raw = Array.isArray(first) ? first[0] : typeof first === "string" ? first : null;
  if (typeof raw !== "string") {
    throw new Error("Custom Google HTML returned an unexpected payload");
  }
  return unescapeHtmlOnce(raw.replace(/<br\s*\/?>/gi, "\n"));
}
async function translateCustomGoogleHtmlBatch(net, texts, targetLang, endpointUrl, apiKey, timeoutMs = 1e4) {
  if (texts.length === 0) return [];
  const { google } = mapTargetLang(targetLang);
  const escaped = texts.map(
    (t) => escapeHtml(String(t ?? "").replace(/\r\n/g, "\n")).replace(/\n/g, "<br>")
  );
  const res = await net.fetch(endpointUrl, {
    method: "POST",
    headers: {
      "Content-Type": "application/json+protobuf",
      ...apiKey ? { "X-Goog-API-Key": apiKey } : {},
      "User-Agent": DEFAULT_UA
    },
    body: JSON.stringify([[escaped, "auto", google], "wt_lib"]),
    timeoutMs
  });
  if (!res.ok) {
    throw new Error(res.error || `Custom Google HTML batch failed with HTTP ${res.status}`);
  }
  const data = parseJsonBody(res.body, "Custom Google HTML batch");
  const list = Array.isArray(data) && Array.isArray(data[0]) ? data[0] : null;
  if (!list || list.length !== texts.length || !list.every((item) => typeof item === "string")) {
    throw new Error("Custom Google HTML batch returned an unexpected payload");
  }
  return list.map(
    (raw) => unescapeHtmlOnce(raw.replace(/<br\s*\/?>/gi, "\n"))
  );
}
function buildAiSystemPrompt(targetInfo, kind, customPrompt = "") {
  const base = kind === "title" ? [
    `Translate this short conversation title naturally and concisely into ${targetInfo.label}.`,
    "Preserve product names, repository names, identifiers, file paths, and technical terms verbatim.",
    "Output ONLY the translated title on a single line without quotes or commentary."
  ] : kind === "git" ? [
    `Translate this Git commit message faithfully and concisely into ${targetInfo.label}.`,
    "Preserve code identifiers, branch names, file paths, issue references, and Conventional Commit prefixes verbatim.",
    "Output ONLY the translated commit text without commentary."
  ] : [
    `Translate the text faithfully and naturally into ${targetInfo.label}.`,
    "Preserve all Markdown formatting, fenced code blocks, inline code, identifiers, file paths, URLs, and technical terms verbatim.",
    "Output ONLY the translated text without commentary, notes, or surrounding quotes."
  ];
  if (customPrompt.trim()) {
    base.push(`Additional user instructions: ${customPrompt.trim().slice(0, 400)}`);
  }
  return base.join("\n");
}

// src/engine.ts
var MAX_CACHE_ENTRIES = 800;
var CACHE_TTL_MS = 7 * 24 * 60 * 60 * 1e3;
var STICKY_TTL_MS = 10 * 60 * 1e3;
var FALLBACK_TIMEOUT_MS = 4500;
var FINAL_TIMEOUT_MS = 12e3;
var MAX_CHUNK_CHARS = 3200;
function fnv1aHash(text) {
  let h1 = 2166136261;
  let h2 = 2654435769;
  for (let i = 0; i < text.length; i++) {
    const c = text.charCodeAt(i);
    h1 ^= c;
    h1 = Math.imul(h1, 16777619);
    h2 ^= c + (i & 255);
    h2 = Math.imul(h2, 2246822507);
  }
  return `${(h1 >>> 0).toString(36)}_${(h2 >>> 0).toString(36)}_${text.length}`;
}
function createTranslationEngine(api) {
  const cache = /* @__PURE__ */ new Map();
  const inflight = /* @__PURE__ */ new Map();
  const statsListeners = /* @__PURE__ */ new Set();
  let sticky = {
    name: "google-gtx",
    expiresAt: 0
  };
  let persistTimer = null;
  let loaded = false;
  const notifyStats = () => {
    for (const listener of [...statsListeners]) {
      try {
        listener();
      } catch {
      }
    }
  };
  const isExpired = (entry) => {
    if (!entry || typeof entry.v !== "string" || !Number.isFinite(entry.t)) return true;
    const age = Date.now() - entry.t;
    return age < 0 || age >= CACHE_TTL_MS;
  };
  const enforceLimit = () => {
    while (cache.size > MAX_CACHE_ENTRIES) {
      const oldest = cache.keys().next().value;
      if (oldest === void 0) break;
      cache.delete(oldest);
    }
  };
  const schedulePersist = () => {
    if (persistTimer !== null) return;
    persistTimer = window.setTimeout(() => {
      persistTimer = null;
      const entries = [];
      for (const [k, v] of cache.entries()) {
        if (!isExpired(v)) entries.push([k, v]);
      }
      void api.storage.setJson(CACHE_STORAGE_KEY, { version: 1, entries }).catch(() => void 0);
    }, 800);
  };
  const ensureCacheLoaded = async () => {
    if (loaded) return;
    loaded = true;
    try {
      const saved = await api.storage.getJson(
        CACHE_STORAGE_KEY,
        null
      );
      const list = Array.isArray(saved?.entries) ? saved.entries : [];
      for (const item of list) {
        if (!Array.isArray(item) || item.length !== 2) continue;
        const [key, entry] = item;
        if (typeof key !== "string" || !key || isExpired(entry)) continue;
        cache.set(key, { v: entry.v, t: entry.t });
      }
      enforceLimit();
      notifyStats();
    } catch {
    }
  };
  const makeKey = (settings, targetLang, text, kind) => {
    const scope = settings.engine === "ai" ? `ai:${settings.aiProfile}:${settings.aiModel}:${settings.aiCustomPrompt}` : `free:${settings.customGoogleHtmlUrl ? "custom" : "std"}`;
    return fnv1aHash(`${scope}|${targetLang}|${kind}|${text}`);
  };
  const getCached = (key) => {
    const entry = cache.get(key);
    if (!entry) return null;
    if (isExpired(entry)) {
      cache.delete(key);
      schedulePersist();
      return null;
    }
    cache.delete(key);
    cache.set(key, entry);
    return entry.v;
  };
  const setCached = (key, value) => {
    cache.delete(key);
    cache.set(key, { v: value, t: Date.now() });
    enforceLimit();
    schedulePersist();
    notifyStats();
  };
  const getCandidateTransports = (settings, deprioritize) => {
    const base = settings.preferredFree === "edge" ? ["edge", "google-gtx"] : ["google-gtx", "edge"];
    if (settings.customGoogleHtmlUrl) {
      base.unshift("google-html");
    }
    let list = [...base];
    if (Date.now() < sticky.expiresAt && list.includes(sticky.name)) {
      list = [sticky.name, ...list.filter((item) => item !== sticky.name)];
    }
    if (deprioritize && list.includes(deprioritize)) {
      list = [
        ...list.filter((item) => item !== deprioritize),
        deprioritize
      ];
    }
    return list;
  };
  const runFreeSingle = async (name, maskedText, targetLang, settings, timeoutMs) => {
    if (name === "google-html" && settings.customGoogleHtmlUrl) {
      return translateCustomGoogleHtml(
        api.net,
        maskedText,
        targetLang,
        settings.customGoogleHtmlUrl,
        settings.customGoogleHtmlKey,
        timeoutMs
      );
    }
    if (name === "edge") {
      return translateMicrosoftEdge(api.net, maskedText, targetLang, timeoutMs);
    }
    return translateGoogleGtx(api.net, maskedText, targetLang, timeoutMs);
  };
  const supportsBatch = (name, settings) => name === "edge" || name === "google-html" && Boolean(settings.customGoogleHtmlUrl);
  const runFreeBatch = async (name, maskedTexts, targetLang, settings, timeoutMs) => {
    if (name === "google-html" && settings.customGoogleHtmlUrl) {
      return translateCustomGoogleHtmlBatch(
        api.net,
        maskedTexts,
        targetLang,
        settings.customGoogleHtmlUrl,
        settings.customGoogleHtmlKey,
        timeoutMs
      );
    }
    return translateMicrosoftEdgeBatch(api.net, maskedTexts, targetLang, timeoutMs);
  };
  const translateFreeSegment = async (segmentText, targetLang, settings, deprioritize) => {
    if (shouldSkipTranslation(segmentText, targetLang)) {
      return { text: segmentText, transport: "skipped", tokensIntact: true };
    }
    const { masked, tokens } = maskTechnicalMarkdown(segmentText);
    const candidates = getCandidateTransports(settings, deprioritize);
    let lastError = null;
    let fallbackResult = null;
    for (let i = 0; i < candidates.length; i++) {
      const name = candidates[i];
      const timeoutMs = i < candidates.length - 1 ? FALLBACK_TIMEOUT_MS : FINAL_TIMEOUT_MS;
      try {
        const translatedMasked = await runFreeSingle(name, masked, targetLang, settings, timeoutMs);
        const unmasked = unmaskTechnicalMarkdown(translatedMasked, tokens);
        if (unmasked.ok) {
          sticky = { name, expiresAt: Date.now() + STICKY_TTL_MS };
          notifyStats();
          return { text: unmasked.text, transport: name, tokensIntact: true };
        }
        if (!fallbackResult) {
          fallbackResult = {
            text: unmasked.text,
            transport: name,
            tokensIntact: false
          };
        }
      } catch (err) {
        lastError = err;
        if (sticky.name === name) {
          sticky = { name: "google-gtx", expiresAt: 0 };
        }
      }
    }
    if (fallbackResult) return fallbackResult;
    throw lastError instanceof Error ? lastError : new Error("All free translation transports failed");
  };
  async function translate(params) {
    await ensureCacheLoaded();
    const source = String(params.text ?? "");
    const settings = params.settings;
    const targetInfo = mapTargetLang(settings.targetLang);
    const kind = params.kind ?? "general";
    if (shouldSkipTranslation(source, targetInfo.lang)) {
      return {
        ok: true,
        text: source,
        engine: settings.engine,
        transport: "skipped",
        targetLang: targetInfo.lang,
        cached: false,
        skipped: true,
        tokensIntact: true
      };
    }
    const cacheKey = makeKey(settings, targetInfo.lang, source, kind);
    if (params.useCache !== false) {
      const hit = getCached(cacheKey);
      if (hit !== null) {
        return {
          ok: true,
          text: hit,
          engine: settings.engine,
          transport: "cache",
          targetLang: targetInfo.lang,
          cached: true,
          skipped: false,
          tokensIntact: true
        };
      }
    }
    const existingFlight = inflight.get(cacheKey);
    if (existingFlight) return existingFlight;
    const task = (async () => {
      try {
        if (settings.engine === "ai") {
          if (typeof api.ai?.completeText !== "function") {
            throw new Error(
              "Host AI completion is unavailable; please restart the updated Snow App build."
            );
          }
          const systemPrompt = buildAiSystemPrompt(
            targetInfo,
            kind,
            settings.aiCustomPrompt
          );
          const aiRes = await api.ai.completeText({
            prompt: source,
            systemPrompt,
            apiProfile: settings.aiProfile || void 0,
            model: settings.aiModel || void 0,
            thinkingStrength: "none"
          });
          const translated = (aiRes.content ?? "").trim();
          if (!translated) {
            throw new Error("Host AI returned empty translation");
          }
          if (params.useCache !== false) setCached(cacheKey, translated);
          return {
            ok: true,
            text: translated,
            engine: "ai",
            transport: aiRes.model || settings.aiModel || "host-ai",
            targetLang: targetInfo.lang,
            cached: false,
            skipped: false,
            tokensIntact: true
          };
        }
        const { masked: fenceSafeSource, tokens: outerTokens } = maskTechnicalMarkdown(source);
        const segments = splitTextIntoSegments(fenceSafeSource, MAX_CHUNK_CHARS);
        let accumulated = "";
        let winningTransport = "";
        let allIntact = true;
        const results = new Array(
          segments.length
        );
        let cursor = 0;
        const workerCount = Math.min(2, segments.length);
        const runWorker = async () => {
          while (cursor < segments.length) {
            const idx = cursor++;
            const seg = segments[idx];
            const original = unmaskTechnicalMarkdown(seg.text, outerTokens).text;
            results[idx] = original ? await translateFreeSegment(original, targetInfo.lang, settings) : { text: "", transport: "skipped", tokensIntact: true };
          }
        };
        await Promise.all(Array.from({ length: workerCount }, () => runWorker()));
        for (let i = 0; i < segments.length; i++) {
          const res = results[i];
          if (res.transport && res.transport !== "skipped") {
            winningTransport = res.transport;
          }
          if (!res.tokensIntact) allIntact = false;
          accumulated += `${res.text}${segments[i].separator}`;
        }
        if (params.useCache !== false && allIntact) {
          setCached(cacheKey, accumulated);
        }
        return {
          ok: true,
          text: accumulated,
          engine: "free",
          transport: winningTransport || sticky.name,
          targetLang: targetInfo.lang,
          cached: false,
          skipped: false,
          tokensIntact: allIntact
        };
      } catch (err) {
        return {
          ok: false,
          text: source,
          engine: settings.engine,
          transport: "",
          targetLang: targetInfo.lang,
          cached: false,
          skipped: false,
          tokensIntact: false,
          error: err instanceof Error ? err.message : String(err)
        };
      } finally {
        inflight.delete(cacheKey);
      }
    })();
    inflight.set(cacheKey, task);
    return task;
  }
  async function translateBatch(params) {
    await ensureCacheLoaded();
    const { texts, settings, kind = "general" } = params;
    const targetInfo = mapTargetLang(settings.targetLang);
    const results = new Array(texts.length);
    const pendingByText = /* @__PURE__ */ new Map();
    for (let i = 0; i < texts.length; i++) {
      const source = String(texts[i] ?? "");
      if (shouldSkipTranslation(source, targetInfo.lang)) {
        results[i] = { text: source, cached: false, skipped: true, tokensIntact: true };
        continue;
      }
      const cacheKey = makeKey(settings, targetInfo.lang, source, kind);
      const hit = getCached(cacheKey);
      if (hit !== null) {
        results[i] = { text: hit, cached: true, skipped: false, tokensIntact: true };
        continue;
      }
      let bucket = pendingByText.get(source);
      if (!bucket) {
        bucket = { source, cacheKey, indices: [] };
        pendingByText.set(source, bucket);
      }
      bucket.indices.push(i);
    }
    const pending = [...pendingByText.values()];
    if (pending.length === 0) {
      return {
        ok: true,
        results,
        engine: settings.engine,
        transport: "cache",
        targetLang: targetInfo.lang
      };
    }
    if (settings.engine === "ai") {
      let cursor = 0;
      const runWorker = async () => {
        while (cursor < pending.length) {
          const item = pending[cursor++];
          const res = await translate({ text: item.source, settings, kind });
          for (const idx of item.indices) {
            results[idx] = {
              text: res.ok ? res.text : item.source,
              cached: false,
              skipped: false,
              tokensIntact: res.tokensIntact
            };
          }
        }
      };
      await Promise.all(
        Array.from({ length: Math.min(2, pending.length) }, () => runWorker())
      );
      return {
        ok: true,
        results,
        engine: "ai",
        transport: settings.aiModel || "ai",
        targetLang: targetInfo.lang
      };
    }
    const maskedPending = pending.map((item) => {
      const { masked, tokens } = maskTechnicalMarkdown(item.source);
      return { ...item, masked, tokens };
    });
    const chunks = [];
    let chunk = [];
    let chars = 0;
    for (const item of maskedPending) {
      if (chunk.length >= 16 || chunk.length > 0 && chars + item.masked.length > MAX_CHUNK_CHARS) {
        chunks.push(chunk);
        chunk = [];
        chars = 0;
      }
      chunk.push(item);
      chars += item.masked.length;
    }
    if (chunk.length > 0) chunks.push(chunk);
    let winningTransport = "";
    for (const currentChunk of chunks) {
      const batchCandidates = getCandidateTransports(settings).filter(
        (name) => supportsBatch(name, settings)
      );
      let translatedList = null;
      let batchTransport = "";
      for (const name of batchCandidates) {
        try {
          translatedList = await runFreeBatch(
            name,
            currentChunk.map((item) => item.masked),
            targetInfo.lang,
            settings,
            FALLBACK_TIMEOUT_MS
          );
          batchTransport = name;
          winningTransport = name;
          sticky = { name, expiresAt: Date.now() + STICKY_TTL_MS };
          notifyStats();
          break;
        } catch {
          if (sticky.name === name) sticky = { name: "google-gtx", expiresAt: 0 };
        }
      }
      if (translatedList) {
        for (let i = 0; i < currentChunk.length; i++) {
          const item = currentChunk[i];
          const unmasked = unmaskTechnicalMarkdown(translatedList[i] ?? "", item.tokens);
          let finalText = unmasked.text;
          let intact = unmasked.ok;
          if (!intact) {
            try {
              const single = await translateFreeSegment(
                item.source,
                targetInfo.lang,
                settings,
                batchTransport
              );
              finalText = single.text;
              intact = single.tokensIntact;
              winningTransport = single.transport;
            } catch {
            }
          }
          if (intact) setCached(item.cacheKey, finalText);
          for (const idx of item.indices) {
            results[idx] = {
              text: finalText,
              cached: false,
              skipped: false,
              tokensIntact: intact
            };
          }
        }
      } else {
        for (const item of currentChunk) {
          try {
            const single = await translateFreeSegment(item.source, targetInfo.lang, settings);
            winningTransport = single.transport;
            if (single.tokensIntact) setCached(item.cacheKey, single.text);
            for (const idx of item.indices) {
              results[idx] = {
                text: single.text,
                cached: false,
                skipped: false,
                tokensIntact: single.tokensIntact
              };
            }
          } catch {
            for (const idx of item.indices) {
              results[idx] = {
                text: item.source,
                cached: false,
                skipped: false,
                tokensIntact: false
              };
            }
          }
        }
      }
    }
    return {
      ok: true,
      results,
      engine: "free",
      transport: winningTransport || sticky.name,
      targetLang: targetInfo.lang
    };
  }
  async function translateCommitSubjects(subjects, settings) {
    const parts = subjects.map(
      (subject) => settings.gitPreservePrefix ? extractConventionalCommitParts(subject) : { prefix: "", body: subject, suffix: "" }
    );
    const batch = await translateBatch({
      texts: parts.map((p) => p.body),
      settings,
      kind: "git"
    });
    return parts.map((p, i) => {
      const translatedBody = batch.results[i]?.text ?? p.body;
      return `${p.prefix}${translatedBody}${p.suffix}`;
    });
  }
  async function clearCache() {
    cache.clear();
    sticky = { name: settingsDefaultSticky(), expiresAt: 0 };
    if (persistTimer !== null) {
      window.clearTimeout(persistTimer);
      persistTimer = null;
    }
    await api.storage.remove(CACHE_STORAGE_KEY).catch(() => void 0);
    notifyStats();
  }
  function settingsDefaultSticky() {
    return "google-gtx";
  }
  function getStats() {
    return {
      cacheEntries: cache.size,
      stickyTransport: Date.now() < sticky.expiresAt ? sticky.name : "auto"
    };
  }
  function subscribeStats(listener) {
    statsListeners.add(listener);
    return () => {
      statsListeners.delete(listener);
    };
  }
  return {
    translate,
    translateBatch,
    translateCommitSubjects,
    clearCache,
    getStats,
    subscribeStats
  };
}

// src/profiles.ts
async function readHostProfiles(api) {
  if (!api.metadata?.get) return [];
  const res = await api.metadata.get("apiProfiles");
  const raw = res?.domains?.apiProfiles;
  if (!Array.isArray(raw)) return [];
  return raw.filter(
    (item) => Boolean(item) && typeof item === "object" && typeof item.profileName === "string" && Boolean(item.profileName.trim())
  ).map((profile) => {
    const profileName = String(profile.profileName).trim();
    const displayName = typeof profile.displayName === "string" && profile.displayName.trim() ? profile.displayName.trim() : profileName;
    const models = [profile.basicModel, profile.advancedModel].filter(
      (m) => typeof m === "string" && Boolean(m.trim())
    );
    return {
      profileName,
      displayName,
      isActive: profile.isActive === true,
      basicModel: typeof profile.basicModel === "string" && profile.basicModel.trim() ? profile.basicModel.trim() : "",
      models: [...new Set(models)]
    };
  });
}
async function readHostChannelModels(api, profileName) {
  if (!api.metadata?.get || !profileName) return [];
  try {
    const res = await api.metadata.get("apiModels", {
      params: { profileName }
    });
    if (res?.unknown?.includes("apiModels") || res?.denied?.apiModels) {
      return [];
    }
    const data = res?.domains?.apiModels;
    if (!data || !Array.isArray(data.models)) return [];
    return data.models.filter(
      (m) => typeof m === "string" && Boolean(m.trim())
    );
  } catch {
    return [];
  }
}

// src/panel.tsx
function TranslatorPanel({ api }) {
  const React = getReact();
  const [tab, setTab] = React.useState("quick");
  const [settings, setSettings] = React.useState(null);
  const [inputText, setInputText] = React.useState("");
  const [result, setResult] = React.useState(null);
  const [translating, setTranslating] = React.useState(false);
  const [copied, setCopied] = React.useState(false);
  const [notice, setNotice] = React.useState("");
  const [stats, setStats] = React.useState({
    cacheEntries: 0,
    stickyTransport: "auto"
  });
  const [profiles, setProfiles] = React.useState([]);
  const [channelModels, setChannelModels] = React.useState([]);
  const [loadingModels, setLoadingModels] = React.useState(false);
  const fallbackEngineRef = React.useRef(null);
  const getBridge = React.useCallback(() => {
    const winBridge = window.__snowTranslatorBridge;
    if (winBridge) return winBridge;
    if (!fallbackEngineRef.current) {
      fallbackEngineRef.current = createTranslationEngine(api);
    }
    const eng = fallbackEngineRef.current;
    return {
      translate: (text, s) => eng.translate({ text, settings: s, kind: "general" }),
      clearCache: () => eng.clearCache(),
      getStats: () => eng.getStats(),
      refreshSidebarNow: () => void 0,
      subscribeStats: (listener) => eng.subscribeStats(listener)
    };
  }, [api]);
  React.useEffect(() => {
    let active = true;
    void loadSettings(api).then((loaded) => {
      if (active) setSettings(loaded);
    });
    void readHostProfiles(api).then((list) => {
      if (active) setProfiles(list);
    });
    const bridge = getBridge();
    setStats(bridge.getStats());
    const unsub = bridge.subscribeStats(() => {
      if (active) setStats(getBridge().getStats());
    });
    return () => {
      active = false;
      unsub();
    };
  }, [api, getBridge]);
  const effectiveProfileName = React.useMemo(() => {
    if (!settings) return "";
    if (settings.aiProfile) return settings.aiProfile;
    return profiles.find((p) => p.isActive)?.profileName ?? profiles[0]?.profileName ?? "";
  }, [settings, profiles]);
  const refreshModels = React.useCallback(
    async (profileName) => {
      if (!profileName) {
        setChannelModels([]);
        return;
      }
      setLoadingModels(true);
      try {
        const fetched = await readHostChannelModels(api, profileName);
        const profile = profiles.find((p) => p.profileName === profileName);
        const merged = [.../* @__PURE__ */ new Set([...profile?.models ?? [], ...fetched])];
        setChannelModels(merged);
      } finally {
        setLoadingModels(false);
      }
    },
    [api, profiles]
  );
  React.useEffect(() => {
    if (settings?.engine === "ai" && effectiveProfileName) {
      void refreshModels(effectiveProfileName);
    }
  }, [settings?.engine, effectiveProfileName, refreshModels]);
  const updateSettings = React.useCallback(
    (patch) => {
      setSettings((prev) => {
        if (!prev) return prev;
        const next = { ...prev, ...patch };
        void saveSettings(api, next);
        return next;
      });
    },
    [api]
  );
  const handleTranslate = React.useCallback(async () => {
    if (!settings || !inputText.trim() || translating) return;
    setTranslating(true);
    setCopied(false);
    try {
      const res = await getBridge().translate(inputText, settings);
      setResult(res);
      setStats(getBridge().getStats());
    } finally {
      setTranslating(false);
    }
  }, [settings, inputText, translating, getBridge]);
  const handleCopy = React.useCallback(async () => {
    if (!result?.text) return;
    try {
      await navigator.clipboard.writeText(result.text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
    }
  }, [result]);
  const handleClearCache = React.useCallback(async () => {
    await getBridge().clearCache();
    setStats(getBridge().getStats());
    setNotice(api.t("settings.cacheCleared", { defaultValue: "Cache cleared" }));
    window.setTimeout(() => setNotice(""), 2e3);
  }, [api, getBridge]);
  const handleRefreshSidebar = React.useCallback(() => {
    getBridge().refreshSidebarNow();
    setNotice(api.t("quick.sidebarBatchDone", { defaultValue: "Sidebar titles refreshed" }));
    window.setTimeout(() => setNotice(""), 2e3);
  }, [api, getBridge]);
  if (!settings) {
    return h("div", { className: "snow-tr-panel" }, "Loading...");
  }
  const checkboxRow = (label, checked, onChange, disabled = false) => h(
    "label",
    { className: `snow-tr-check${disabled ? " is-disabled" : ""}` },
    h("input", {
      type: "checkbox",
      checked,
      disabled,
      onChange: (e) => onChange(e.target.checked)
    }),
    h("span", null, label)
  );
  const surfaceModeRow = (value, onChange, disabled = false) => h(
    "div",
    { className: `snow-tr-field snow-tr-sub-field${disabled ? " is-disabled" : ""}` },
    h(
      "label",
      { className: "snow-tr-label" },
      api.t("settings.surfaceDisplayMode", { defaultValue: "Display Mode" })
    ),
    h(
      "select",
      {
        className: "snow-tr-select",
        value,
        disabled,
        onChange: (e) => {
          const v = e.target.value;
          onChange(v === "replace" || v === "bilingual" ? v : "inherit");
        }
      },
      h(
        "option",
        { value: "inherit" },
        api.t("settings.display.inherit", { defaultValue: "Follow Default" })
      ),
      h(
        "option",
        { value: "replace" },
        api.t("settings.display.replace", { defaultValue: "Replace" })
      ),
      h(
        "option",
        { value: "bilingual" },
        api.t("settings.display.bilingual", { defaultValue: "Bilingual" })
      )
    )
  );
  const hostAiReady = typeof api.ai?.completeText === "function";
  return h(
    "div",
    { className: "snow-tr-panel" },
    h(
      "div",
      { className: "snow-tr-panel-tabs" },
      h(
        "button",
        {
          type: "button",
          className: `snow-tr-tab${tab === "quick" ? " is-active" : ""}`,
          onClick: () => setTab("quick")
        },
        api.t("tab.quick", { defaultValue: "Quick Translate" })
      ),
      h(
        "button",
        {
          type: "button",
          className: `snow-tr-tab${tab === "settings" ? " is-active" : ""}`,
          onClick: () => setTab("settings")
        },
        api.t("tab.settings", { defaultValue: "Settings" })
      )
    ),
    notice ? h("div", { className: "snow-tr-notice" }, notice) : null,
    tab === "quick" ? h(
      "div",
      { className: "snow-tr-panel-body" },
      h(
        "div",
        { className: "snow-tr-row" },
        h(
          "label",
          { className: "snow-tr-label" },
          api.t("settings.targetLang", { defaultValue: "Target Language" })
        ),
        h(
          "select",
          {
            className: "snow-tr-select",
            value: settings.targetLang,
            onChange: (e) => updateSettings({ targetLang: e.target.value })
          },
          SUPPORTED_LANGUAGES.map(
            (lang) => h("option", { key: lang.lang, value: lang.lang }, lang.label)
          )
        )
      ),
      h(
        "div",
        { className: "snow-tr-field" },
        h(
          "label",
          { className: "snow-tr-label" },
          api.t("quick.inputLabel", { defaultValue: "Source Text" })
        ),
        h("textarea", {
          className: "snow-tr-textarea",
          rows: 6,
          value: inputText,
          placeholder: api.t("quick.placeholder", {
            defaultValue: "Paste text to translate..."
          }),
          onInput: (e) => setInputText(e.target.value),
          onKeyDown: (e) => {
            if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
              e.preventDefault();
              void handleTranslate();
            }
          }
        })
      ),
      h(
        "div",
        { className: "snow-tr-actions" },
        h(
          "button",
          {
            type: "button",
            className: "snow-tr-btn snow-tr-btn-primary",
            disabled: translating || !inputText.trim(),
            onClick: () => void handleTranslate()
          },
          translating ? api.t("quick.translating", { defaultValue: "Translating..." }) : api.t("quick.translate", { defaultValue: "Translate" })
        ),
        h(
          "button",
          {
            type: "button",
            className: "snow-tr-btn",
            disabled: !inputText && !result,
            onClick: () => {
              setInputText("");
              setResult(null);
            }
          },
          api.t("quick.clear", { defaultValue: "Clear" })
        ),
        h(
          "button",
          {
            type: "button",
            className: "snow-tr-btn",
            onClick: handleRefreshSidebar
          },
          api.t("quick.sidebarBatch", { defaultValue: "Translate Sidebar" })
        )
      ),
      h(
        "div",
        { className: "snow-tr-field" },
        h(
          "div",
          { className: "snow-tr-output-head" },
          h(
            "span",
            { className: "snow-tr-label" },
            api.t("quick.outputLabel", { defaultValue: "Translation" })
          ),
          result?.text ? h(
            "button",
            {
              type: "button",
              className: "snow-tr-mini-btn",
              onClick: () => void handleCopy()
            },
            copied ? api.t("quick.copied", { defaultValue: "Copied" }) : api.t("quick.copy", { defaultValue: "Copy" })
          ) : null
        ),
        result ? h(
          "div",
          { className: "snow-tr-output-box" },
          result.error ? h("div", { className: "snow-tr-error" }, result.error) : h("pre", { className: "snow-tr-output-pre" }, result.text),
          h(
            "div",
            { className: "snow-tr-badges" },
            h("span", { className: "snow-tr-badge" }, result.transport || result.engine),
            result.cached ? h(
              "span",
              { className: "snow-tr-badge" },
              api.t("status.cached", { defaultValue: "Cached" })
            ) : null,
            result.skipped ? h(
              "span",
              { className: "snow-tr-badge" },
              api.t("status.skipped", { defaultValue: "Skipped" })
            ) : null,
            h(
              "span",
              {
                className: `snow-tr-badge${result.tokensIntact ? "" : " is-warn"}`
              },
              result.tokensIntact ? api.t("status.tokens", { defaultValue: "Tokens intact" }) : api.t("status.tokensWarn", { defaultValue: "Token mismatch" })
            )
          )
        ) : h(
          "div",
          { className: "snow-tr-empty" },
          api.t("quick.emptyOutput", {
            defaultValue: "Translation result will appear here."
          })
        )
      )
    ) : h(
      "div",
      { className: "snow-tr-panel-body" },
      h(
        "section",
        { className: "snow-tr-section" },
        h(
          "h4",
          { className: "snow-tr-section-title" },
          api.t("settings.general", { defaultValue: "General" })
        ),
        checkboxRow(
          api.t("settings.enabled", { defaultValue: "Enable inline translation" }),
          settings.enabled,
          (val) => updateSettings({ enabled: val })
        ),
        h(
          "div",
          { className: "snow-tr-field" },
          h(
            "label",
            { className: "snow-tr-label" },
            api.t("settings.targetLang", { defaultValue: "Target Language" })
          ),
          h(
            "select",
            {
              className: "snow-tr-select",
              value: settings.targetLang,
              onChange: (e) => updateSettings({ targetLang: e.target.value })
            },
            SUPPORTED_LANGUAGES.map(
              (lang) => h("option", { key: lang.lang, value: lang.lang }, lang.label)
            )
          )
        ),
        h(
          "div",
          { className: "snow-tr-field" },
          h(
            "label",
            { className: "snow-tr-label" },
            api.t("settings.displayMode", { defaultValue: "Default Display Mode" })
          ),
          h(
            "select",
            {
              className: "snow-tr-select",
              value: settings.displayMode,
              onChange: (e) => updateSettings({
                displayMode: e.target.value === "replace" ? "replace" : "bilingual"
              })
            },
            h(
              "option",
              { value: "bilingual" },
              api.t("settings.display.bilingual", { defaultValue: "Bilingual" })
            ),
            h(
              "option",
              { value: "replace" },
              api.t("settings.display.replace", { defaultValue: "Replace" })
            )
          )
        )
      ),
      h(
        "section",
        { className: "snow-tr-section" },
        h(
          "h4",
          { className: "snow-tr-section-title" },
          api.t("settings.surfaces", { defaultValue: "Translation Surfaces" })
        ),
        checkboxRow(
          api.t("settings.thinking.enable", { defaultValue: "LLM Thinking Blocks" }),
          settings.thinkingEnabled,
          (val) => updateSettings({ thinkingEnabled: val })
        ),
        checkboxRow(
          api.t("settings.thinking.auto", { defaultValue: "Auto-translate expanded thinking" }),
          settings.thinkingAuto,
          (val) => updateSettings({ thinkingAuto: val }),
          !settings.thinkingEnabled
        ),
        checkboxRow(
          api.t("settings.thinking.preview", { defaultValue: "Translate streaming preview line" }),
          settings.thinkingPreview,
          (val) => updateSettings({ thinkingPreview: val }),
          !settings.thinkingEnabled
        ),
        surfaceModeRow(
          settings.thinkingDisplayMode,
          (val) => updateSettings({ thinkingDisplayMode: val }),
          !settings.thinkingEnabled
        ),
        checkboxRow(
          api.t("settings.git.enable", { defaultValue: "Git Commit Tree" }),
          settings.gitEnabled,
          (val) => updateSettings({ gitEnabled: val })
        ),
        checkboxRow(
          api.t("settings.git.auto", { defaultValue: "Auto-translate visible Git commits" }),
          settings.gitAuto,
          (val) => updateSettings({ gitAuto: val }),
          !settings.gitEnabled
        ),
        checkboxRow(
          api.t("settings.git.preservePrefix", { defaultValue: "Preserve Conventional Commits prefix" }),
          settings.gitPreservePrefix,
          (val) => updateSettings({ gitPreservePrefix: val }),
          !settings.gitEnabled
        ),
        surfaceModeRow(
          settings.gitDisplayMode,
          (val) => updateSettings({ gitDisplayMode: val }),
          !settings.gitEnabled
        ),
        checkboxRow(
          api.t("settings.assistant.enable", { defaultValue: "Assistant Replies" }),
          settings.assistantEnabled,
          (val) => updateSettings({ assistantEnabled: val })
        ),
        checkboxRow(
          api.t("settings.assistant.auto", { defaultValue: "Auto-translate completed assistant replies" }),
          settings.assistantAuto,
          (val) => updateSettings({ assistantAuto: val }),
          !settings.assistantEnabled
        ),
        surfaceModeRow(
          settings.assistantDisplayMode,
          (val) => updateSettings({ assistantDisplayMode: val }),
          !settings.assistantEnabled
        ),
        checkboxRow(
          api.t("settings.sidebar.enable", { defaultValue: "Sidebar Conversation Titles" }),
          settings.sidebarEnabled,
          (val) => updateSettings({ sidebarEnabled: val })
        ),
        checkboxRow(
          api.t("settings.sidebar.auto", { defaultValue: "Auto-translate visible sidebar titles" }),
          settings.sidebarAuto,
          (val) => updateSettings({ sidebarAuto: val }),
          !settings.sidebarEnabled
        ),
        surfaceModeRow(
          settings.sidebarDisplayMode,
          (val) => updateSettings({ sidebarDisplayMode: val }),
          !settings.sidebarEnabled
        ),
        checkboxRow(
          api.t("settings.selection.enable", { defaultValue: "Selection Popover (Alt+T)" }),
          settings.selectionEnabled,
          (val) => updateSettings({ selectionEnabled: val })
        ),
        checkboxRow(
          api.t("settings.widgets.enable", { defaultValue: "AI Questions & Error Notices" }),
          settings.widgetsEnabled,
          (val) => updateSettings({ widgetsEnabled: val })
        ),
        checkboxRow(
          api.t("settings.widgets.auto", { defaultValue: "Auto-translate questions & errors" }),
          settings.widgetsAuto,
          (val) => updateSettings({ widgetsAuto: val }),
          !settings.widgetsEnabled
        ),
        surfaceModeRow(
          settings.widgetsDisplayMode,
          (val) => updateSettings({ widgetsDisplayMode: val }),
          !settings.widgetsEnabled
        ),
        checkboxRow(
          api.t("settings.mdPreview.enable", { defaultValue: "Markdown File Preview" }),
          settings.markdownPreviewEnabled,
          (val) => updateSettings({ markdownPreviewEnabled: val })
        ),
        surfaceModeRow(
          settings.markdownPreviewDisplayMode,
          (val) => updateSettings({ markdownPreviewDisplayMode: val }),
          !settings.markdownPreviewEnabled
        ),
        h(
          "div",
          {
            className: "snow-tr-field"
          },
          h(
            "label",
            { className: "snow-tr-label" },
            api.t("settings.draft.targetLang", { defaultValue: "Draft Target Language" })
          ),
          h(
            "select",
            {
              className: "snow-tr-select",
              value: settings.draftTargetLang,
              onChange: (e) => updateSettings({ draftTargetLang: e.target.value })
            },
            SUPPORTED_LANGUAGES.map(
              (lang) => h("option", { key: lang.lang, value: lang.lang }, lang.label)
            )
          )
        )
      ),
      h(
        "section",
        { className: "snow-tr-section" },
        h(
          "h4",
          { className: "snow-tr-section-title" },
          api.t("settings.engine", { defaultValue: "Translation Engine" })
        ),
        h(
          "div",
          { className: "snow-tr-field" },
          h(
            "label",
            { className: "snow-tr-label" },
            api.t("settings.engine.mode", { defaultValue: "Engine" })
          ),
          h(
            "select",
            {
              className: "snow-tr-select",
              value: settings.engine,
              onChange: (e) => updateSettings({ engine: e.target.value === "ai" ? "ai" : "free" })
            },
            h(
              "option",
              { value: "free" },
              api.t("settings.engine.free", { defaultValue: "Free Cascade (GTX + Edge)" })
            ),
            h(
              "option",
              { value: "ai" },
              api.t("settings.engine.hostAi", { defaultValue: "Snow App Built-in AI Channel" })
            )
          )
        ),
        settings.engine === "free" ? h(
          React.Fragment,
          null,
          h(
            "div",
            { className: "snow-tr-field" },
            h(
              "label",
              { className: "snow-tr-label" },
              api.t("settings.engine.prefer", { defaultValue: "Preferred Free Transport" })
            ),
            h(
              "select",
              {
                className: "snow-tr-select",
                value: settings.preferredFree,
                onChange: (e) => updateSettings({
                  preferredFree: e.target.value === "edge" ? "edge" : "google-gtx"
                })
              },
              h(
                "option",
                { value: "google-gtx" },
                api.t("settings.engine.prefer.gtx", { defaultValue: "Google GTX first" })
              ),
              h(
                "option",
                { value: "edge" },
                api.t("settings.engine.prefer.edge", { defaultValue: "Microsoft Edge first" })
              )
            )
          ),
          h(
            "details",
            { className: "snow-tr-details" },
            h(
              "summary",
              { className: "snow-tr-details-summary" },
              api.t("settings.engine.advanced", {
                defaultValue: "Advanced: Optional Custom Google translateHtml"
              })
            ),
            h(
              "div",
              { className: "snow-tr-details-body" },
              h(
                "div",
                { className: "snow-tr-field" },
                h(
                  "label",
                  { className: "snow-tr-label" },
                  api.t("settings.engine.googleHtmlUrl", {
                    defaultValue: "Endpoint URL"
                  })
                ),
                h("input", {
                  className: "snow-tr-input",
                  type: "text",
                  value: settings.customGoogleHtmlUrl,
                  placeholder: "https://...",
                  onInput: (e) => updateSettings({ customGoogleHtmlUrl: e.target.value })
                })
              ),
              h(
                "div",
                { className: "snow-tr-field" },
                h(
                  "label",
                  { className: "snow-tr-label" },
                  api.t("settings.engine.googleHtmlKey", {
                    defaultValue: "API Key"
                  })
                ),
                h("input", {
                  className: "snow-tr-input",
                  type: "password",
                  value: settings.customGoogleHtmlKey,
                  onInput: (e) => updateSettings({ customGoogleHtmlKey: e.target.value })
                })
              )
            )
          )
        ) : h(
          React.Fragment,
          null,
          !hostAiReady ? h(
            "div",
            { className: "snow-tr-error" },
            api.t("settings.ai.hostUnavailable", {
              defaultValue: "Host AI completion API unavailable; please restart the updated Snow App build."
            })
          ) : null,
          h(
            "div",
            { className: "snow-tr-field" },
            h(
              "label",
              { className: "snow-tr-label" },
              api.t("settings.ai.profile", { defaultValue: "Snow App API Channel" })
            ),
            h(
              "select",
              {
                className: "snow-tr-select",
                value: settings.aiProfile,
                onChange: (e) => updateSettings({ aiProfile: e.target.value, aiModel: "" })
              },
              h(
                "option",
                { value: "" },
                api.t("settings.ai.followActive", {
                  defaultValue: "Follow Active App Channel"
                })
              ),
              profiles.map(
                (p) => h(
                  "option",
                  { key: p.profileName, value: p.profileName },
                  p.isActive ? `${p.displayName} (Active)` : p.displayName
                )
              )
            )
          ),
          h(
            "div",
            { className: "snow-tr-field" },
            h(
              "div",
              { className: "snow-tr-output-head" },
              h(
                "label",
                { className: "snow-tr-label" },
                api.t("settings.ai.model", { defaultValue: "Model" })
              ),
              h(
                "button",
                {
                  type: "button",
                  className: "snow-tr-mini-btn",
                  disabled: loadingModels || !effectiveProfileName,
                  onClick: () => void refreshModels(effectiveProfileName)
                },
                loadingModels ? "…" : api.t("settings.ai.refreshModels", { defaultValue: "Refresh" })
              )
            ),
            h(
              "select",
              {
                className: "snow-tr-select",
                value: settings.aiModel,
                onChange: (e) => updateSettings({ aiModel: e.target.value })
              },
              h(
                "option",
                { value: "" },
                api.t("settings.ai.followModel", {
                  defaultValue: "Follow Channel Default Model"
                })
              ),
              channelModels.map((m) => h("option", { key: m, value: m }, m))
            )
          ),
          h(
            "div",
            { className: "snow-tr-field" },
            h(
              "label",
              { className: "snow-tr-label" },
              api.t("settings.ai.customPrompt", { defaultValue: "Extra Prompt (Optional)" })
            ),
            h("input", {
              className: "snow-tr-input",
              type: "text",
              value: settings.aiCustomPrompt,
              onInput: (e) => updateSettings({ aiCustomPrompt: e.target.value })
            })
          )
        )
      ),
      h(
        "section",
        { className: "snow-tr-section" },
        h(
          "h4",
          { className: "snow-tr-section-title" },
          api.t("settings.cache", { defaultValue: "Cache & Status" })
        ),
        h(
          "div",
          { className: "snow-tr-stats-row" },
          h(
            "span",
            null,
            api.t("settings.cacheEntries", {
              defaultValue: "Cached entries: {{count}}",
              values: { count: stats.cacheEntries }
            })
          ),
          h(
            "span",
            null,
            api.t("settings.preferredTransport", {
              defaultValue: "Sticky transport: {{name}}",
              values: { name: stats.stickyTransport }
            })
          )
        ),
        h(
          "button",
          {
            type: "button",
            className: "snow-tr-btn",
            onClick: () => void handleClearCache()
          },
          api.t("settings.clearCache", { defaultValue: "Clear Cache" })
        )
      )
    )
  );
}

// src/surfaces/chatInputDraft.ts
var cancelled = () => new DOMException("Translation cancelled", "AbortError");
var checkActive = (signal) => {
  if (signal.aborted) throw cancelled();
};
var isAbort = (error) => error?.name === "AbortError";
async function translateDraft(context) {
  const { api, signal, onStatus } = context;
  onStatus("");
  checkActive(signal);
  if (!api.write?.run) {
    return {
      details: {
        originalText: "",
        warnings: ["chatInput write API unavailable"]
      }
    };
  }
  const settings = await loadSettings(api);
  checkActive(signal);
  const captured = await api.write.run("chatInput.captureDraft");
  checkActive(signal);
  const draftToken = String(captured?.data?.draftToken ?? "");
  const text = String(captured?.data?.text ?? "");
  if (!captured.ok || !draftToken || !text.trim()) {
    return {};
  }
  const target = shouldSkipTranslation(text, settings.draftTargetLang) ? settings.targetLang : settings.draftTargetLang;
  const runSettings = { ...settings, targetLang: target };
  let res;
  try {
    if (settings.engine === "free" && window.__snowTranslatorBridge) {
      res = await window.__snowTranslatorBridge.translate(text, runSettings);
    } else {
      const engine = createTranslationEngine(api);
      res = await engine.translate({
        text,
        settings: runSettings,
        kind: "general"
      });
    }
  } catch (error) {
    if (signal.aborted || isAbort(error)) throw cancelled();
    return {
      details: {
        originalText: text,
        warnings: [error instanceof Error ? error.message : String(error)]
      }
    };
  }
  checkActive(signal);
  if (!res.ok || !res.text.trim()) {
    return {
      details: {
        originalText: text,
        warnings: res.error ? [res.error] : []
      }
    };
  }
  if (res.text === text) {
    return { preview: res.text, details: { originalText: text } };
  }
  const applied = await api.write.run("chatInput.applyDraft", {
    draftToken,
    text: res.text
  });
  checkActive(signal);
  const restoreToken = String(applied?.data?.restoreToken ?? "");
  if (!applied.ok || !restoreToken) {
    return { preview: res.text, details: { originalText: text } };
  }
  let restored = false;
  return {
    preview: res.text,
    details: { originalText: text },
    undo: async () => {
      checkActive(signal);
      if (restored) throw new Error("");
      restored = true;
      const response = await api.write.run("chatInput.restoreDraft", {
        restoreToken
      });
      if (!response.ok) throw new Error("");
    }
  };
}

// src/index.ts
function Panel({ api }) {
  bindReact(api.ui.React);
  return h(TranslatorPanel, { api });
}
export {
  Panel as default,
  translateDraft
};
