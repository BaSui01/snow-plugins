import type { TranslationEngine } from "../engine";
import { extractDomMarkdown, renderSafeMarkdown } from "../markdown";
import { shouldSkipTranslation } from "../masking";
import { resolveSurfaceDisplayMode } from "../settings";
import type { DisplayMode, PluginRuntimeApi, TranslatorSettings } from "../types";

type PreviewState = {
  modeOverride: DisplayMode | "original" | null;
  lastKey: string;
  translated: string;
  loading: boolean;
  error: string;
  seq: number;
};

export function createMarkdownPreviewSurface(
  api: PluginRuntimeApi,
  engine: TranslationEngine,
) {
  const states = new WeakMap<HTMLElement, PreviewState>();
  let lastSettingMode: DisplayMode | null = null;

  const getState = (el: HTMLElement): PreviewState => {
    let st = states.get(el);
    if (!st) {
      st = {
        modeOverride: null,
        lastKey: "",
        translated: "",
        loading: false,
        error: "",
        seq: 0,
      };
      states.set(el, st);
    }
    return st;
  };

  const effectiveMode = (
    el: HTMLElement,
    settings: TranslatorSettings,
  ): DisplayMode | "original" => {
    const st = getState(el);
    return (
      st.modeOverride ??
      resolveSurfaceDisplayMode(settings, settings.markdownPreviewDisplayMode)
    );
  };

  const renderPreviewBlock = (
    el: HTMLElement,
    settings: TranslatorSettings,
  ): void => {
    const st = getState(el);
    const parent = el.parentElement;
    if (!parent) return;
    const mode = effectiveMode(el, settings);

    if (mode === "replace" && st.translated && !st.error) {
      el.setAttribute("data-snow-tr-hidden", "true");
    } else {
      el.removeAttribute("data-snow-tr-hidden");
    }

    let trBlock = parent.querySelector<HTMLElement>(".snow-tr-md-preview-block");
    if (
      mode === "original" ||
      (!st.translated && !st.loading && !st.error)
    ) {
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
        defaultValue: "Translating...",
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
        defaultValue: "Bilingual",
      });
      trBlock.append(badge);
    }
    const mdBody = document.createElement("div");
    mdBody.className = "snow-tr-md-body";
    renderSafeMarkdown(mdBody, st.translated);
    trBlock.append(mdBody);
  };

  const translateNow = async (
    el: HTMLElement,
    settings: TranslatorSettings,
  ): Promise<void> => {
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

  const updateControl = (
    el: HTMLElement,
    settings: TranslatorSettings,
  ): void => {
    const parent = el.parentElement;
    if (!parent) return;
    let bar = parent.querySelector<HTMLElement>('[data-snow-tr-control="md-preview"]');
    if (!bar) {
      bar = document.createElement("div");
      bar.className = "snow-tr-md-preview-bar";
      bar.setAttribute("data-snow-tr-control", "md-preview");
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "snow-tr-chip-btn";
      bar.append(btn);
      el.insertAdjacentElement("beforebegin", bar);
    }
    const btn = bar.querySelector<HTMLButtonElement>("button")!;
    const st = getState(el);
    const mode = effectiveMode(el, settings);
    if (st.loading) {
      btn.textContent = api.t("inline.translating", {
        defaultValue: "Translating...",
      });
      btn.classList.add("is-loading");
      btn.classList.remove("is-active");
    } else if (st.translated && mode !== "original") {
      btn.classList.remove("is-loading");
      btn.classList.add("is-active");
      btn.textContent =
        mode === "bilingual"
          ? api.t("inline.bilingual", { defaultValue: "Bilingual" })
          : api.t("inline.replace", { defaultValue: "Translated" });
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
        settings.markdownPreviewDisplayMode,
      );
      void translateNow(el, settings);
    };
  };

  const scan = (settings: TranslatorSettings): void => {
    if (!settings.enabled || !settings.markdownPreviewEnabled) {
      cleanup();
      return;
    }
    const nextMode = resolveSurfaceDisplayMode(
      settings,
      settings.markdownPreviewDisplayMode,
    );
    const modeChanged = lastSettingMode !== null && lastSettingMode !== nextMode;
    lastSettingMode = nextMode;

    document
      .querySelectorAll<HTMLElement>(".file-viewer-markdown")
      .forEach((el) => {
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

  const cleanup = (): void => {
    document
      .querySelectorAll<HTMLElement>('[data-snow-tr="md-preview"]')
      .forEach((el) => el.remove());
    document
      .querySelectorAll<HTMLElement>('[data-snow-tr-control="md-preview"]')
      .forEach((el) => el.remove());
    document
      .querySelectorAll<HTMLElement>(".file-viewer-markdown[data-snow-tr-hidden]")
      .forEach((el) => el.removeAttribute("data-snow-tr-hidden"));
  };

  return { scan, cleanup };
}
