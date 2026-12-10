import { mapTargetLang } from "./settings";
import type { PluginNetApi, TargetLangInfo } from "./types";

const GOOGLE_GTX_BASE_URL = "https://translate.googleapis.com/translate_a/single";
const EDGE_TRANSLATE_BASE_URL = "https://edge.microsoft.com/translate/translatetext";
const DEFAULT_UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/134.0.0.0 Safari/537.36";

const NAMED_HTML_ENTITIES: Record<string, string> = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
  nbsp: " ",
};

function escapeHtml(text: string): string {
  return String(text || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function unescapeHtmlOnce(text: string): string {
  return String(text || "").replace(
    /&(amp|lt|gt|quot|apos|nbsp|#(\d+)|#x([0-9a-fA-F]+));/gi,
    (full, body: string, dec?: string, hex?: string) => {
      if (dec !== undefined) {
        const code = Number.parseInt(dec, 10);
        if (Number.isFinite(code) && code >= 0 && code <= 0x10ffff) {
          try {
            return String.fromCodePoint(code);
          } catch {
            return full;
          }
        }
        return full;
      }
      if (hex !== undefined) {
        const code = Number.parseInt(hex, 16);
        if (Number.isFinite(code) && code >= 0 && code <= 0x10ffff) {
          try {
            return String.fromCodePoint(code);
          } catch {
            return full;
          }
        }
        return full;
      }
      const lower = String(body || "").toLowerCase();
      return Object.hasOwn(NAMED_HTML_ENTITIES, lower)
        ? (NAMED_HTML_ENTITIES[lower] ?? full)
        : full;
    },
  );
}

function parseJsonBody(body: string, label: string): unknown {
  try {
    return JSON.parse(body);
  } catch {
    throw new Error(`${label} returned invalid JSON`);
  }
}

export async function translateGoogleGtx(
  net: PluginNetApi,
  text: string,
  targetLang: string,
  timeoutMs = 10000,
): Promise<string> {
  const { google } = mapTargetLang(targetLang);
  const normalized = String(text ?? "").replace(/\r\n/g, "\n");
  const url = `${GOOGLE_GTX_BASE_URL}?client=gtx&sl=auto&tl=${encodeURIComponent(google)}&dt=t`;
  const res = await net.fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded;charset=UTF-8",
      "User-Agent": DEFAULT_UA,
    },
    body: `q=${encodeURIComponent(normalized)}`,
    timeoutMs,
  });
  if (!res.ok) {
    throw new Error(res.error || `Google GTX failed with HTTP ${res.status}`);
  }
  const data = parseJsonBody(res.body, "Google GTX") as unknown;
  if (!Array.isArray(data) || !Array.isArray(data[0])) {
    throw new Error("Google GTX returned an unexpected payload");
  }
  let out = "";
  for (const seg of data[0] as unknown[]) {
    if (Array.isArray(seg) && typeof seg[0] === "string") {
      out += seg[0];
    }
  }
  return out;
}

export async function translateMicrosoftEdge(
  net: PluginNetApi,
  text: string,
  targetLang: string,
  timeoutMs = 10000,
): Promise<string> {
  const { edge } = mapTargetLang(targetLang);
  const normalized = String(text ?? "").replace(/\r\n/g, "\n");
  const escapedText = escapeHtml(normalized);
  const url = `${EDGE_TRANSLATE_BASE_URL}?from=&to=${encodeURIComponent(edge)}&isEnterpriseClient=false`;
  const res = await net.fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "User-Agent": DEFAULT_UA,
    },
    body: JSON.stringify([escapedText]),
    timeoutMs,
  });
  if (!res.ok) {
    throw new Error(res.error || `Microsoft Edge failed with HTTP ${res.status}`);
  }
  const data = parseJsonBody(res.body, "Microsoft Edge") as unknown;
  let raw: string | null = null;
  if (Array.isArray(data)) {
    const first = data[0] as unknown;
    if (typeof first === "string") {
      raw = first;
    } else if (first && typeof first === "object") {
      const translations = (first as { translations?: Array<{ text?: unknown }> }).translations;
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

export async function translateMicrosoftEdgeBatch(
  net: PluginNetApi,
  texts: string[],
  targetLang: string,
  timeoutMs = 10000,
): Promise<string[]> {
  if (texts.length === 0) return [];
  const { edge } = mapTargetLang(targetLang);
  const escaped = texts.map((t) => escapeHtml(String(t ?? "").replace(/\r\n/g, "\n")));
  const url = `${EDGE_TRANSLATE_BASE_URL}?from=&to=${encodeURIComponent(edge)}&isEnterpriseClient=false`;
  const res = await net.fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "User-Agent": DEFAULT_UA,
    },
    body: JSON.stringify(escaped),
    timeoutMs,
  });
  if (!res.ok) {
    throw new Error(res.error || `Microsoft Edge batch failed with HTTP ${res.status}`);
  }
  const data = parseJsonBody(res.body, "Microsoft Edge batch") as unknown;
  if (!Array.isArray(data) || data.length !== texts.length) {
    throw new Error("Microsoft Edge batch returned an unexpected payload");
  }
  const out: string[] = [];
  for (const entry of data as unknown[]) {
    let raw: string | null = null;
    if (typeof entry === "string") {
      raw = entry;
    } else if (entry && typeof entry === "object") {
      const translations = (entry as { translations?: Array<{ text?: unknown }> }).translations;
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

export async function translateCustomGoogleHtml(
  net: PluginNetApi,
  text: string,
  targetLang: string,
  endpointUrl: string,
  apiKey: string,
  timeoutMs = 10000,
): Promise<string> {
  const { google } = mapTargetLang(targetLang);
  const normalized = String(text ?? "").replace(/\r\n/g, "\n");
  const escaped = escapeHtml(normalized).replace(/\n/g, "<br>");
  const res = await net.fetch(endpointUrl, {
    method: "POST",
    headers: {
      "Content-Type": "application/json+protobuf",
      ...(apiKey ? { "X-Goog-API-Key": apiKey } : {}),
      "User-Agent": DEFAULT_UA,
    },
    body: JSON.stringify([[[escaped], "auto", google], "wt_lib"]),
    timeoutMs,
  });
  if (!res.ok) {
    throw new Error(res.error || `Custom Google HTML failed with HTTP ${res.status}`);
  }
  const data = parseJsonBody(res.body, "Custom Google HTML") as unknown;
  const first = Array.isArray(data) ? data[0] : null;
  const raw = Array.isArray(first) ? first[0] : typeof first === "string" ? first : null;
  if (typeof raw !== "string") {
    throw new Error("Custom Google HTML returned an unexpected payload");
  }
  return unescapeHtmlOnce(raw.replace(/<br\s*\/?>/gi, "\n"));
}

export async function translateCustomGoogleHtmlBatch(
  net: PluginNetApi,
  texts: string[],
  targetLang: string,
  endpointUrl: string,
  apiKey: string,
  timeoutMs = 10000,
): Promise<string[]> {
  if (texts.length === 0) return [];
  const { google } = mapTargetLang(targetLang);
  const escaped = texts.map((t) =>
    escapeHtml(String(t ?? "").replace(/\r\n/g, "\n")).replace(/\n/g, "<br>"),
  );
  const res = await net.fetch(endpointUrl, {
    method: "POST",
    headers: {
      "Content-Type": "application/json+protobuf",
      ...(apiKey ? { "X-Goog-API-Key": apiKey } : {}),
      "User-Agent": DEFAULT_UA,
    },
    body: JSON.stringify([[escaped, "auto", google], "wt_lib"]),
    timeoutMs,
  });
  if (!res.ok) {
    throw new Error(res.error || `Custom Google HTML batch failed with HTTP ${res.status}`);
  }
  const data = parseJsonBody(res.body, "Custom Google HTML batch") as unknown;
  const list = Array.isArray(data) && Array.isArray(data[0]) ? data[0] : null;
  if (!list || list.length !== texts.length || !list.every((item) => typeof item === "string")) {
    throw new Error("Custom Google HTML batch returned an unexpected payload");
  }
  return (list as string[]).map((raw) =>
    unescapeHtmlOnce(raw.replace(/<br\s*\/?>/gi, "\n")),
  );
}

export function buildAiSystemPrompt(
  targetInfo: TargetLangInfo,
  kind: "thinking" | "git" | "title" | "general",
  customPrompt = "",
): string {
  const base =
    kind === "title"
      ? [
          `Translate this short conversation title naturally and concisely into ${targetInfo.label}.`,
          "Preserve product names, repository names, identifiers, file paths, and technical terms verbatim.",
          "Output ONLY the translated title on a single line without quotes or commentary.",
        ]
      : kind === "git"
        ? [
            `Translate this Git commit message faithfully and concisely into ${targetInfo.label}.`,
            "Preserve code identifiers, branch names, file paths, issue references, and Conventional Commit prefixes verbatim.",
            "Output ONLY the translated commit text without commentary.",
          ]
        : [
            `Translate the text faithfully and naturally into ${targetInfo.label}.`,
            "Preserve all Markdown formatting, fenced code blocks, inline code, identifiers, file paths, URLs, and technical terms verbatim.",
            "Output ONLY the translated text without commentary, notes, or surrounding quotes.",
          ];
  if (customPrompt.trim()) {
    base.push(`Additional user instructions: ${customPrompt.trim().slice(0, 400)}`);
  }
  return base.join("\n");
}
