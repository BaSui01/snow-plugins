import {
  extractConventionalCommitParts,
  maskTechnicalMarkdown,
  shouldSkipTranslation,
  splitTextIntoSegments,
  unmaskTechnicalMarkdown,
} from "./masking";
import { CACHE_STORAGE_KEY, mapTargetLang } from "./settings";
import {
  buildAiSystemPrompt,
  translateCustomGoogleHtml,
  translateCustomGoogleHtmlBatch,
  translateGoogleGtx,
  translateMicrosoftEdge,
  translateMicrosoftEdgeBatch,
} from "./transports";
import type {
  BatchTranslateItem,
  BatchTranslateResult,
  EngineStats,
  FreeTransportName,
  PluginRuntimeApi,
  TranslateResult,
  TranslatorSettings,
} from "./types";

const MAX_CACHE_ENTRIES = 800;
const CACHE_TTL_MS = 7 * 24 * 60 * 60 * 1000;
const STICKY_TTL_MS = 10 * 60 * 1000;
const FALLBACK_TIMEOUT_MS = 4500;
const FINAL_TIMEOUT_MS = 12000;
const MAX_CHUNK_CHARS = 3200;

type CacheEntry = {
  v: string;
  t: number;
};

function fnv1aHash(text: string): string {
  let h1 = 0x811c9dc5;
  let h2 = 0x9e3779b9;
  for (let i = 0; i < text.length; i++) {
    const c = text.charCodeAt(i);
    h1 ^= c;
    h1 = Math.imul(h1, 0x01000193);
    h2 ^= c + (i & 0xff);
    h2 = Math.imul(h2, 0x85ebca6b);
  }
  return `${(h1 >>> 0).toString(36)}_${(h2 >>> 0).toString(36)}_${text.length}`;
}

export function createTranslationEngine(api: PluginRuntimeApi) {
  const cache = new Map<string, CacheEntry>();
  const inflight = new Map<string, Promise<TranslateResult>>();
  const statsListeners = new Set<() => void>();
  let sticky: { name: FreeTransportName; expiresAt: number } = {
    name: "google-gtx",
    expiresAt: 0,
  };
  let persistTimer: number | null = null;
  let loaded = false;

  const notifyStats = (): void => {
    for (const listener of [...statsListeners]) {
      try {
        listener();
      } catch {
        // ignore listener errors
      }
    }
  };

  const isExpired = (entry: CacheEntry | undefined): boolean => {
    if (!entry || typeof entry.v !== "string" || !Number.isFinite(entry.t)) return true;
    const age = Date.now() - entry.t;
    return age < 0 || age >= CACHE_TTL_MS;
  };

  const enforceLimit = (): void => {
    while (cache.size > MAX_CACHE_ENTRIES) {
      const oldest = cache.keys().next().value;
      if (oldest === undefined) break;
      cache.delete(oldest);
    }
  };

  const schedulePersist = (): void => {
    if (persistTimer !== null) return;
    persistTimer = window.setTimeout(() => {
      persistTimer = null;
      const entries: Array<[string, CacheEntry]> = [];
      for (const [k, v] of cache.entries()) {
        if (!isExpired(v)) entries.push([k, v]);
      }
      void api.storage
        .setJson(CACHE_STORAGE_KEY, { version: 1, entries })
        .catch(() => undefined);
    }, 800);
  };

  const ensureCacheLoaded = async (): Promise<void> => {
    if (loaded) return;
    loaded = true;
    try {
      const saved = await api.storage.getJson<{ entries?: unknown } | null>(
        CACHE_STORAGE_KEY,
        null,
      );
      const list = Array.isArray(saved?.entries) ? saved.entries : [];
      for (const item of list) {
        if (!Array.isArray(item) || item.length !== 2) continue;
        const [key, entry] = item as [unknown, CacheEntry];
        if (typeof key !== "string" || !key || isExpired(entry)) continue;
        cache.set(key, { v: entry.v, t: entry.t });
      }
      enforceLimit();
      notifyStats();
    } catch {
      // ignore cache load errors
    }
  };

  const makeKey = (
    settings: TranslatorSettings,
    targetLang: string,
    text: string,
    kind: string,
  ): string => {
    const scope =
      settings.engine === "ai"
        ? `ai:${settings.aiProfile}:${settings.aiModel}:${settings.aiCustomPrompt}`
        : `free:${settings.customGoogleHtmlUrl ? "custom" : "std"}`;
    return fnv1aHash(`${scope}|${targetLang}|${kind}|${text}`);
  };

  const getCached = (key: string): string | null => {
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

  const setCached = (key: string, value: string): void => {
    cache.delete(key);
    cache.set(key, { v: value, t: Date.now() });
    enforceLimit();
    schedulePersist();
    notifyStats();
  };

  const getCandidateTransports = (
    settings: TranslatorSettings,
    deprioritize?: string,
  ): FreeTransportName[] => {
    const base: FreeTransportName[] =
      settings.preferredFree === "edge"
        ? ["edge", "google-gtx"]
        : ["google-gtx", "edge"];
    if (settings.customGoogleHtmlUrl) {
      base.unshift("google-html");
    }
    let list = [...base];
    if (Date.now() < sticky.expiresAt && list.includes(sticky.name)) {
      list = [sticky.name, ...list.filter((item) => item !== sticky.name)];
    }
    if (deprioritize && list.includes(deprioritize as FreeTransportName)) {
      list = [
        ...list.filter((item) => item !== deprioritize),
        deprioritize as FreeTransportName,
      ];
    }
    return list;
  };

  const runFreeSingle = async (
    name: FreeTransportName,
    maskedText: string,
    targetLang: string,
    settings: TranslatorSettings,
    timeoutMs: number,
  ): Promise<string> => {
    if (name === "google-html" && settings.customGoogleHtmlUrl) {
      return translateCustomGoogleHtml(
        api.net,
        maskedText,
        targetLang,
        settings.customGoogleHtmlUrl,
        settings.customGoogleHtmlKey,
        timeoutMs,
      );
    }
    if (name === "edge") {
      return translateMicrosoftEdge(api.net, maskedText, targetLang, timeoutMs);
    }
    return translateGoogleGtx(api.net, maskedText, targetLang, timeoutMs);
  };

  const supportsBatch = (name: FreeTransportName, settings: TranslatorSettings): boolean =>
    name === "edge" || (name === "google-html" && Boolean(settings.customGoogleHtmlUrl));

  const runFreeBatch = async (
    name: FreeTransportName,
    maskedTexts: string[],
    targetLang: string,
    settings: TranslatorSettings,
    timeoutMs: number,
  ): Promise<string[]> => {
    if (name === "google-html" && settings.customGoogleHtmlUrl) {
      return translateCustomGoogleHtmlBatch(
        api.net,
        maskedTexts,
        targetLang,
        settings.customGoogleHtmlUrl,
        settings.customGoogleHtmlKey,
        timeoutMs,
      );
    }
    return translateMicrosoftEdgeBatch(api.net, maskedTexts, targetLang, timeoutMs);
  };

  const translateFreeSegment = async (
    segmentText: string,
    targetLang: string,
    settings: TranslatorSettings,
    deprioritize?: string,
  ): Promise<{ text: string; transport: string; tokensIntact: boolean }> => {
    if (shouldSkipTranslation(segmentText, targetLang)) {
      return { text: segmentText, transport: "skipped", tokensIntact: true };
    }
    const { masked, tokens } = maskTechnicalMarkdown(segmentText);
    const candidates = getCandidateTransports(settings, deprioritize);
    let lastError: unknown = null;
    let fallbackResult: { text: string; transport: string; tokensIntact: boolean } | null = null;

    for (let i = 0; i < candidates.length; i++) {
      const name = candidates[i]!;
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
            tokensIntact: false,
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
    throw lastError instanceof Error
      ? lastError
      : new Error("All free translation transports failed");
  };

  async function translate(params: {
    text: string;
    settings: TranslatorSettings;
    kind?: "thinking" | "git" | "title" | "general";
    useCache?: boolean;
  }): Promise<TranslateResult> {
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
        tokensIntact: true,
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
          tokensIntact: true,
        };
      }
    }

    const existingFlight = inflight.get(cacheKey);
    if (existingFlight) return existingFlight;

    const task = (async (): Promise<TranslateResult> => {
      try {
        if (settings.engine === "ai") {
          if (typeof api.ai?.completeText !== "function") {
            throw new Error(
              "Host AI completion is unavailable; please restart the updated Snow App build.",
            );
          }
          const systemPrompt = buildAiSystemPrompt(
            targetInfo,
            kind,
            settings.aiCustomPrompt,
          );
          const aiRes = await api.ai.completeText({
            prompt: source,
            systemPrompt,
            apiProfile: settings.aiProfile || undefined,
            model: settings.aiModel || undefined,
            thinkingStrength: "none",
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
            tokensIntact: true,
          };
        }

        const { masked: fenceSafeSource, tokens: outerTokens } = maskTechnicalMarkdown(source);
        const segments = splitTextIntoSegments(fenceSafeSource, MAX_CHUNK_CHARS);
        let accumulated = "";
        let winningTransport = "";
        let allIntact = true;

        const results = new Array<{ text: string; transport: string; tokensIntact: boolean }>(
          segments.length,
        );
        let cursor = 0;
        const workerCount = Math.min(2, segments.length);
        const runWorker = async (): Promise<void> => {
          while (cursor < segments.length) {
            const idx = cursor++;
            const seg = segments[idx]!;
            const original = unmaskTechnicalMarkdown(seg.text, outerTokens).text;
            results[idx] = original
              ? await translateFreeSegment(original, targetInfo.lang, settings)
              : { text: "", transport: "skipped", tokensIntact: true };
          }
        };
        await Promise.all(Array.from({ length: workerCount }, () => runWorker()));

        for (let i = 0; i < segments.length; i++) {
          const res = results[i]!;
          if (res.transport && res.transport !== "skipped") {
            winningTransport = res.transport;
          }
          if (!res.tokensIntact) allIntact = false;
          accumulated += `${res.text}${segments[i]!.separator}`;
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
          tokensIntact: allIntact,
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
          error: err instanceof Error ? err.message : String(err),
        };
      } finally {
        inflight.delete(cacheKey);
      }
    })();

    inflight.set(cacheKey, task);
    return task;
  }

  async function translateBatch(params: {
    texts: string[];
    settings: TranslatorSettings;
    kind?: "git" | "title" | "general";
  }): Promise<BatchTranslateResult> {
    await ensureCacheLoaded();
    const { texts, settings, kind = "general" } = params;
    const targetInfo = mapTargetLang(settings.targetLang);
    const results = new Array<BatchTranslateItem>(texts.length);
    const pendingByText = new Map<
      string,
      { source: string; cacheKey: string; indices: number[] }
    >();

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
        targetLang: targetInfo.lang,
      };
    }

    if (settings.engine === "ai") {
      let cursor = 0;
      const runWorker = async (): Promise<void> => {
        while (cursor < pending.length) {
          const item = pending[cursor++]!;
          const res = await translate({ text: item.source, settings, kind });
          for (const idx of item.indices) {
            results[idx] = {
              text: res.ok ? res.text : item.source,
              cached: false,
              skipped: false,
              tokensIntact: res.tokensIntact,
            };
          }
        }
      };
      await Promise.all(
        Array.from({ length: Math.min(2, pending.length) }, () => runWorker()),
      );
      return {
        ok: true,
        results,
        engine: "ai",
        transport: settings.aiModel || "ai",
        targetLang: targetInfo.lang,
      };
    }

    const maskedPending = pending.map((item) => {
      const { masked, tokens } = maskTechnicalMarkdown(item.source);
      return { ...item, masked, tokens };
    });

    const chunks: Array<typeof maskedPending> = [];
    let chunk: typeof maskedPending = [];
    let chars = 0;
    for (const item of maskedPending) {
      if (chunk.length >= 16 || (chunk.length > 0 && chars + item.masked.length > MAX_CHUNK_CHARS)) {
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
      const batchCandidates = getCandidateTransports(settings).filter((name) =>
        supportsBatch(name, settings),
      );
      let translatedList: string[] | null = null;
      let batchTransport = "";
      for (const name of batchCandidates) {
        try {
          translatedList = await runFreeBatch(
            name,
            currentChunk.map((item) => item.masked),
            targetInfo.lang,
            settings,
            FALLBACK_TIMEOUT_MS,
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
          const item = currentChunk[i]!;
          const unmasked = unmaskTechnicalMarkdown(translatedList[i] ?? "", item.tokens);
          let finalText = unmasked.text;
          let intact = unmasked.ok;
          if (!intact) {
            try {
              const single = await translateFreeSegment(
                item.source,
                targetInfo.lang,
                settings,
                batchTransport,
              );
              finalText = single.text;
              intact = single.tokensIntact;
              winningTransport = single.transport;
            } catch {
              // keep best-effort unmasked text
            }
          }
          if (intact) setCached(item.cacheKey, finalText);
          for (const idx of item.indices) {
            results[idx] = {
              text: finalText,
              cached: false,
              skipped: false,
              tokensIntact: intact,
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
                tokensIntact: single.tokensIntact,
              };
            }
          } catch {
            for (const idx of item.indices) {
              results[idx] = {
                text: item.source,
                cached: false,
                skipped: false,
                tokensIntact: false,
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
      targetLang: targetInfo.lang,
    };
  }

  async function translateCommitSubjects(
    subjects: string[],
    settings: TranslatorSettings,
  ): Promise<string[]> {
    const parts = subjects.map((subject) =>
      settings.gitPreservePrefix
        ? extractConventionalCommitParts(subject)
        : { prefix: "", body: subject, suffix: "" },
    );
    const batch = await translateBatch({
      texts: parts.map((p) => p.body),
      settings,
      kind: "git",
    });
    return parts.map((p, i) => {
      const translatedBody = batch.results[i]?.text ?? p.body;
      return `${p.prefix}${translatedBody}${p.suffix}`;
    });
  }

  async function clearCache(): Promise<void> {
    cache.clear();
    sticky = { name: settingsDefaultSticky(), expiresAt: 0 };
    if (persistTimer !== null) {
      window.clearTimeout(persistTimer);
      persistTimer = null;
    }
    await api.storage.remove(CACHE_STORAGE_KEY).catch(() => undefined);
    notifyStats();
  }

  function settingsDefaultSticky(): FreeTransportName {
    return "google-gtx";
  }

  function getStats(): EngineStats {
    return {
      cacheEntries: cache.size,
      stickyTransport:
        Date.now() < sticky.expiresAt ? sticky.name : "auto",
    };
  }

  function subscribeStats(listener: () => void): () => void {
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
    subscribeStats,
  };
}

export type TranslationEngine = ReturnType<typeof createTranslationEngine>;
