import type { TranslationEngine } from "../engine";
import { extractDomMarkdown, renderSafeMarkdown } from "../markdown";
import { shouldSkipTranslation } from "../masking";
import { resolveSurfaceDisplayMode } from "../settings";
import type { DisplayMode, PluginRuntimeApi, TranslatorSettings } from "../types";

type MsgState = {
  mode: DisplayMode | "original" | null;
  translated: string;
  transport: string;
  lastKey: string;
  loading: boolean;
  error: string;
};

export function createAssistantMessagesSurface(
  api: PluginRuntimeApi,
  engine: TranslationEngine,
) {
  const states = new WeakMap<HTMLElement, MsgState>();
  let lastSettingMode: DisplayMode | null = null;

  const getState = (msgEl: HTMLElement): MsgState => {
    let st = states.get(msgEl);
    if (!st) {
      st = {
        mode: null,
        translated: "",
        transport: "",
        lastKey: "",
        loading: false,
        error: "",
      };
      states.set(msgEl, st);
    }
    return st;
  };

  const renderBlock = (msgEl: HTMLElement, settings: TranslatorSettings): void => {
    const st = getState(msgEl);
    const summaryEl = msgEl.querySelector<HTMLElement>(".ai-message-summary");
    if (!summaryEl) return;

    const settingMode = resolveSurfaceDisplayMode(settings, settings.assistantDisplayMode);
    const activeMode = st.mode ?? (st.translated ? settingMode : "original");
    if (activeMode === "replace" && st.translated && !st.error) {
      summaryEl.setAttribute("data-snow-tr-hidden", "true");
    } else {
      summaryEl.removeAttribute("data-snow-tr-hidden");
    }

    let container = msgEl.querySelector<HTMLElement>(".snow-tr-message-block");
    if (activeMode === "original" || (!st.translated && !st.loading && !st.error)) {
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
    title.textContent = st.loading
      ? api.t("inline.translating", { defaultValue: "Translating..." })
      : st.transport
        ? `${api.t("inline.replace", { defaultValue: "Translated" })} · ${st.transport}`
        : api.t("inline.replace", { defaultValue: "Translated" });
    header.append(title);

    const actions = document.createElement("span");
    actions.className = "snow-tr-block-actions";
    if (!st.loading && st.translated) {
      const modeBtn = document.createElement("button");
      modeBtn.type = "button";
      modeBtn.className = "snow-tr-mini-btn";
      modeBtn.textContent =
        activeMode === "bilingual"
          ? api.t("inline.replace", { defaultValue: "Translated" })
          : api.t("inline.bilingual", { defaultValue: "Bilingual" });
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

  const translateMessage = async (
    msgEl: HTMLElement,
    settings: TranslatorSettings,
  ): Promise<void> => {
    const summaryEl = msgEl.querySelector<HTMLElement>(".ai-message-summary");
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

  const scan = (settings: TranslatorSettings): void => {
    if (!settings.enabled || !settings.assistantEnabled) {
      cleanup();
      return;
    }

    const nextSettingMode = resolveSurfaceDisplayMode(settings, settings.assistantDisplayMode);
    const modeChanged = lastSettingMode !== null && lastSettingMode !== nextSettingMode;
    lastSettingMode = nextSettingMode;

    document
      .querySelectorAll<HTMLElement>(
        '[data-snow-anchor="chat.message"][data-snow-message-role="assistant"]',
      )
      .forEach((msgEl) => {
        const st = getState(msgEl);
        if (modeChanged && st.translated && st.mode !== "original") {
          st.mode = nextSettingMode;
          renderBlock(msgEl, settings);
        }
        const slot = msgEl.querySelector<HTMLElement>('[data-snow-slot="chat.message.actions"]');
        if (slot) {
          let btn = slot.querySelector<HTMLButtonElement>(".snow-tr-msg-btn");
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
            const st = getState(msgEl);
            if (st.translated && st.mode !== "original") {
              st.mode = "original";
              renderBlock(msgEl, settings);
            } else {
              void translateMessage(msgEl, settings);
            }
          };
        }

        if (
          settings.assistantAuto &&
          !st.translated &&
          !st.loading &&
          st.mode !== "original" &&
          !msgEl.querySelector(".thinking-block-title--shimmer")
        ) {
          void translateMessage(msgEl, settings);
        }
      });
  };

  const cleanup = (): void => {
    document.querySelectorAll<HTMLElement>('[data-snow-tr="message"]').forEach((el) => el.remove());
    document
      .querySelectorAll<HTMLElement>('[data-snow-tr-control="message"]')
      .forEach((el) => el.remove());
    document
      .querySelectorAll<HTMLElement>(".ai-message-summary[data-snow-tr-hidden]")
      .forEach((el) => el.removeAttribute("data-snow-tr-hidden"));
  };

  return { scan, cleanup };
}
