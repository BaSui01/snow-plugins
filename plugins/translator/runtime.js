// Generated from src/ by scripts/build.mjs — edit the TypeScript sources, not this file.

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
function resolveSurfaceDisplayMode(settings, surfaceMode) {
  return surfaceMode === "inherit" ? settings.displayMode : surfaceMode;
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

// src/markdown.ts
function renderInlineMarkdown(container, text) {
  const tokenRe = /(`[^`\n]+`)|(\[([^\]\n]+)\]\((https?:\/\/[^\s)]+)\))|(\*\*([^*\n]+)\*\*)|(\*([^*\n]+)\*)/g;
  let lastIndex = 0;
  for (const match of text.matchAll(tokenRe)) {
    const index = match.index ?? 0;
    if (index > lastIndex) {
      container.append(document.createTextNode(text.slice(lastIndex, index)));
    }
    if (match[1]) {
      const code = document.createElement("code");
      code.className = "snow-tr-inline-code";
      code.textContent = match[1].slice(1, -1);
      container.append(code);
    } else if (match[2] && match[3] && match[4]) {
      const link = document.createElement("a");
      link.className = "snow-tr-link";
      link.href = match[4];
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.textContent = match[3];
      container.append(link);
    } else if (match[5] && match[6]) {
      const strong = document.createElement("strong");
      strong.textContent = match[6];
      container.append(strong);
    } else if (match[7] && match[8]) {
      const em = document.createElement("em");
      em.textContent = match[8];
      container.append(em);
    }
    lastIndex = index + match[0].length;
  }
  if (lastIndex < text.length) {
    container.append(document.createTextNode(text.slice(lastIndex)));
  }
}
function renderSafeMarkdown(container, markdown) {
  container.replaceChildren();
  const lines = String(markdown ?? "").replace(/\r\n/g, "\n").split("\n");
  let i = 0;
  let listEl = null;
  let listKind = null;
  const flushList = () => {
    listEl = null;
    listKind = null;
  };
  while (i < lines.length) {
    const line = lines[i] ?? "";
    const fenceMatch = /^([ \t]*)(`{3,}|~{3,})([^\n]*)$/.exec(line);
    if (fenceMatch) {
      flushList();
      const fenceToken = fenceMatch[2] ?? "```";
      const fenceChar = fenceToken[0] ?? "`";
      const fenceLen = fenceToken.length;
      const closeRe = new RegExp(`^[ \\t]*${fenceChar}{${fenceLen},}[ \\t]*$`);
      const codeLines = [];
      i += 1;
      while (i < lines.length) {
        const current = lines[i] ?? "";
        if (closeRe.test(current)) {
          i += 1;
          break;
        }
        codeLines.push(current);
        i += 1;
      }
      const pre = document.createElement("pre");
      pre.className = "snow-tr-pre";
      const code = document.createElement("code");
      code.textContent = codeLines.join("\n");
      pre.append(code);
      container.append(pre);
      continue;
    }
    if (!line.trim()) {
      flushList();
      i += 1;
      continue;
    }
    const headingMatch = /^(#{1,6})\s+(.*)$/.exec(line);
    if (headingMatch) {
      flushList();
      const level = Math.min(6, headingMatch[1].length);
      const heading = document.createElement(`h${level}`);
      heading.className = `snow-tr-h snow-tr-h${level}`;
      renderInlineMarkdown(heading, headingMatch[2] ?? "");
      container.append(heading);
      i += 1;
      continue;
    }
    if (/^[ \t]*(?:(?:\*[ \t]*){3,}|(?:-[ \t]*){3,}|(?:_[ \t]*){3,})$/.test(line)) {
      flushList();
      const hr = document.createElement("hr");
      hr.className = "snow-tr-hr";
      container.append(hr);
      i += 1;
      continue;
    }
    const quoteMatch = /^>\s?(.*)$/.exec(line);
    if (quoteMatch) {
      flushList();
      const quote = document.createElement("blockquote");
      quote.className = "snow-tr-quote";
      renderInlineMarkdown(quote, quoteMatch[1] ?? "");
      container.append(quote);
      i += 1;
      continue;
    }
    const ulMatch = /^[ \t]*[-*+]\s+(.*)$/.exec(line);
    if (ulMatch) {
      if (listKind !== "ul" || !listEl) {
        listEl = document.createElement("ul");
        listEl.className = "snow-tr-ul";
        listKind = "ul";
        container.append(listEl);
      }
      const li = document.createElement("li");
      renderInlineMarkdown(li, ulMatch[1] ?? "");
      listEl.append(li);
      i += 1;
      continue;
    }
    const olMatch = /^[ \t]*\d+[.)]\s+(.*)$/.exec(line);
    if (olMatch) {
      if (listKind !== "ol" || !listEl) {
        listEl = document.createElement("ol");
        listEl.className = "snow-tr-ol";
        listKind = "ol";
        container.append(listEl);
      }
      const li = document.createElement("li");
      renderInlineMarkdown(li, olMatch[1] ?? "");
      listEl.append(li);
      i += 1;
      continue;
    }
    flushList();
    const paraLines = [line];
    i += 1;
    while (i < lines.length) {
      const next = lines[i] ?? "";
      if (!next.trim() || /^(#{1,6}\s|>\s?|[ \t]*[-*+]\s+|[ \t]*\d+[.)]\s+|[ \t]*(?:`{3,}|~{3,}))/.test(next)) {
        break;
      }
      paraLines.push(next);
      i += 1;
    }
    const p = document.createElement("p");
    p.className = "snow-tr-p";
    renderInlineMarkdown(p, paraLines.join("\n"));
    container.append(p);
  }
}
function serializeInlineNode(node) {
  if (node.nodeType === Node.TEXT_NODE) {
    return node.textContent ?? "";
  }
  if (!(node instanceof HTMLElement)) return "";
  if (node.hasAttribute("data-snow-tr")) return "";
  const tag = node.tagName.toLowerCase();
  if (tag === "br") return "\n";
  if (tag === "code") {
    const txt = node.textContent ?? "";
    const fence = txt.includes("`") ? "``" : "`";
    return `${fence}${txt}${fence}`;
  }
  if (tag === "strong" || tag === "b") {
    return `**${Array.from(node.childNodes).map(serializeInlineNode).join("")}**`;
  }
  if (tag === "em" || tag === "i") {
    return `*${Array.from(node.childNodes).map(serializeInlineNode).join("")}*`;
  }
  if (tag === "a") {
    const href = node.getAttribute("href") ?? "";
    const label = Array.from(node.childNodes).map(serializeInlineNode).join("");
    return /^https?:\/\//i.test(href) ? `[${label}](${href})` : label;
  }
  return Array.from(node.childNodes).map(serializeInlineNode).join("");
}
function serializeBlockNode(node) {
  if (node.nodeType === Node.TEXT_NODE) {
    return node.textContent ?? "";
  }
  if (!(node instanceof HTMLElement)) return "";
  if (node.hasAttribute("data-snow-tr") || node.hasAttribute("data-snow-tr-control")) {
    return "";
  }
  const tag = node.tagName.toLowerCase();
  if (tag === "pre") {
    const codeText = (node.querySelector("code")?.textContent ?? node.textContent ?? "").replace(/\n+$/, "");
    return `
\`\`\`
${codeText}
\`\`\`

`;
  }
  if (/^h[1-6]$/.test(tag)) {
    const level = Number(tag[1]);
    return `${"#".repeat(level)} ${Array.from(node.childNodes).map(serializeInlineNode).join("").trim()}

`;
  }
  if (tag === "blockquote") {
    const inner = Array.from(node.childNodes).map(serializeBlockNode).join("").trim();
    return inner.split("\n").map((line) => `> ${line}`).join("\n") + "\n\n";
  }
  if (tag === "ul" || tag === "ol") {
    const items = Array.from(node.children).filter((child) => child.tagName.toLowerCase() === "li").map((li, idx) => {
      const prefix = tag === "ol" ? `${idx + 1}. ` : "- ";
      return `${prefix}${Array.from(li.childNodes).map(serializeInlineNode).join("").trim()}`;
    });
    return `${items.join("\n")}

`;
  }
  if (tag === "p") {
    return `${Array.from(node.childNodes).map(serializeInlineNode).join("").trim()}

`;
  }
  if (tag === "hr") {
    return "---\n\n";
  }
  return Array.from(node.childNodes).map(serializeBlockNode).join("");
}
function extractDomMarkdown(root) {
  const raw = Array.from(root.childNodes).map(serializeBlockNode).join("");
  return raw.replace(/\n{3,}/g, "\n\n").trim();
}

// src/surfaces/assistantMessages.ts
function createAssistantMessagesSurface(api, engine) {
  const states = /* @__PURE__ */ new WeakMap();
  let lastSettingMode = null;
  const getState = (msgEl) => {
    let st = states.get(msgEl);
    if (!st) {
      st = {
        mode: null,
        translated: "",
        transport: "",
        lastKey: "",
        loading: false,
        error: ""
      };
      states.set(msgEl, st);
    }
    return st;
  };
  const renderBlock = (msgEl, settings) => {
    const st = getState(msgEl);
    const summaryEl = msgEl.querySelector(".ai-message-summary");
    if (!summaryEl) return;
    const settingMode = resolveSurfaceDisplayMode(settings, settings.assistantDisplayMode);
    const activeMode = st.mode ?? (st.translated ? settingMode : "original");
    if (activeMode === "replace" && st.translated && !st.error) {
      summaryEl.setAttribute("data-snow-tr-hidden", "true");
    } else {
      summaryEl.removeAttribute("data-snow-tr-hidden");
    }
    let container = msgEl.querySelector(".snow-tr-message-block");
    if (activeMode === "original" || !st.translated && !st.loading && !st.error) {
      container?.remove();
      return;
    }
    if (!container) {
      container = document.createElement("div");
      container.className = "snow-tr-message-block";
      container.setAttribute("data-snow-tr", "message");
      summaryEl.insertAdjacentElement("afterend", container);
    }
    container.replaceChildren();
    const header = document.createElement("div");
    header.className = "snow-tr-block-header";
    const title = document.createElement("span");
    title.textContent = st.loading ? api.t("inline.translating", { defaultValue: "Translating..." }) : st.transport ? `${api.t("inline.replace", { defaultValue: "Translated" })} · ${st.transport}` : api.t("inline.replace", { defaultValue: "Translated" });
    header.append(title);
    const actions = document.createElement("span");
    actions.className = "snow-tr-block-actions";
    if (!st.loading && st.translated) {
      const modeBtn = document.createElement("button");
      modeBtn.type = "button";
      modeBtn.className = "snow-tr-mini-btn";
      modeBtn.textContent = activeMode === "bilingual" ? api.t("inline.replace", { defaultValue: "Translated" }) : api.t("inline.bilingual", { defaultValue: "Bilingual" });
      modeBtn.onclick = () => {
        st.mode = activeMode === "bilingual" ? "replace" : "bilingual";
        renderBlock(msgEl, settings);
      };
      actions.append(modeBtn);
    }
    const hideBtn = document.createElement("button");
    hideBtn.type = "button";
    hideBtn.className = "snow-tr-mini-btn";
    hideBtn.textContent = api.t("inline.hide", { defaultValue: "Hide" });
    hideBtn.onclick = () => {
      st.mode = "original";
      renderBlock(msgEl, settings);
    };
    actions.append(hideBtn);
    header.append(actions);
    container.append(header);
    if (st.error) {
      const err = document.createElement("div");
      err.className = "snow-tr-error";
      err.textContent = st.error;
      container.append(err);
      return;
    }
    if (st.translated) {
      const body = document.createElement("div");
      body.className = "snow-tr-md-body";
      renderSafeMarkdown(body, st.translated);
      container.append(body);
    }
  };
  const translateMessage = async (msgEl, settings) => {
    const summaryEl = msgEl.querySelector(".ai-message-summary");
    if (!summaryEl) return;
    const source = extractDomMarkdown(summaryEl);
    if (!source || shouldSkipTranslation(source, settings.targetLang)) return;
    const st = getState(msgEl);
    const settingMode = resolveSurfaceDisplayMode(settings, settings.assistantDisplayMode);
    const key = `${settings.engine}|${settings.targetLang}|${source}`;
    if (st.lastKey === key && st.translated) {
      st.mode = st.mode === "original" ? settingMode : st.mode ?? settingMode;
      renderBlock(msgEl, settings);
      return;
    }
    st.loading = true;
    st.error = "";
    st.mode = settingMode;
    renderBlock(msgEl, settings);
    const res = await engine.translate({ text: source, settings, kind: "general" });
    if (!msgEl.isConnected) return;
    st.loading = false;
    if (res.ok && !res.skipped) {
      st.lastKey = key;
      st.translated = res.text;
      st.transport = res.transport;
      st.error = "";
    } else if (!res.ok) {
      st.error = res.error || "Translation failed";
    }
    renderBlock(msgEl, settings);
  };
  const scan = (settings) => {
    if (!settings.enabled || !settings.assistantEnabled) {
      cleanup();
      return;
    }
    const nextSettingMode = resolveSurfaceDisplayMode(settings, settings.assistantDisplayMode);
    const modeChanged = lastSettingMode !== null && lastSettingMode !== nextSettingMode;
    lastSettingMode = nextSettingMode;
    document.querySelectorAll(
      '[data-snow-anchor="chat.message"][data-snow-message-role="assistant"]'
    ).forEach((msgEl) => {
      const st = getState(msgEl);
      if (modeChanged && st.translated && st.mode !== "original") {
        st.mode = nextSettingMode;
        renderBlock(msgEl, settings);
      }
      const slot = msgEl.querySelector('[data-snow-slot="chat.message.actions"]');
      if (slot) {
        let btn = slot.querySelector(".snow-tr-msg-btn");
        if (!btn) {
          btn = document.createElement("button");
          btn.type = "button";
          btn.className = "snow-tr-msg-btn";
          btn.setAttribute("data-snow-tr-control", "message");
          btn.textContent = "译";
          slot.append(btn);
        }
        btn.title = api.t("inline.translate", { defaultValue: "Translate" });
        btn.onclick = (e) => {
          e.preventDefault();
          e.stopPropagation();
          const st2 = getState(msgEl);
          if (st2.translated && st2.mode !== "original") {
            st2.mode = "original";
            renderBlock(msgEl, settings);
          } else {
            void translateMessage(msgEl, settings);
          }
        };
      }
      if (settings.assistantAuto && !st.translated && !st.loading && st.mode !== "original" && !msgEl.querySelector(".thinking-block-title--shimmer")) {
        void translateMessage(msgEl, settings);
      }
    });
  };
  const cleanup = () => {
    document.querySelectorAll('[data-snow-tr="message"]').forEach((el) => el.remove());
    document.querySelectorAll('[data-snow-tr-control="message"]').forEach((el) => el.remove());
    document.querySelectorAll(".ai-message-summary[data-snow-tr-hidden]").forEach((el) => el.removeAttribute("data-snow-tr-hidden"));
  };
  return { scan, cleanup };
}

// src/surfaces/chatWidgets.ts
var WIDGET_SELECTORS = [
  ".tool-call-user-question-heading > strong",
  ".tool-call-user-question-option > span",
  ".auqg-tab-label",
  ".ai-error-notice-summary",
  ".ai-error-notice-detail-text"
].join(", ");
function createChatWidgetsSurface(engine) {
  let batchTimer = null;
  let latestSettings = null;
  const pendingEls = /* @__PURE__ */ new Set();
  const applyVisibility = (el, mode) => {
    const trSpan = el.nextElementSibling;
    const isOwned = trSpan instanceof HTMLElement && trSpan.getAttribute("data-snow-tr") === "widget";
    if (mode === "replace" && isOwned) {
      el.setAttribute("data-snow-tr-hidden", "true");
    } else {
      el.removeAttribute("data-snow-tr-hidden");
    }
  };
  const applyTranslation = (el, original, translated, mode) => {
    if (!translated || translated === original) return;
    const next = el.nextElementSibling;
    let trSpan;
    if (next instanceof HTMLElement && next.getAttribute("data-snow-tr") === "widget") {
      trSpan = next;
    } else {
      trSpan = document.createElement("span");
      trSpan.className = "snow-tr-widget-text";
      trSpan.setAttribute("data-snow-tr", "widget");
      el.insertAdjacentElement("afterend", trSpan);
    }
    trSpan.textContent = translated;
    trSpan.title = original;
    applyVisibility(el, mode);
  };
  const flushBatch = () => {
    batchTimer = null;
    const settings = latestSettings;
    if (!settings || !settings.enabled || !settings.widgetsEnabled || !settings.widgetsAuto) {
      pendingEls.clear();
      return;
    }
    const mode = resolveSurfaceDisplayMode(settings, settings.widgetsDisplayMode);
    const items = [...pendingEls].filter((el) => el.isConnected);
    pendingEls.clear();
    if (items.length === 0) return;
    const todo = [];
    for (const el of items) {
      const original = (el.textContent ?? "").trim();
      if (!original || shouldSkipTranslation(original, settings.targetLang)) continue;
      const key = `${settings.engine}|${settings.targetLang}|${original}`;
      const next = el.nextElementSibling;
      if (el.getAttribute("data-snow-tr-key") === key && next instanceof HTMLElement && next.getAttribute("data-snow-tr") === "widget") {
        applyVisibility(el, mode);
        continue;
      }
      todo.push({ el, original, key });
    }
    if (todo.length === 0) return;
    void engine.translateBatch({
      texts: todo.map((t) => t.original),
      settings,
      kind: "general"
    }).then((res) => {
      const liveSettings = latestSettings;
      if (!liveSettings || !liveSettings.enabled || !liveSettings.widgetsEnabled || !liveSettings.widgetsAuto) {
        return;
      }
      const liveMode = resolveSurfaceDisplayMode(
        liveSettings,
        liveSettings.widgetsDisplayMode
      );
      for (let i = 0; i < todo.length; i++) {
        const item = todo[i];
        const out = res.results[i];
        if (!item.el.isConnected || !out || out.skipped) continue;
        item.el.setAttribute("data-snow-tr-key", item.key);
        applyTranslation(item.el, item.original, out.text, liveMode);
      }
    }).catch(() => void 0);
  };
  const scan = (settings) => {
    latestSettings = settings;
    if (!settings.enabled || !settings.widgetsEnabled) {
      cleanup();
      return;
    }
    const mode = resolveSurfaceDisplayMode(settings, settings.widgetsDisplayMode);
    const elements = document.querySelectorAll(WIDGET_SELECTORS);
    elements.forEach((el) => {
      applyVisibility(el, mode);
      if (settings.widgetsAuto) {
        pendingEls.add(el);
      }
    });
    if (settings.widgetsAuto && pendingEls.size > 0 && batchTimer === null) {
      batchTimer = window.setTimeout(flushBatch, 80);
    }
  };
  const cleanup = () => {
    if (batchTimer !== null) {
      window.clearTimeout(batchTimer);
      batchTimer = null;
    }
    pendingEls.clear();
    document.querySelectorAll('[data-snow-tr="widget"]').forEach((el) => el.remove());
    document.querySelectorAll(WIDGET_SELECTORS).forEach((el) => {
      el.removeAttribute("data-snow-tr-hidden");
      el.removeAttribute("data-snow-tr-key");
    });
  };
  return { scan, cleanup };
}

// src/surfaces/gitGraph.ts
function extractTooltipBodyText(bodyEl) {
  const blocks = [];
  for (const child of Array.from(bodyEl.children)) {
    const tag = child.tagName.toLowerCase();
    if (tag === "ul" || tag === "ol") {
      const items = Array.from(child.children).filter((li) => li.tagName.toLowerCase() === "li").map((li) => `- ${(li.textContent ?? "").replace(/\s+/g, " ").trim()}`).filter((line) => line.length > 2);
      if (items.length > 0) blocks.push(items.join("\n"));
    } else {
      const text = (child.textContent ?? "").replace(/\s+/g, " ").trim();
      if (text) blocks.push(text);
    }
  }
  if (blocks.length > 0) return blocks.join("\n\n");
  return (bodyEl.textContent ?? "").replace(/\s+/g, " ").trim();
}
function createGitGraphSurface(api, engine) {
  let modeOverride = null;
  let lastSettingSignature = "";
  let batchTimer = null;
  const queuedRows = /* @__PURE__ */ new Set();
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting && entry.target instanceof HTMLElement) {
          queuedRows.add(entry.target);
        }
      }
      scheduleBatch();
    },
    { rootMargin: "160px 0px" }
  );
  let latestSettings = null;
  const getSettingMode = (settings) => {
    if (!settings.enabled || !settings.gitEnabled || !settings.gitAuto) return "off";
    return resolveSurfaceDisplayMode(settings, settings.gitDisplayMode);
  };
  const getEffectiveMode = (settings) => {
    if (!settings.enabled || !settings.gitEnabled) return "off";
    return modeOverride ?? getSettingMode(settings);
  };
  const renderToolbarToggle = (settings) => {
    const slot = document.querySelector('[data-snow-slot="git.graph.actions"]');
    if (!slot) return;
    if (!settings.enabled || !settings.gitEnabled) {
      slot.querySelector('[data-snow-tr-control="git"]')?.remove();
      return;
    }
    let btn = slot.querySelector(".snow-tr-chip-btn");
    if (!btn) {
      btn = document.createElement("button");
      btn.type = "button";
      btn.className = "snow-tr-chip-btn";
      btn.setAttribute("data-snow-tr-control", "git");
      slot.append(btn);
    }
    const mode = getEffectiveMode(settings);
    btn.classList.toggle("is-active", mode !== "off");
    btn.textContent = mode === "replace" ? api.t("inline.gitModeReplace", { defaultValue: "Translated" }) : mode === "bilingual" ? api.t("inline.gitModeBilingual", { defaultValue: "Bilingual" }) : api.t("inline.gitModeOff", { defaultValue: "Original" });
    btn.onclick = (e) => {
      e.preventDefault();
      e.stopPropagation();
      const current = getEffectiveMode(settings);
      modeOverride = current === "replace" ? "bilingual" : current === "bilingual" ? "off" : "replace";
      if (modeOverride === "off") {
        clearRendered();
      }
      if (latestSettings) scan(latestSettings);
    };
  };
  const applyRowVisibility = (row, mode) => {
    const msgEl = row.querySelector(".git-graph-message");
    const trSpan = row.querySelector(".snow-tr-git-subject");
    if (!msgEl) return;
    if (mode === "replace" && trSpan) {
      msgEl.setAttribute("data-snow-tr-hidden", "true");
    } else {
      msgEl.removeAttribute("data-snow-tr-hidden");
    }
  };
  const applyRowTranslation = (row, translated, mode) => {
    const msgEl = row.querySelector(".git-graph-message");
    if (!msgEl) return;
    const orig = msgEl.getAttribute("data-snow-commit-subject") ?? msgEl.textContent ?? "";
    if (!translated || translated === orig) return;
    let trSpan = row.querySelector(".snow-tr-git-subject");
    if (!trSpan) {
      trSpan = document.createElement("span");
      trSpan.className = "snow-tr-git-subject";
      trSpan.setAttribute("data-snow-tr", "git-subject");
      msgEl.insertAdjacentElement("afterend", trSpan);
    }
    trSpan.textContent = translated;
    trSpan.title = orig;
    applyRowVisibility(row, mode);
  };
  const scheduleBatch = () => {
    if (batchTimer !== null) return;
    batchTimer = window.setTimeout(() => {
      batchTimer = null;
      const settings = latestSettings;
      if (!settings) {
        queuedRows.clear();
        return;
      }
      const mode = getEffectiveMode(settings);
      if (mode === "off") {
        queuedRows.clear();
        return;
      }
      const rows = [...queuedRows].filter((row) => row.isConnected);
      queuedRows.clear();
      if (rows.length === 0) return;
      const todo = [];
      for (const row of rows) {
        const msgEl = row.querySelector(".git-graph-message");
        if (!msgEl) continue;
        const subject = (msgEl.getAttribute("data-snow-commit-subject") ?? msgEl.textContent ?? "").trim();
        if (!subject || shouldSkipTranslation(subject, settings.targetLang)) continue;
        const key = `${settings.engine}|${settings.targetLang}|${settings.gitPreservePrefix ? 1 : 0}|${subject}`;
        const existingSpan = row.querySelector(".snow-tr-git-subject");
        if (row.getAttribute("data-snow-tr-key") === key && existingSpan) {
          applyRowVisibility(row, mode);
          continue;
        }
        todo.push({ row, subject, key });
      }
      if (todo.length === 0) return;
      void engine.translateCommitSubjects(
        todo.map((item) => item.subject),
        settings
      ).then((translatedList) => {
        const liveMode = latestSettings ? getEffectiveMode(latestSettings) : mode;
        if (liveMode === "off") return;
        for (let i = 0; i < todo.length; i++) {
          const item = todo[i];
          const text = translatedList[i] ?? "";
          if (!item.row.isConnected || !text) continue;
          item.row.setAttribute("data-snow-tr-key", item.key);
          applyRowTranslation(item.row, text, liveMode);
        }
      }).catch(() => void 0);
    }, 90);
  };
  const translateDetailsAndTooltips = (settings, mode) => {
    if (mode === "off") return;
    document.querySelectorAll('[data-snow-commit-body="true"]').forEach((bodyEl) => {
      const raw = (bodyEl.textContent ?? "").trim();
      if (!raw || shouldSkipTranslation(raw, settings.targetLang)) return;
      const key = `${settings.engine}|${settings.targetLang}|${raw}`;
      const parent = bodyEl.parentElement;
      if (!parent) return;
      let trBody = parent.querySelector(".snow-tr-git-body");
      if (bodyEl.getAttribute("data-snow-tr-key") === key && trBody) {
        if (mode === "replace") {
          bodyEl.setAttribute("data-snow-tr-hidden", "true");
        } else {
          bodyEl.removeAttribute("data-snow-tr-hidden");
        }
        return;
      }
      bodyEl.setAttribute("data-snow-tr-key", key);
      void engine.translate({ text: raw, settings, kind: "git" }).then((res) => {
        const liveMode = latestSettings ? getEffectiveMode(latestSettings) : mode;
        if (!bodyEl.isConnected || !res.ok || res.skipped || liveMode === "off") return;
        if (!trBody || !trBody.isConnected) {
          trBody = document.createElement("div");
          trBody.className = "snow-tr-git-body";
          trBody.setAttribute("data-snow-tr", "git-body");
          bodyEl.insertAdjacentElement("afterend", trBody);
        }
        trBody.textContent = res.text;
        if (liveMode === "replace") {
          bodyEl.setAttribute("data-snow-tr-hidden", "true");
        } else {
          bodyEl.removeAttribute("data-snow-tr-hidden");
        }
      });
    });
    document.querySelectorAll("[data-snow-commit-tooltip-hash]").forEach((tooltip) => {
      const subjectEl = tooltip.querySelector(".git-graph-tooltip-subject");
      if (subjectEl) {
        const subject = (subjectEl.textContent ?? "").trim();
        const key = `${settings.engine}|${settings.targetLang}|${settings.gitPreservePrefix ? 1 : 0}|${subject}`;
        if (subject && !shouldSkipTranslation(subject, settings.targetLang)) {
          const existing = tooltip.querySelector(".snow-tr-git-tooltip-subject");
          if (subjectEl.getAttribute("data-snow-tr-key") === key && existing) {
            if (mode === "replace") {
              subjectEl.setAttribute("data-snow-tr-hidden", "true");
            } else {
              subjectEl.removeAttribute("data-snow-tr-hidden");
            }
          } else {
            subjectEl.setAttribute("data-snow-tr-key", key);
            void engine.translateCommitSubjects([subject], settings).then(([translated]) => {
              const liveMode = latestSettings ? getEffectiveMode(latestSettings) : mode;
              if (!subjectEl.isConnected || !translated || translated === subject || liveMode === "off") {
                return;
              }
              let trNode = tooltip.querySelector(".snow-tr-git-tooltip-subject");
              if (!trNode) {
                trNode = document.createElement("div");
                trNode.className = "snow-tr-git-tooltip-subject";
                trNode.setAttribute("data-snow-tr", "git-tooltip");
                subjectEl.insertAdjacentElement("afterend", trNode);
              }
              trNode.textContent = translated;
              if (liveMode === "replace") {
                subjectEl.setAttribute("data-snow-tr-hidden", "true");
              } else {
                subjectEl.removeAttribute("data-snow-tr-hidden");
              }
            });
          }
        }
      }
      const bodyEl = tooltip.querySelector(".git-graph-tooltip-body");
      if (bodyEl) {
        const bodyText = extractTooltipBodyText(bodyEl);
        const key = `${settings.engine}|${settings.targetLang}|${bodyText}`;
        if (bodyText && !shouldSkipTranslation(bodyText, settings.targetLang)) {
          const existing = tooltip.querySelector(".snow-tr-git-tooltip-body");
          if (bodyEl.getAttribute("data-snow-tr-key") === key && existing) {
            if (mode === "replace") {
              bodyEl.setAttribute("data-snow-tr-hidden", "true");
            } else {
              bodyEl.removeAttribute("data-snow-tr-hidden");
            }
          } else {
            bodyEl.setAttribute("data-snow-tr-key", key);
            void engine.translate({ text: bodyText, settings, kind: "git" }).then((res) => {
              const liveMode = latestSettings ? getEffectiveMode(latestSettings) : mode;
              if (!bodyEl.isConnected || !res.ok || res.skipped || liveMode === "off") return;
              let trNode = tooltip.querySelector(".snow-tr-git-tooltip-body");
              if (!trNode) {
                trNode = document.createElement("div");
                trNode.className = "snow-tr-git-tooltip-body";
                trNode.setAttribute("data-snow-tr", "git-tooltip");
                bodyEl.insertAdjacentElement("afterend", trNode);
              }
              trNode.textContent = res.text;
              if (liveMode === "replace") {
                bodyEl.setAttribute("data-snow-tr-hidden", "true");
              } else {
                bodyEl.removeAttribute("data-snow-tr-hidden");
              }
            });
          }
        }
      }
    });
  };
  const clearRendered = () => {
    document.querySelectorAll(
      '[data-snow-tr="git-subject"], [data-snow-tr="git-body"], [data-snow-tr="git-tooltip"]'
    ).forEach((el) => el.remove());
    document.querySelectorAll(
      ".git-graph-message[data-snow-tr-hidden], .git-graph-detail-message-body[data-snow-tr-hidden], .git-graph-tooltip-subject[data-snow-tr-hidden], .git-graph-tooltip-body[data-snow-tr-hidden]"
    ).forEach((el) => el.removeAttribute("data-snow-tr-hidden"));
    document.querySelectorAll("[data-snow-commit-hash][data-snow-tr-key], [data-snow-commit-body][data-snow-tr-key], .git-graph-tooltip-subject[data-snow-tr-key], .git-graph-tooltip-body[data-snow-tr-key]").forEach((el) => el.removeAttribute("data-snow-tr-key"));
  };
  const scan = (settings) => {
    const nextSig = `${settings.enabled}|${settings.gitEnabled}|${settings.gitAuto}|${settings.displayMode}|${settings.gitDisplayMode}`;
    if (lastSettingSignature && lastSettingSignature !== nextSig) {
      modeOverride = null;
    }
    lastSettingSignature = nextSig;
    latestSettings = settings;
    renderToolbarToggle(settings);
    const mode = getEffectiveMode(settings);
    if (mode === "off") {
      observer.disconnect();
      clearRendered();
      return;
    }
    document.querySelectorAll("[data-snow-commit-hash]").forEach((row) => {
      applyRowVisibility(row, mode);
      observer.observe(row);
    });
    translateDetailsAndTooltips(settings, mode);
  };
  const cleanup = () => {
    observer.disconnect();
    if (batchTimer !== null) {
      window.clearTimeout(batchTimer);
      batchTimer = null;
    }
    queuedRows.clear();
    clearRendered();
    document.querySelectorAll('[data-snow-tr-control="git"]').forEach((el) => el.remove());
  };
  return { scan, cleanup };
}

// src/surfaces/markdownPreview.ts
function createMarkdownPreviewSurface(api, engine) {
  const states = /* @__PURE__ */ new WeakMap();
  let lastSettingMode = null;
  const getState = (el) => {
    let st = states.get(el);
    if (!st) {
      st = {
        modeOverride: null,
        lastKey: "",
        translated: "",
        loading: false,
        error: "",
        seq: 0
      };
      states.set(el, st);
    }
    return st;
  };
  const effectiveMode = (el, settings) => {
    const st = getState(el);
    return st.modeOverride ?? resolveSurfaceDisplayMode(settings, settings.markdownPreviewDisplayMode);
  };
  const renderPreviewBlock = (el, settings) => {
    const st = getState(el);
    const parent = el.parentElement;
    if (!parent) return;
    const mode = effectiveMode(el, settings);
    if (mode === "replace" && st.translated && !st.error) {
      el.setAttribute("data-snow-tr-hidden", "true");
    } else {
      el.removeAttribute("data-snow-tr-hidden");
    }
    let trBlock = parent.querySelector(".snow-tr-md-preview-block");
    if (mode === "original" || !st.translated && !st.loading && !st.error) {
      trBlock?.remove();
      return;
    }
    if (!trBlock) {
      trBlock = document.createElement("div");
      trBlock.className = "snow-tr-md-preview-block";
      trBlock.setAttribute("data-snow-tr", "md-preview");
      el.insertAdjacentElement("afterend", trBlock);
    }
    trBlock.setAttribute("data-snow-tr-mode", mode);
    trBlock.replaceChildren();
    if (st.loading && !st.translated) {
      const status = document.createElement("div");
      status.className = "snow-tr-status";
      status.textContent = api.t("inline.translating", {
        defaultValue: "Translating..."
      });
      trBlock.append(status);
      return;
    }
    if (st.error) {
      const err = document.createElement("div");
      err.className = "snow-tr-error";
      err.textContent = st.error;
      trBlock.append(err);
      return;
    }
    if (mode === "bilingual") {
      const badge = document.createElement("div");
      badge.className = "snow-tr-divider-label";
      badge.textContent = api.t("inline.bilingual", {
        defaultValue: "Bilingual"
      });
      trBlock.append(badge);
    }
    const mdBody = document.createElement("div");
    mdBody.className = "snow-tr-md-body";
    renderSafeMarkdown(mdBody, st.translated);
    trBlock.append(mdBody);
  };
  const translateNow = async (el, settings) => {
    const source = extractDomMarkdown(el);
    if (!source || shouldSkipTranslation(source, settings.targetLang)) return;
    const st = getState(el);
    const key = `${settings.engine}|${settings.targetLang}|${source}`;
    if (st.lastKey === key && st.translated) {
      renderPreviewBlock(el, settings);
      updateControl(el, settings);
      return;
    }
    const seq = ++st.seq;
    st.loading = true;
    st.error = "";
    renderPreviewBlock(el, settings);
    updateControl(el, settings);
    const res = await engine.translate({ text: source, settings, kind: "general" });
    if (st.seq !== seq || !el.isConnected) return;
    st.loading = false;
    if (res.ok && !res.skipped) {
      st.lastKey = key;
      st.translated = res.text;
      st.error = "";
    } else if (!res.ok) {
      st.error = res.error || "Translation failed";
    }
    renderPreviewBlock(el, settings);
    updateControl(el, settings);
  };
  const updateControl = (el, settings) => {
    const parent = el.parentElement;
    if (!parent) return;
    let bar = parent.querySelector('[data-snow-tr-control="md-preview"]');
    if (!bar) {
      bar = document.createElement("div");
      bar.className = "snow-tr-md-preview-bar";
      bar.setAttribute("data-snow-tr-control", "md-preview");
      const btn2 = document.createElement("button");
      btn2.type = "button";
      btn2.className = "snow-tr-chip-btn";
      bar.append(btn2);
      el.insertAdjacentElement("beforebegin", bar);
    }
    const btn = bar.querySelector("button");
    const st = getState(el);
    const mode = effectiveMode(el, settings);
    if (st.loading) {
      btn.textContent = api.t("inline.translating", {
        defaultValue: "Translating..."
      });
      btn.classList.add("is-loading");
      btn.classList.remove("is-active");
    } else if (st.translated && mode !== "original") {
      btn.classList.remove("is-loading");
      btn.classList.add("is-active");
      btn.textContent = mode === "bilingual" ? api.t("inline.bilingual", { defaultValue: "Bilingual" }) : api.t("inline.replace", { defaultValue: "Translated" });
    } else {
      btn.classList.remove("is-loading", "is-active");
      btn.textContent = api.t("inline.translate", { defaultValue: "Translate" });
    }
    btn.onclick = (e) => {
      e.preventDefault();
      e.stopPropagation();
      const liveSt = getState(el);
      const curMode = effectiveMode(el, settings);
      if (liveSt.translated) {
        if (curMode === "bilingual") liveSt.modeOverride = "replace";
        else if (curMode === "replace") liveSt.modeOverride = "original";
        else liveSt.modeOverride = "bilingual";
        renderPreviewBlock(el, settings);
        updateControl(el, settings);
        return;
      }
      liveSt.modeOverride = resolveSurfaceDisplayMode(
        settings,
        settings.markdownPreviewDisplayMode
      );
      void translateNow(el, settings);
    };
  };
  const scan = (settings) => {
    if (!settings.enabled || !settings.markdownPreviewEnabled) {
      cleanup();
      return;
    }
    const nextMode = resolveSurfaceDisplayMode(
      settings,
      settings.markdownPreviewDisplayMode
    );
    const modeChanged = lastSettingMode !== null && lastSettingMode !== nextMode;
    lastSettingMode = nextMode;
    document.querySelectorAll(".file-viewer-markdown").forEach((el) => {
      const st = getState(el);
      if (modeChanged && st.modeOverride !== "original") {
        st.modeOverride = null;
      }
      updateControl(el, settings);
      if (st.translated) {
        renderPreviewBlock(el, settings);
      }
    });
  };
  const cleanup = () => {
    document.querySelectorAll('[data-snow-tr="md-preview"]').forEach((el) => el.remove());
    document.querySelectorAll('[data-snow-tr-control="md-preview"]').forEach((el) => el.remove());
    document.querySelectorAll(".file-viewer-markdown[data-snow-tr-hidden]").forEach((el) => el.removeAttribute("data-snow-tr-hidden"));
  };
  return { scan, cleanup };
}

// src/surfaces/selection.ts
function createSelectionSurface(api, engine) {
  let latestSettings = null;
  let triggerBtn = null;
  let popover = null;
  let lastSelectionText = "";
  let lastAnchorRect = null;
  let activeSeq = 0;
  const removeTrigger = () => {
    triggerBtn?.remove();
    triggerBtn = null;
  };
  const removePopover = () => {
    popover?.remove();
    popover = null;
  };
  const hideAll = () => {
    removeTrigger();
    removePopover();
  };
  const clampPosition = (left, top, width, height) => {
    const pad = 10;
    const maxLeft = Math.max(pad, window.innerWidth - width - pad);
    const maxTop = Math.max(pad, window.innerHeight - height - pad);
    return {
      left: Math.min(Math.max(pad, left), maxLeft),
      top: Math.min(Math.max(pad, top), maxTop)
    };
  };
  const readActiveSelection = (allowInput) => {
    const active = document.activeElement;
    if (active instanceof HTMLTextAreaElement || active instanceof HTMLInputElement && active.type !== "checkbox" && active.type !== "radio") {
      if (!allowInput) return null;
      const start2 = active.selectionStart ?? 0;
      const end = active.selectionEnd ?? 0;
      const selected = active.value.slice(start2, end).trim();
      if (selected.length < 2 || selected.length > 4e3) return null;
      return { text: selected, rect: active.getBoundingClientRect() };
    }
    const sel = window.getSelection();
    if (!sel || sel.isCollapsed || sel.rangeCount === 0) return null;
    const text = sel.toString().trim();
    if (text.length < 2 || text.length > 4e3) return null;
    const anchorNode = sel.anchorNode;
    const anchorEl = anchorNode instanceof HTMLElement ? anchorNode : anchorNode?.parentElement;
    if (anchorEl?.closest("[data-snow-tr], [data-snow-tr-control]")) {
      return null;
    }
    const range = sel.getRangeAt(0);
    const rect = range.getBoundingClientRect();
    if (rect.width === 0 && rect.height === 0) return null;
    return { text, rect };
  };
  const openPopoverFor = async (text, rect) => {
    const settings = latestSettings;
    if (!settings || !settings.enabled || !settings.selectionEnabled) return;
    removeTrigger();
    removePopover();
    const seq = ++activeSeq;
    const el = document.createElement("div");
    el.className = "snow-tr-selection-popover";
    el.setAttribute("data-snow-tr", "selection-popover");
    popover = el;
    const head = document.createElement("div");
    head.className = "snow-tr-selection-head";
    const title = document.createElement("span");
    title.textContent = api.t("inline.translating", {
      defaultValue: "Translating..."
    });
    const actions = document.createElement("span");
    actions.className = "snow-tr-block-actions";
    const copyBtn = document.createElement("button");
    copyBtn.type = "button";
    copyBtn.className = "snow-tr-mini-btn";
    copyBtn.textContent = api.t("quick.copy", { defaultValue: "Copy" });
    copyBtn.style.display = "none";
    const closeBtn = document.createElement("button");
    closeBtn.type = "button";
    closeBtn.className = "snow-tr-mini-btn";
    closeBtn.textContent = "×";
    closeBtn.onclick = () => removePopover();
    actions.append(copyBtn, closeBtn);
    head.append(title, actions);
    const body = document.createElement("div");
    body.className = "snow-tr-selection-body";
    body.textContent = "…";
    el.append(head, body);
    const pos = clampPosition(rect.left, rect.bottom + 8, 340, 180);
    el.style.left = `${pos.left}px`;
    el.style.top = `${pos.top}px`;
    document.body.append(el);
    const res = await engine.translate({
      text,
      settings,
      kind: "general"
    });
    if (seq !== activeSeq || popover !== el || !el.isConnected) return;
    if (!res.ok) {
      title.textContent = api.t("inline.selectionTitle", {
        defaultValue: "Selection Translation"
      });
      body.className = "snow-tr-error";
      body.textContent = res.error || "Translation failed";
      return;
    }
    title.textContent = res.cached ? `${api.t("inline.selectionTitle", { defaultValue: "Selection Translation" })} · ${api.t("status.cached", { defaultValue: "Cached" })}` : `${api.t("inline.selectionTitle", { defaultValue: "Selection Translation" })} · ${res.transport}`;
    body.textContent = res.text;
    copyBtn.style.display = "";
    copyBtn.onclick = () => {
      void navigator.clipboard.writeText(res.text).then(() => {
        copyBtn.textContent = api.t("quick.copied", { defaultValue: "Copied" });
        window.setTimeout(() => {
          if (copyBtn.isConnected) {
            copyBtn.textContent = api.t("quick.copy", { defaultValue: "Copy" });
          }
        }, 1200);
      });
    };
    const measured = el.getBoundingClientRect();
    const adjusted = clampPosition(
      rect.left,
      rect.bottom + 8,
      measured.width,
      measured.height
    );
    el.style.left = `${adjusted.left}px`;
    el.style.top = `${adjusted.top}px`;
  };
  const onMouseUp = (e) => {
    if (e.target instanceof HTMLElement && e.target.closest(
      '[data-snow-tr="selection-popover"], [data-snow-tr-control="selection"]'
    )) {
      return;
    }
    const settings = latestSettings;
    if (!settings || !settings.enabled || !settings.selectionEnabled) {
      hideAll();
      return;
    }
    window.setTimeout(() => {
      const picked = readActiveSelection(false);
      if (!picked || shouldSkipTranslation(picked.text, settings.targetLang)) {
        removeTrigger();
        return;
      }
      lastSelectionText = picked.text;
      lastAnchorRect = picked.rect;
      removeTrigger();
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "snow-tr-selection-trigger";
      btn.setAttribute("data-snow-tr-control", "selection");
      btn.textContent = "译";
      btn.title = `${api.t("inline.translate", { defaultValue: "Translate" })} (Alt+T)`;
      const pos = clampPosition(picked.rect.right + 4, picked.rect.bottom + 4, 34, 26);
      btn.style.left = `${pos.left}px`;
      btn.style.top = `${pos.top}px`;
      btn.onmousedown = (ev) => {
        ev.preventDefault();
        ev.stopPropagation();
      };
      btn.onclick = (ev) => {
        ev.preventDefault();
        ev.stopPropagation();
        if (lastSelectionText && lastAnchorRect) {
          void openPopoverFor(lastSelectionText, lastAnchorRect);
        }
      };
      triggerBtn = btn;
      document.body.append(btn);
    }, 20);
  };
  const onMouseDown = (e) => {
    if (e.target instanceof HTMLElement && e.target.closest(
      '[data-snow-tr="selection-popover"], [data-snow-tr-control="selection"]'
    )) {
      return;
    }
    removePopover();
  };
  const onKeyDown = (e) => {
    if (e.key === "Escape") {
      hideAll();
      return;
    }
    if (e.altKey && !e.ctrlKey && !e.metaKey && e.key.toLowerCase() === "t") {
      const settings = latestSettings;
      if (!settings || !settings.enabled || !settings.selectionEnabled) return;
      const picked = readActiveSelection(true);
      if (!picked) return;
      e.preventDefault();
      void openPopoverFor(picked.text, picked.rect);
    }
  };
  document.addEventListener("mouseup", onMouseUp, true);
  document.addEventListener("mousedown", onMouseDown, true);
  document.addEventListener("keydown", onKeyDown, true);
  const scan = (settings) => {
    latestSettings = settings;
    if (!settings.enabled || !settings.selectionEnabled) {
      hideAll();
    }
  };
  const cleanup = () => {
    document.removeEventListener("mouseup", onMouseUp, true);
    document.removeEventListener("mousedown", onMouseDown, true);
    document.removeEventListener("keydown", onKeyDown, true);
    hideAll();
  };
  return { scan, cleanup };
}

// src/surfaces/sidebarTitles.ts
function createSidebarTitlesSurface(engine) {
  let latestSettings = null;
  let batchTimer = null;
  const queued = /* @__PURE__ */ new Set();
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting && entry.target instanceof HTMLElement) {
          queued.add(entry.target);
        }
      }
      scheduleBatch();
    },
    { rootMargin: "120px 0px" }
  );
  const getOriginalTitle = (titleEl) => {
    const cached = titleEl.getAttribute("data-snow-tr-orig");
    if (cached !== null) return cached;
    for (const node of Array.from(titleEl.childNodes)) {
      if (node.nodeType === Node.TEXT_NODE) {
        const txt = (node.textContent ?? "").trim();
        if (txt) return txt;
      }
    }
    return (titleEl.textContent ?? "").trim();
  };
  const applyTitleVisibility = (titleEl, settings) => {
    const mode = resolveSurfaceDisplayMode(settings, settings.sidebarDisplayMode);
    const sub = titleEl.parentElement?.querySelector(".snow-tr-sidebar-title");
    if (mode === "replace" && sub) {
      titleEl.setAttribute("data-snow-tr-hidden", "true");
    } else {
      titleEl.removeAttribute("data-snow-tr-hidden");
    }
  };
  const applyTitleTranslation = (titleEl, original, translated, settings) => {
    if (!translated || translated === original) return;
    titleEl.setAttribute("data-snow-tr-orig", original);
    const parent = titleEl.parentElement;
    if (!parent) return;
    let sub = parent.querySelector(".snow-tr-sidebar-title");
    if (!sub) {
      sub = document.createElement("span");
      sub.className = "snow-tr-sidebar-title";
      sub.setAttribute("data-snow-tr", "sidebar-title");
      parent.append(sub);
    }
    sub.textContent = translated;
    sub.title = original;
    applyTitleVisibility(titleEl, settings);
  };
  const flushElements = (elements, settings) => {
    const todo = [];
    for (const el of elements) {
      if (!el.isConnected) continue;
      const original = getOriginalTitle(el);
      if (!original || shouldSkipTranslation(original, settings.targetLang)) continue;
      const key = `${settings.engine}|${settings.targetLang}|${original}`;
      const existing = el.parentElement?.querySelector(".snow-tr-sidebar-title");
      if (el.getAttribute("data-snow-tr-key") === key && existing) {
        applyTitleTranslation(el, original, existing.textContent ?? "", settings);
        continue;
      }
      todo.push({ el, original, key });
    }
    if (todo.length === 0) return;
    void engine.translateBatch({
      texts: todo.map((item) => item.original),
      settings,
      kind: "title"
    }).then((res) => {
      for (let i = 0; i < todo.length; i++) {
        const item = todo[i];
        const out = res.results[i];
        if (!item.el.isConnected || !out || out.skipped) continue;
        item.el.setAttribute("data-snow-tr-key", item.key);
        applyTitleTranslation(item.el, item.original, out.text, settings);
      }
    }).catch(() => void 0);
  };
  const scheduleBatch = () => {
    if (batchTimer !== null) return;
    batchTimer = window.setTimeout(() => {
      batchTimer = null;
      const settings = latestSettings;
      if (!settings || !settings.enabled || !settings.sidebarEnabled || !settings.sidebarAuto) {
        queued.clear();
        return;
      }
      const list = [...queued];
      queued.clear();
      flushElements(list, settings);
    }, 100);
  };
  const scan = (settings) => {
    latestSettings = settings;
    if (!settings.enabled || !settings.sidebarEnabled) {
      observer.disconnect();
      cleanup();
      return;
    }
    document.querySelectorAll('[data-snow-conversation-title="true"]').forEach((el) => {
      applyTitleVisibility(el, settings);
      if (settings.sidebarAuto) observer.observe(el);
    });
    if (!settings.sidebarAuto) {
      observer.disconnect();
    }
  };
  const refreshNow = (settings) => {
    latestSettings = settings;
    if (!settings.enabled || !settings.sidebarEnabled) return;
    const all = Array.from(
      document.querySelectorAll('[data-snow-conversation-title="true"]')
    );
    flushElements(all, settings);
  };
  const cleanup = () => {
    observer.disconnect();
    if (batchTimer !== null) {
      window.clearTimeout(batchTimer);
      batchTimer = null;
    }
    queued.clear();
    document.querySelectorAll('[data-snow-tr="sidebar-title"]').forEach((el) => el.remove());
    document.querySelectorAll('[data-snow-conversation-title="true"]').forEach((el) => {
      el.removeAttribute("data-snow-tr-hidden");
      el.removeAttribute("data-snow-tr-key");
      el.removeAttribute("data-snow-tr-orig");
    });
  };
  return { scan, refreshNow, cleanup };
}

// src/surfaces/thinking.ts
function createThinkingSurface(api, engine) {
  const states = /* @__PURE__ */ new WeakMap();
  const previewTimers = /* @__PURE__ */ new WeakMap();
  const previewSeqs = /* @__PURE__ */ new WeakMap();
  let lastSettingMode = null;
  const getState = (block) => {
    let st = states.get(block);
    if (!st) {
      st = {
        modeOverride: null,
        lastKey: "",
        lastSource: "",
        translated: "",
        loading: false,
        error: "",
        debounceTimer: null,
        seq: 0
      };
      states.set(block, st);
    }
    return st;
  };
  const effectiveMode = (block, settings) => {
    const st = getState(block);
    return st.modeOverride ?? resolveSurfaceDisplayMode(settings, settings.thinkingDisplayMode);
  };
  const applyVisibilityAndRender = (block, settings) => {
    const st = getState(block);
    const body = block.querySelector(".thinking-block-body");
    const contentWrap = block.querySelector(".thinking-block-content");
    let trNode = block.querySelector(".snow-tr-thinking-block");
    const mode = effectiveMode(block, settings);
    if (body) {
      if (mode === "replace" && st.translated && !st.error) {
        body.setAttribute("data-snow-tr-hidden", "true");
      } else {
        body.removeAttribute("data-snow-tr-hidden");
      }
    }
    if (!contentWrap || mode === "original" || !st.translated && !st.loading && !st.error) {
      trNode?.remove();
      return;
    }
    if (!trNode) {
      trNode = document.createElement("div");
      trNode.className = "snow-tr-thinking-block";
      trNode.setAttribute("data-snow-tr", "thinking");
      contentWrap.append(trNode);
    }
    trNode.setAttribute("data-snow-tr-mode", mode);
    if (st.loading && !st.translated) {
      trNode.replaceChildren();
      const status = document.createElement("div");
      status.className = "snow-tr-status";
      status.textContent = api.t("inline.translating", { defaultValue: "Translating..." });
      trNode.append(status);
      return;
    }
    if (st.error) {
      trNode.replaceChildren();
      const err = document.createElement("div");
      err.className = "snow-tr-error";
      err.textContent = st.error;
      trNode.append(err);
      return;
    }
    let mdContainer = trNode.querySelector(".snow-tr-md-body");
    if (!mdContainer) {
      trNode.replaceChildren();
      if (mode === "bilingual") {
        const badge = document.createElement("div");
        badge.className = "snow-tr-divider-label";
        badge.textContent = api.t("inline.bilingual", { defaultValue: "Bilingual" });
        trNode.append(badge);
      }
      mdContainer = document.createElement("div");
      mdContainer.className = "snow-tr-md-body";
      trNode.append(mdContainer);
    }
    renderSafeMarkdown(mdContainer, st.translated);
  };
  const updateHeaderButton = (block, settings) => {
    const slot = block.querySelector('[data-snow-slot="thinking.header.actions"]');
    if (!slot) return;
    const st = getState(block);
    let btn = slot.querySelector(".snow-tr-chip-btn");
    if (!btn) {
      btn = document.createElement("button");
      btn.type = "button";
      btn.className = "snow-tr-chip-btn";
      btn.setAttribute("data-snow-tr-control", "thinking");
      slot.append(btn);
    }
    const mode = effectiveMode(block, settings);
    if (st.loading) {
      btn.textContent = "…";
      btn.title = api.t("inline.translating", { defaultValue: "Translating..." });
      btn.classList.add("is-loading");
      btn.classList.remove("is-active");
    } else if (st.translated && mode !== "original") {
      btn.classList.remove("is-loading");
      btn.classList.add("is-active");
      btn.textContent = mode === "bilingual" ? api.t("inline.bilingual", { defaultValue: "Bilingual" }) : api.t("inline.replace", { defaultValue: "Translated" });
      btn.title = api.t("inline.original", { defaultValue: "Original" });
    } else {
      btn.classList.remove("is-loading", "is-active");
      btn.textContent = api.t("inline.translate", { defaultValue: "Translate" });
      btn.title = api.t("inline.translate", { defaultValue: "Translate" });
    }
    btn.onclick = (e) => {
      e.preventDefault();
      e.stopPropagation();
      const liveSt = getState(block);
      const currentMode = effectiveMode(block, settings);
      if (liveSt.translated) {
        if (currentMode === "bilingual") liveSt.modeOverride = "replace";
        else if (currentMode === "replace") liveSt.modeOverride = "original";
        else liveSt.modeOverride = "bilingual";
        applyVisibilityAndRender(block, settings);
        updateHeaderButton(block, settings);
        return;
      }
      liveSt.modeOverride = resolveSurfaceDisplayMode(settings, settings.thinkingDisplayMode);
      void translateBlockNow(block, settings);
    };
  };
  const translateBlockNow = async (block, settings) => {
    const body = block.querySelector(".thinking-block-body");
    if (!body) return;
    const source = extractDomMarkdown(body);
    if (!source || shouldSkipTranslation(source, settings.targetLang)) return;
    const st = getState(block);
    const key = `${settings.engine}|${settings.targetLang}|${source}`;
    if (st.lastKey === key && st.translated) {
      applyVisibilityAndRender(block, settings);
      updateHeaderButton(block, settings);
      return;
    }
    const seq = ++st.seq;
    st.lastSource = source;
    st.loading = true;
    st.error = "";
    applyVisibilityAndRender(block, settings);
    updateHeaderButton(block, settings);
    const res = await engine.translate({ text: source, settings, kind: "thinking" });
    if (st.seq !== seq || !block.isConnected) return;
    st.loading = false;
    if (res.ok && !res.skipped) {
      st.lastKey = key;
      st.translated = res.text;
      st.error = "";
    } else if (!res.ok) {
      st.error = res.error || "Translation failed";
    }
    applyVisibilityAndRender(block, settings);
    updateHeaderButton(block, settings);
  };
  const handlePreview = (block, settings) => {
    const preview = block.querySelector(".thinking-block-preview");
    if (!preview) return;
    if (!settings.enabled || !settings.thinkingEnabled || !settings.thinkingPreview) {
      const orig = preview.getAttribute("data-snow-tr-orig");
      if (orig !== null) {
        preview.textContent = orig;
        preview.removeAttribute("data-snow-tr-orig");
      }
      return;
    }
    const raw = (preview.textContent ?? "").trim();
    if (!raw || shouldSkipTranslation(raw, settings.targetLang)) return;
    if (preview.getAttribute("data-snow-tr-last") === raw) return;
    const existingTimer = previewTimers.get(preview);
    if (existingTimer !== void 0) window.clearTimeout(existingTimer);
    const timer = window.setTimeout(() => {
      previewTimers.delete(preview);
      const seq = (previewSeqs.get(preview) ?? 0) + 1;
      previewSeqs.set(preview, seq);
      void engine.translate({ text: raw, settings, kind: "thinking" }).then((res) => {
        if ((previewSeqs.get(preview) ?? 0) !== seq || !preview.isConnected) return;
        if (res.ok && !res.skipped) {
          if (!preview.hasAttribute("data-snow-tr-orig")) {
            preview.setAttribute("data-snow-tr-orig", raw);
          }
          preview.setAttribute("data-snow-tr-last", res.text);
          preview.textContent = res.text;
        }
      });
    }, 450);
    previewTimers.set(preview, timer);
  };
  const scan = (settings) => {
    const blocks = document.querySelectorAll('[data-snow-thinking-block="true"]');
    if (!settings.enabled || !settings.thinkingEnabled) {
      cleanup();
      return;
    }
    const nextSettingMode = resolveSurfaceDisplayMode(settings, settings.thinkingDisplayMode);
    const modeChanged = lastSettingMode !== null && lastSettingMode !== nextSettingMode;
    lastSettingMode = nextSettingMode;
    blocks.forEach((block) => {
      const st = getState(block);
      if (modeChanged && st.modeOverride !== "original") {
        st.modeOverride = null;
      }
      updateHeaderButton(block, settings);
      handlePreview(block, settings);
      const body = block.querySelector(".thinking-block-body");
      if (!body) return;
      const mode = effectiveMode(block, settings);
      if (mode === "original") {
        applyVisibilityAndRender(block, settings);
        return;
      }
      if (!settings.thinkingAuto && !st.translated && st.modeOverride === null) {
        return;
      }
      const source = extractDomMarkdown(body);
      if (!source || shouldSkipTranslation(source, settings.targetLang)) return;
      const key = `${settings.engine}|${settings.targetLang}|${source}`;
      if (st.lastKey === key && st.translated) {
        applyVisibilityAndRender(block, settings);
        return;
      }
      const isStreaming = block.getAttribute("data-snow-thinking-streaming") === "true";
      if (st.debounceTimer !== null) {
        window.clearTimeout(st.debounceTimer);
      }
      st.debounceTimer = window.setTimeout(
        () => {
          st.debounceTimer = null;
          void translateBlockNow(block, settings);
        },
        isStreaming ? 650 : 80
      );
    });
  };
  const cleanup = () => {
    document.querySelectorAll('[data-snow-tr="thinking"]').forEach((el) => el.remove());
    document.querySelectorAll('[data-snow-tr-control="thinking"]').forEach((el) => el.remove());
    document.querySelectorAll(".thinking-block-body[data-snow-tr-hidden]").forEach((el) => el.removeAttribute("data-snow-tr-hidden"));
    document.querySelectorAll(".thinking-block-preview[data-snow-tr-orig]").forEach((el) => {
      const orig = el.getAttribute("data-snow-tr-orig");
      if (orig !== null) el.textContent = orig;
      el.removeAttribute("data-snow-tr-orig");
      el.removeAttribute("data-snow-tr-last");
    });
  };
  return { scan, cleanup };
}

// src/runtime.ts
async function start(api, context) {
  let settings = await loadSettings(api);
  if (context.signal.aborted) {
    return () => void 0;
  }
  const engine = createTranslationEngine(api);
  const thinking = createThinkingSurface(api, engine);
  const gitGraph = createGitGraphSurface(api, engine);
  const assistantMessages = createAssistantMessagesSurface(api, engine);
  const sidebarTitles = createSidebarTitlesSurface(engine);
  const selection = createSelectionSurface(api, engine);
  const chatWidgets = createChatWidgetsSurface(engine);
  const markdownPreview = createMarkdownPreviewSurface(api, engine);
  document.querySelectorAll('[data-snow-tr-control="draft"]').forEach((el) => el.remove());
  const runScan = () => {
    if (context.signal.aborted) return;
    thinking.scan(settings);
    gitGraph.scan(settings);
    assistantMessages.scan(settings);
    sidebarTitles.scan(settings);
    selection.scan(settings);
    chatWidgets.scan(settings);
    markdownPreview.scan(settings);
  };
  let scanTimer = null;
  const scheduleScan = () => {
    if (context.signal.aborted || scanTimer !== null) return;
    scanTimer = window.setTimeout(() => {
      scanTimer = null;
      runScan();
    }, 60);
  };
  const isOwnedMutation = (mutations) => {
    for (const m of mutations) {
      const target = m.target instanceof HTMLElement ? m.target : m.target.parentElement;
      if (!target) continue;
      if (target.closest("[data-snow-tr], [data-snow-tr-control]")) {
        continue;
      }
      return false;
    }
    return true;
  };
  const observer = new MutationObserver((mutations) => {
    if (isOwnedMutation(mutations)) return;
    scheduleScan();
  });
  observer.observe(document.body, {
    childList: true,
    subtree: true,
    characterData: true
  });
  const bridge = {
    translate: (text, overrideSettings) => engine.translate({ text, settings: overrideSettings, kind: "general" }),
    clearCache: () => engine.clearCache(),
    getStats: () => engine.getStats(),
    refreshSidebarNow: () => sidebarTitles.refreshNow(settings),
    subscribeStats: (listener) => engine.subscribeStats(listener)
  };
  window.__snowTranslatorBridge = bridge;
  const unsubscribeStorage = context.onStorageChange(() => {
    void loadSettings(api).then((next) => {
      if (context.signal.aborted) return;
      settings = next;
      runScan();
    });
  });
  runScan();
  return () => {
    observer.disconnect();
    unsubscribeStorage();
    if (scanTimer !== null) {
      window.clearTimeout(scanTimer);
      scanTimer = null;
    }
    thinking.cleanup();
    gitGraph.cleanup();
    assistantMessages.cleanup();
    sidebarTitles.cleanup();
    selection.cleanup();
    chatWidgets.cleanup();
    markdownPreview.cleanup();
    if (window.__snowTranslatorBridge === bridge) {
      delete window.__snowTranslatorBridge;
    }
  };
}
export {
  start
};
