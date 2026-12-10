import { mapTargetLang } from "./settings";

export type MaskedToken = {
  index: number;
  placeholder: string;
  value: string;
  kind: "fenced-code" | "hr" | "inline-code" | "url" | "file-path" | "technical";
};

export type TextSegment = {
  text: string;
  separator: string;
};

const HR_LINE_RE = /^[ \t]*(?:(?:\*[ \t]*){3,}|(?:-[ \t]*){3,}|(?:_[ \t]*){3,})[ \t]*\r?$/;
const FENCE_OPEN_RE = /^([ \t]*)(`{3,}|~{3,})([^\n]*)$/;
const INLINE_CODE_RE = /(`+)([^\n]*?)\1/g;
const URL_RE = /https?:\/\/[^\s<>"'`\])]+/g;
const WIN_PATH_RE = /\b[A-Za-z]:\\(?:[^\s"'`<>|*?]+\\)*[^\s"'`<>|*?]+|\b[A-Za-z]:\/(?:[^\s"'`<>|*?]+\/)+[^\s"'`<>|*?]+/g;
const POSIX_OR_REL_PATH_RE =
  /(?<![A-Za-z0-9_.:])(?:(?:\.\.?|~)\/[^\s"'`<>),;:!?]+|\/(?:Users|home|etc|var|tmp|opt|usr|bin|lib|src|app|mnt|proc|dev|Applications|Library|System|Volumes)(?:\/[^\s"'`<>),;:!?]+)+|(?:[A-Za-z0-9_.-]+\/)+[A-Za-z0-9_.-]+\.[A-Za-z][A-Za-z0-9]{0,7})(?![A-Za-z0-9_/-])/g;
const TECHNICAL_FILE_EXTENSIONS = [
  "js|mjs|cjs|ts|tsx|jsx|json|jsonc|jsonl|md|txt|yml|yaml|toml|ini|env",
  "sh|ps1|cmd|bat|py|rb|go|mod|rs|java|kt|c|cc|cpp|h|hpp|cs|php|sql",
  "css|scss|less|html|htm|xml|svg|vue|svelte|wasm|lock|cfg|conf|log|db|sqlite",
  "csv|proto|gradle|cmake|mk|plist|lnk",
].join("|");
const SCOPED_PACKAGE = String.raw`[a-z0-9][a-z0-9._-]*/[a-z0-9](?:[a-z0-9._-]*[a-z0-9_-])?`;
const SCOPED_PACKAGE_PATH_RE = new RegExp(`^${SCOPED_PACKAGE}$`);
const TECHNICAL_TOKEN_RE = new RegExp(
  [
    String.raw`(?<![\w\p{Script=Latin}\p{M}.$@%/\\-])(?:`,
    String.raw`[A-Za-z_$][\w$]*\.[A-Za-z_$][\w$]*\((?:(?!\{\{\s*\d+\s*\}\})[^()\r\n]){0,40}\)|`,
    String.raw`[\w-]+(?:\.[\w-]+)*\.(?:${TECHNICAL_FILE_EXTENSIONS})(?::\d+(?::\d+)?|#L\d+(?:-L\d+)?)?|`,
    String.raw`--[A-Za-z0-9][\w-]*|\$[A-Z][A-Z0-9_]+|%[A-Z][A-Z0-9_]+%|@${SCOPED_PACKAGE}|`,
    String.raw`[A-Za-z][A-Za-z0-9]*_\w+|[a-z][a-z0-9]*[A-Z][A-Za-z0-9]*`,
    String.raw`)(?![\w\p{Script=Latin}\p{M}$@%/\\-]|\.+\w)`,
  ].join(""),
  "gu",
);

function trimUrlTrailingPunctuation(rawUrl: string): { url: string; suffix: string } {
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

export function maskTechnicalMarkdown(text: string): {
  masked: string;
  tokens: MaskedToken[];
} {
  const input = String(text ?? "");
  if (!input) {
    return { masked: "", tokens: [] };
  }

  const usedIndices = new Set<number>();
  for (const match of input.matchAll(/\{\{\s*(\d+)\s*\}\}/g)) {
    usedIndices.add(Number(match[1]));
  }

  let nextIdx = 0;
  const tokens: MaskedToken[] = [];
  const register = (value: string, kind: MaskedToken["kind"]): string => {
    while (usedIndices.has(nextIdx)) nextIdx += 1;
    const index = nextIdx;
    usedIndices.add(index);
    nextIdx += 1;
    const placeholder = `{{${index}}}`;
    tokens.push({ index, placeholder, value, kind });
    return placeholder;
  };

  const lines = input.split("\n");
  const outLines: string[] = [];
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
  masked = masked.replace(POSIX_OR_REL_PATH_RE, (match, offset: number) => {
    if (masked[offset - 1] === "@" && SCOPED_PACKAGE_PATH_RE.test(match)) return match;
    return register(match, "file-path");
  });
  masked = masked.replace(TECHNICAL_TOKEN_RE, (match) => register(match, "technical"));

  return { masked, tokens };
}

export function unmaskTechnicalMarkdown(
  text: string,
  tokens: MaskedToken[] = [],
): {
  text: string;
  ok: boolean;
  missing: MaskedToken[];
  restoredCount: number;
  totalCount: number;
} {
  const input = String(text ?? "");
  if (!tokens.length) {
    return { text: input, ok: true, missing: [], restoredCount: 0, totalCount: 0 };
  }

  const byIndex = new Map<number, MaskedToken>();
  for (const item of tokens) {
    byIndex.set(item.index, item);
  }

  const found = new Set<number>();
  const restored = input.replace(
    /(?:\{|｛)\s*(?:\{|｛)\s*([0-9\uFF10-\uFF19]+)\s*(?:\}|｝)\s*(?:\}|｝)/g,
    (full, rawIndex: string) => {
      const normalizedDigits = rawIndex.replace(/[\uFF10-\uFF19]/g, (ch) =>
        String.fromCharCode(ch.charCodeAt(0) - 0xfee0),
      );
      const idx = Number(normalizedDigits);
      const entry = byIndex.get(idx);
      if (!entry) return full;
      found.add(idx);
      return entry.value;
    },
  );

  const missing = tokens.filter((item) => !found.has(item.index));
  return {
    text: restored,
    ok: missing.length === 0,
    missing,
    restoredCount: found.size,
    totalCount: tokens.length,
  };
}

const ENGLISH_HINT_RE =
  /\b(?:the|and|that|with|this|from|have|will|should|would|could|into|about|check|need|using|there|their|which|when|where|because|before|after)\b/i;
const FRENCH_HINT_RE =
  /\b(?:les|des|une|pour|dans|avec|nous|vous|est|sont|mais|comme|aussi|être|cette|chez)\b|[àâæçéèêëîïôœùûüÿ]/i;
const GERMAN_HINT_RE =
  /\b(?:der|die|das|und|ist|nicht|mit|auf|für|eine|einen|einem|werden|kann|auch|oder|über)\b|[äöüß]/i;
const SPANISH_HINT_RE =
  /\b(?:los|las|una|para|por|con|como|pero|más|este|esta|entre|sobre|desde|está|son)\b|[áéíóúñ¿¡]/i;
const PORTUGUESE_HINT_RE =
  /\b(?:para|como|mais|uma|isso|este|esta|entre|sobre|desde|pelo|pela|dos|das|nos|nas|sem|mas|porque|quando|onde|pode|aqui|fazer|agora|muito|tudo|cada|outro|outra|ainda)\b|(?<!\.)\bcom\b|[ãõçáéíóúâêôà]/i;
const VIETNAMESE_CHAR_RE =
  /[ăâđêôơưĂÂĐÊÔƠƯàáảãạằắẳẵặầấẩẫậèéẻẽẹềếểễệìíỉĩịòóỏõọồốổỗộờớởỡợùúủũụừứửữựỳýỷỹỵ]/g;
const VIETNAMESE_UNIQUE_RE =
  /[ăâđơưĂÂĐƠƯằắẳẵặầấẩẫậềếểễệồốổỗộờớởỡợừứửữự]/;
const TURKISH_UNIQUE_RE = /[ğĞıİşŞ]/;
const TURKISH_HINT_RE =
  /(?<![\p{L}'’.])(?:ve|ile|bir|bu|için|gibi|olarak|daha|olan|veya|ancak|fakat|çünkü|eğer|değil|üzerinde|sonra|önce|hata|dosya|komut|işlem|kontrol|tamamlandı|güncelleme|ayarlar|başarılı|çalışıyor|bekleniyor|yapılandırma|sonuç)(?!\p{L})/iu;

function isTargetLanguage(unmaskedProse: string, targetLang: string): boolean {
  const prose = unmaskedProse.replace(/[^\p{L}]+/gu, " ").trim();

  const hanCount = (prose.match(/\p{Script=Han}/gu) || []).length;
  const kanaCount = (prose.match(/[\p{Script=Hiragana}\p{Script=Katakana}]/gu) || []).length;
  const hangulCount = (prose.match(/\p{Script=Hangul}/gu) || []).length;
  const cyrillicCount = (prose.match(/\p{Script=Cyrillic}/gu) || []).length;
  const thaiCount = (prose.match(/\p{Script=Thai}/gu) || []).length;
  const latinCount = (prose.match(/\p{Script=Latin}/gu) || []).length;
  const totalLetters =
    hanCount + kanaCount + hangulCount + cyrillicCount + thaiCount + latinCount;

  if (totalLetters === 0) return false;

  const proseNoAcronyms = unmaskedProse
    .replace(/\b[A-Z]{2,6}\b/g, " ")
    .replace(/[^\p{L}]+/gu, " ")
    .trim();
  const nonAcronymLatin = (proseNoAcronyms.match(/\p{Script=Latin}/gu) || []).length;
  const effectiveTotalForNonLatin =
    hanCount + kanaCount + hangulCount + cyrillicCount + thaiCount + nonAcronymLatin;

  const target = mapTargetLang(targetLang).lang;

  if (target === "zh-CN" || target === "zh-TW") {
    if (kanaCount > 0 && kanaCount / (hanCount + kanaCount) >= 0.1) return false;
    if (hangulCount > 0 && hangulCount / (hanCount + hangulCount) >= 0.1) return false;
    return (
      hanCount >= 2 &&
      effectiveTotalForNonLatin > 0 &&
      hanCount / effectiveTotalForNonLatin >= 0.4
    );
  }
  if (target === "ja") {
    return (
      kanaCount >= 2 &&
      effectiveTotalForNonLatin > 0 &&
      (kanaCount + hanCount) / effectiveTotalForNonLatin >= 0.5
    );
  }
  if (target === "ko") {
    return (
      hangulCount >= 2 &&
      effectiveTotalForNonLatin > 0 &&
      hangulCount / effectiveTotalForNonLatin >= 0.45
    );
  }
  if (target === "ru") {
    return (
      cyrillicCount >= 3 &&
      effectiveTotalForNonLatin > 0 &&
      cyrillicCount / effectiveTotalForNonLatin >= 0.6
    );
  }
  if (target === "th") {
    return (
      thaiCount >= 3 &&
      effectiveTotalForNonLatin > 0 &&
      thaiCount / effectiveTotalForNonLatin >= 0.5
    );
  }
  if (target === "vi") {
    const viChars = (prose.match(VIETNAMESE_CHAR_RE) || []).length;
    return (
      latinCount >= 4 &&
      latinCount / totalLetters >= 0.7 &&
      VIETNAMESE_UNIQUE_RE.test(prose) &&
      viChars >= 2
    );
  }
  if (target === "en") {
    if (latinCount < 4 || latinCount / totalLetters < 0.85) return false;
    const asciiLatin = (prose.match(/[A-Za-z]/g) || []).length;
    if (asciiLatin / latinCount < 0.97) return false;
    if (VIETNAMESE_UNIQUE_RE.test(prose)) return false;
    if (TURKISH_UNIQUE_RE.test(unmaskedProse)) return false;
    if (ENGLISH_HINT_RE.test(unmaskedProse)) return true;
    return (
      !FRENCH_HINT_RE.test(unmaskedProse) &&
      !GERMAN_HINT_RE.test(unmaskedProse) &&
      !SPANISH_HINT_RE.test(unmaskedProse) &&
      !PORTUGUESE_HINT_RE.test(unmaskedProse) &&
      !TURKISH_HINT_RE.test(unmaskedProse)
    );
  }
  if (target === "fr") {
    return (
      latinCount >= 8 &&
      latinCount / totalLetters >= 0.85 &&
      FRENCH_HINT_RE.test(unmaskedProse) &&
      !ENGLISH_HINT_RE.test(unmaskedProse)
    );
  }
  if (target === "de") {
    return (
      latinCount >= 8 &&
      latinCount / totalLetters >= 0.85 &&
      GERMAN_HINT_RE.test(unmaskedProse) &&
      !ENGLISH_HINT_RE.test(unmaskedProse)
    );
  }
  if (target === "es") {
    return (
      latinCount >= 8 &&
      latinCount / totalLetters >= 0.85 &&
      SPANISH_HINT_RE.test(unmaskedProse) &&
      !ENGLISH_HINT_RE.test(unmaskedProse)
    );
  }
  if (target === "pt-BR") {
    return (
      latinCount >= 8 &&
      latinCount / totalLetters >= 0.85 &&
      PORTUGUESE_HINT_RE.test(unmaskedProse) &&
      !ENGLISH_HINT_RE.test(unmaskedProse)
    );
  }
  if (target === "tr") {
    if (latinCount < 4 || latinCount / totalLetters < 0.75) return false;
    if (ENGLISH_HINT_RE.test(unmaskedProse)) return false;
    if (TURKISH_UNIQUE_RE.test(unmaskedProse)) return true;
    return latinCount >= 6 && TURKISH_HINT_RE.test(unmaskedProse);
  }

  return false;
}

export function shouldSkipTranslation(text: string, targetLang = "zh-CN"): boolean {
  if (typeof text !== "string") return true;
  const trimmed = text.trim();
  if (!trimmed) return true;

  const { masked, tokens } = maskTechnicalMarkdown(trimmed);
  const unmaskedProse = masked.replace(/\{\{\d+\}\}/g, " ");
  if (!/\p{L}/u.test(unmaskedProse)) return true;
  if (!isTargetLanguage(unmaskedProse, targetLang)) return false;

  const technicalTokens = tokens.filter((token) => token.kind === "technical");
  return (
    !technicalTokens.length ||
    isTargetLanguage(unmaskTechnicalMarkdown(masked, technicalTokens).text, targetLang)
  );
}

export function splitTextIntoSegments(
  text: string,
  maxChunkChars = 3200,
): TextSegment[] {
  const normalized = String(text ?? "").replace(/\r\n/g, "\n");
  const rawParts = normalized.split(/(\n{2,})/);
  const segments: TextSegment[] = [];

  for (let i = 0; i < rawParts.length; i += 2) {
    const para = rawParts[i] ?? "";
    const sep = rawParts[i + 1] ?? "";
    if (para.length <= maxChunkChars) {
      segments.push({ text: para, separator: sep });
      continue;
    }

    const subPieces: TextSegment[] = [];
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
              windowStr.lastIndexOf(" "),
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

const CONVENTIONAL_RE = /^([a-z][a-z0-9_-]*(?:\([^)\r\n]{1,48}\))?!?:\s+)(.+?)(\s*\(#\d+\))?$/s;

export function extractConventionalCommitParts(subject: string): {
  prefix: string;
  body: string;
  suffix: string;
} {
  const match = CONVENTIONAL_RE.exec(subject.trim());
  if (!match) {
    return { prefix: "", body: subject, suffix: "" };
  }
  return {
    prefix: match[1] ?? "",
    body: match[2] ?? subject,
    suffix: match[3] ?? "",
  };
}
