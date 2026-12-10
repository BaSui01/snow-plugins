import { createTranslationEngine } from "../engine";
import { shouldSkipTranslation } from "../masking";
import { loadSettings } from "../settings";
import type { ChatInputActionContext, ChatInputActionResult } from "../types";

const cancelled = (): DOMException =>
  new DOMException("Translation cancelled", "AbortError");

const checkActive = (signal: AbortSignal): void => {
  if (signal.aborted) throw cancelled();
};

const isAbort = (error: unknown): boolean =>
  (error as { name?: string } | null)?.name === "AbortError";

/**
 * Native input-toolbar action (`chatInputAction: "translateDraft"`).
 *
 * Uses Snow App's built-in `ChatInputPluginAction` toolbar button next to the
 * model selector rather than injecting DOM above the input box.
 */
export async function translateDraft(
  context: ChatInputActionContext,
): Promise<ChatInputActionResult> {
  const { api, signal, onStatus } = context;
  onStatus("");
  checkActive(signal);

  if (!api.write?.run) {
    return {
      details: {
        originalText: "",
        warnings: ["chatInput write API unavailable"],
      },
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

  // Smart bidirectional: if draft is already in draftTargetLang, translate back to targetLang
  const target = shouldSkipTranslation(text, settings.draftTargetLang)
    ? settings.targetLang
    : settings.draftTargetLang;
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
        kind: "general",
      });
    }
  } catch (error) {
    if (signal.aborted || isAbort(error)) throw cancelled();
    return {
      details: {
        originalText: text,
        warnings: [error instanceof Error ? error.message : String(error)],
      },
    };
  }

  checkActive(signal);
  if (!res.ok || !res.text.trim()) {
    return {
      details: {
        originalText: text,
        warnings: res.error ? [res.error] : [],
      },
    };
  }
  if (res.text === text) {
    return { preview: res.text, details: { originalText: text } };
  }

  const applied = await api.write.run("chatInput.applyDraft", {
    draftToken,
    text: res.text,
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
      const response = await api.write!.run("chatInput.restoreDraft", {
        restoreToken,
      });
      if (!response.ok) throw new Error("");
    },
  };
}
