import type { TranslationEngine } from "../engine";
import { extractDomMarkdown, renderSafeMarkdown } from "../markdown";
import { shouldSkipTranslation } from "../masking";
import { resolveSurfaceDisplayMode } from "../settings";
import type { DisplayMode, PluginRuntimeApi, TranslatorSettings } from "../types";

type BlockState = {
  modeOverride: DisplayMode | "original" | null;
  lastKey: string;
  lastSource: string;
  translated: string;
  loading: boolean;
  error: string;
  debounceTimer: number | null;
  seq: number;
};

export function createThinkingSurface(
  api: PluginRuntimeApi,
  engine: TranslationEngine,
) {
  const states = new WeakMap<HTMLElement, BlockState>();
  const previewTimers = new WeakMap<HTMLElement, number>();
  const previewSeqs = new WeakMap<HTMLElement, number>();
  let lastSettingMode: DisplayMode | null = null;

  const getState = (block: HTMLElement): BlockState => {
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
        seq: 0,
      };
      states.set(block, st);
    }
    return st;
  };

  const effectiveMode = (block: HTMLElement, settings: TranslatorSettings): DisplayMode | "original" => {
    const st = getState(block);
    return st.modeOverride ?? resolveSurfaceDisplayMode(settings, settings.thinkingDisplayMode);
  };

  const applyVisibilityAndRender = (
    block: HTMLElement,
    settings: TranslatorSettings,
  ): void => {
    const st = getState(block);
    const body = block.querySelector<HTMLElement>(".thinking-block-body");
    const contentWrap = block.querySelector<HTMLElement>(".thinking-block-content");
    let trNode = block.querySelector<HTMLElement>(".snow-tr-thinking-block");
    const mode = effectiveMode(block, settings);

    if (body) {
      if (mode === "replace" && st.translated && !st.error) {
        body.setAttribute("data-snow-tr-hidden", "true");
      } else {
        body.removeAttribute("data-snow-tr-hidden");
      }
    }

    if (!contentWrap || mode === "original" || (!st.translated && !st.loading && !st.error)) {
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

    let mdContainer = trNode.querySelector<HTMLElement>(".snow-tr-md-body");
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

  const updateHeaderButton = (
    block: HTMLElement,
    settings: TranslatorSettings,
  ): void => {
    const slot = block.querySelector<HTMLElement>('[data-snow-slot="thinking.header.actions"]');
    if (!slot) return;
    const st = getState(block);
    let btn = slot.querySelector<HTMLButtonElement>(".snow-tr-chip-btn");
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
      btn.textContent =
        mode === "bilingual"
          ? api.t("inline.bilingual", { defaultValue: "Bilingual" })
          : api.t("inline.replace", { defaultValue: "Translated" });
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

  const translateBlockNow = async (
    block: HTMLElement,
    settings: TranslatorSettings,
  ): Promise<void> => {
    const body = block.querySelector<HTMLElement>(".thinking-block-body");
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

  const handlePreview = (
    block: HTMLElement,
    settings: TranslatorSettings,
  ): void => {
    const preview = block.querySelector<HTMLElement>(".thinking-block-preview");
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
    if (existingTimer !== undefined) window.clearTimeout(existingTimer);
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

  const scan = (settings: TranslatorSettings): void => {
    const blocks = document.querySelectorAll<HTMLElement>('[data-snow-thinking-block="true"]');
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

      const body = block.querySelector<HTMLElement>(".thinking-block-body");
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
        isStreaming ? 650 : 80,
      );
    });
  };

  const cleanup = (): void => {
    document.querySelectorAll<HTMLElement>('[data-snow-tr="thinking"]').forEach((el) => el.remove());
    document
      .querySelectorAll<HTMLElement>('[data-snow-tr-control="thinking"]')
      .forEach((el) => el.remove());
    document
      .querySelectorAll<HTMLElement>(".thinking-block-body[data-snow-tr-hidden]")
      .forEach((el) => el.removeAttribute("data-snow-tr-hidden"));
    document
      .querySelectorAll<HTMLElement>(".thinking-block-preview[data-snow-tr-orig]")
      .forEach((el) => {
        const orig = el.getAttribute("data-snow-tr-orig");
        if (orig !== null) el.textContent = orig;
        el.removeAttribute("data-snow-tr-orig");
        el.removeAttribute("data-snow-tr-last");
      });
  };

  return { scan, cleanup };
}
