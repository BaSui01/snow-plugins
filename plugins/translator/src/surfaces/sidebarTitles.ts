import type { TranslationEngine } from "../engine";
import { shouldSkipTranslation } from "../masking";
import { resolveSurfaceDisplayMode } from "../settings";
import type { TranslatorSettings } from "../types";

export function createSidebarTitlesSurface(engine: TranslationEngine) {
  let latestSettings: TranslatorSettings | null = null;
  let batchTimer: number | null = null;
  const queued = new Set<HTMLElement>();
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting && entry.target instanceof HTMLElement) {
          queued.add(entry.target);
        }
      }
      scheduleBatch();
    },
    { rootMargin: "120px 0px" },
  );

  const getOriginalTitle = (titleEl: HTMLElement): string => {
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

  const applyTitleVisibility = (titleEl: HTMLElement, settings: TranslatorSettings): void => {
    const mode = resolveSurfaceDisplayMode(settings, settings.sidebarDisplayMode);
    const sub = titleEl.parentElement?.querySelector<HTMLElement>(".snow-tr-sidebar-title");
    if (mode === "replace" && sub) {
      titleEl.setAttribute("data-snow-tr-hidden", "true");
    } else {
      titleEl.removeAttribute("data-snow-tr-hidden");
    }
  };

  const applyTitleTranslation = (
    titleEl: HTMLElement,
    original: string,
    translated: string,
    settings: TranslatorSettings,
  ): void => {
    if (!translated || translated === original) return;
    titleEl.setAttribute("data-snow-tr-orig", original);
    const parent = titleEl.parentElement;
    if (!parent) return;
    let sub = parent.querySelector<HTMLElement>(".snow-tr-sidebar-title");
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

  const flushElements = (elements: HTMLElement[], settings: TranslatorSettings): void => {
    const todo: Array<{ el: HTMLElement; original: string; key: string }> = [];
    for (const el of elements) {
      if (!el.isConnected) continue;
      const original = getOriginalTitle(el);
      if (!original || shouldSkipTranslation(original, settings.targetLang)) continue;
      const key = `${settings.engine}|${settings.targetLang}|${original}`;
      const existing = el.parentElement?.querySelector<HTMLElement>(".snow-tr-sidebar-title");
      if (el.getAttribute("data-snow-tr-key") === key && existing) {
        applyTitleTranslation(el, original, existing.textContent ?? "", settings);
        continue;
      }
      todo.push({ el, original, key });
    }
    if (todo.length === 0) return;

    void engine
      .translateBatch({
        texts: todo.map((item) => item.original),
        settings,
        kind: "title",
      })
      .then((res) => {
        for (let i = 0; i < todo.length; i++) {
          const item = todo[i]!;
          const out = res.results[i];
          if (!item.el.isConnected || !out || out.skipped) continue;
          item.el.setAttribute("data-snow-tr-key", item.key);
          applyTitleTranslation(item.el, item.original, out.text, settings);
        }
      })
      .catch(() => undefined);
  };

  const scheduleBatch = (): void => {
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

  const scan = (settings: TranslatorSettings): void => {
    latestSettings = settings;
    if (!settings.enabled || !settings.sidebarEnabled) {
      observer.disconnect();
      cleanup();
      return;
    }
    document
      .querySelectorAll<HTMLElement>('[data-snow-conversation-title="true"]')
      .forEach((el) => {
        applyTitleVisibility(el, settings);
        if (settings.sidebarAuto) observer.observe(el);
      });
    if (!settings.sidebarAuto) {
      observer.disconnect();
    }
  };

  const refreshNow = (settings: TranslatorSettings): void => {
    latestSettings = settings;
    if (!settings.enabled || !settings.sidebarEnabled) return;
    const all = Array.from(
      document.querySelectorAll<HTMLElement>('[data-snow-conversation-title="true"]'),
    );
    flushElements(all, settings);
  };

  const cleanup = (): void => {
    observer.disconnect();
    if (batchTimer !== null) {
      window.clearTimeout(batchTimer);
      batchTimer = null;
    }
    queued.clear();
    document
      .querySelectorAll<HTMLElement>('[data-snow-tr="sidebar-title"]')
      .forEach((el) => el.remove());
    document
      .querySelectorAll<HTMLElement>('[data-snow-conversation-title="true"]')
      .forEach((el) => {
        el.removeAttribute("data-snow-tr-hidden");
        el.removeAttribute("data-snow-tr-key");
        el.removeAttribute("data-snow-tr-orig");
      });
  };

  return { scan, refreshNow, cleanup };
}
