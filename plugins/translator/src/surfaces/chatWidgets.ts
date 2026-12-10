import type { TranslationEngine } from "../engine";
import { shouldSkipTranslation } from "../masking";
import { resolveSurfaceDisplayMode } from "../settings";
import type { DisplayMode, TranslatorSettings } from "../types";

const WIDGET_SELECTORS = [
  ".tool-call-user-question-heading > strong",
  ".tool-call-user-question-option > span",
  ".auqg-tab-label",
  ".ai-error-notice-summary",
  ".ai-error-notice-detail-text",
].join(", ");

export function createChatWidgetsSurface(engine: TranslationEngine) {
  let batchTimer: number | null = null;
  let latestSettings: TranslatorSettings | null = null;
  const pendingEls = new Set<HTMLElement>();

  const applyVisibility = (el: HTMLElement, mode: DisplayMode): void => {
    const trSpan = el.nextElementSibling;
    const isOwned =
      trSpan instanceof HTMLElement &&
      trSpan.getAttribute("data-snow-tr") === "widget";
    if (mode === "replace" && isOwned) {
      el.setAttribute("data-snow-tr-hidden", "true");
    } else {
      el.removeAttribute("data-snow-tr-hidden");
    }
  };

  const applyTranslation = (
    el: HTMLElement,
    original: string,
    translated: string,
    mode: DisplayMode,
  ): void => {
    if (!translated || translated === original) return;
    const next = el.nextElementSibling;
    let trSpan: HTMLElement;
    if (
      next instanceof HTMLElement &&
      next.getAttribute("data-snow-tr") === "widget"
    ) {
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

  const flushBatch = (): void => {
    batchTimer = null;
    const settings = latestSettings;
    if (
      !settings ||
      !settings.enabled ||
      !settings.widgetsEnabled ||
      !settings.widgetsAuto
    ) {
      pendingEls.clear();
      return;
    }
    const mode = resolveSurfaceDisplayMode(settings, settings.widgetsDisplayMode);
    const items = [...pendingEls].filter((el) => el.isConnected);
    pendingEls.clear();
    if (items.length === 0) return;

    const todo: Array<{ el: HTMLElement; original: string; key: string }> = [];
    for (const el of items) {
      const original = (el.textContent ?? "").trim();
      if (!original || shouldSkipTranslation(original, settings.targetLang)) continue;
      const key = `${settings.engine}|${settings.targetLang}|${original}`;
      const next = el.nextElementSibling;
      if (
        el.getAttribute("data-snow-tr-key") === key &&
        next instanceof HTMLElement &&
        next.getAttribute("data-snow-tr") === "widget"
      ) {
        applyVisibility(el, mode);
        continue;
      }
      todo.push({ el, original, key });
    }
    if (todo.length === 0) return;

    void engine
      .translateBatch({
        texts: todo.map((t) => t.original),
        settings,
        kind: "general",
      })
      .then((res) => {
        const liveSettings = latestSettings;
        if (
          !liveSettings ||
          !liveSettings.enabled ||
          !liveSettings.widgetsEnabled ||
          !liveSettings.widgetsAuto
        ) {
          return;
        }
        const liveMode = resolveSurfaceDisplayMode(
          liveSettings,
          liveSettings.widgetsDisplayMode,
        );
        for (let i = 0; i < todo.length; i++) {
          const item = todo[i]!;
          const out = res.results[i];
          if (!item.el.isConnected || !out || out.skipped) continue;
          item.el.setAttribute("data-snow-tr-key", item.key);
          applyTranslation(item.el, item.original, out.text, liveMode);
        }
      })
      .catch(() => undefined);
  };

  const scan = (settings: TranslatorSettings): void => {
    latestSettings = settings;
    if (!settings.enabled || !settings.widgetsEnabled) {
      cleanup();
      return;
    }
    const mode = resolveSurfaceDisplayMode(settings, settings.widgetsDisplayMode);
    const elements = document.querySelectorAll<HTMLElement>(WIDGET_SELECTORS);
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

  const cleanup = (): void => {
    if (batchTimer !== null) {
      window.clearTimeout(batchTimer);
      batchTimer = null;
    }
    pendingEls.clear();
    document
      .querySelectorAll<HTMLElement>('[data-snow-tr="widget"]')
      .forEach((el) => el.remove());
    document
      .querySelectorAll<HTMLElement>(WIDGET_SELECTORS)
      .forEach((el) => {
        el.removeAttribute("data-snow-tr-hidden");
        el.removeAttribute("data-snow-tr-key");
      });
  };

  return { scan, cleanup };
}
