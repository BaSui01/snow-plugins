import type { TranslationEngine } from "../engine";
import { shouldSkipTranslation } from "../masking";
import type { PluginRuntimeApi, TranslatorSettings } from "../types";

export function createSelectionSurface(
  api: PluginRuntimeApi,
  engine: TranslationEngine,
) {
  let latestSettings: TranslatorSettings | null = null;
  let triggerBtn: HTMLButtonElement | null = null;
  let popover: HTMLDivElement | null = null;
  let lastSelectionText = "";
  let lastAnchorRect: DOMRect | null = null;
  let activeSeq = 0;

  const removeTrigger = (): void => {
    triggerBtn?.remove();
    triggerBtn = null;
  };

  const removePopover = (): void => {
    popover?.remove();
    popover = null;
  };

  const hideAll = (): void => {
    removeTrigger();
    removePopover();
  };

  const clampPosition = (
    left: number,
    top: number,
    width: number,
    height: number,
  ): { left: number; top: number } => {
    const pad = 10;
    const maxLeft = Math.max(pad, window.innerWidth - width - pad);
    const maxTop = Math.max(pad, window.innerHeight - height - pad);
    return {
      left: Math.min(Math.max(pad, left), maxLeft),
      top: Math.min(Math.max(pad, top), maxTop),
    };
  };

  const readActiveSelection = (
    allowInput: boolean,
  ): { text: string; rect: DOMRect } | null => {
    const active = document.activeElement;
    if (
      active instanceof HTMLTextAreaElement ||
      (active instanceof HTMLInputElement &&
        active.type !== "checkbox" &&
        active.type !== "radio")
    ) {
      if (!allowInput) return null;
      const start = active.selectionStart ?? 0;
      const end = active.selectionEnd ?? 0;
      const selected = active.value.slice(start, end).trim();
      if (selected.length < 2 || selected.length > 4000) return null;
      return { text: selected, rect: active.getBoundingClientRect() };
    }

    const sel = window.getSelection();
    if (!sel || sel.isCollapsed || sel.rangeCount === 0) return null;
    const text = sel.toString().trim();
    if (text.length < 2 || text.length > 4000) return null;
    const anchorNode = sel.anchorNode;
    const anchorEl =
      anchorNode instanceof HTMLElement ? anchorNode : anchorNode?.parentElement;
    if (anchorEl?.closest("[data-snow-tr], [data-snow-tr-control]")) {
      return null;
    }
    const range = sel.getRangeAt(0);
    const rect = range.getBoundingClientRect();
    if (rect.width === 0 && rect.height === 0) return null;
    return { text, rect };
  };

  const openPopoverFor = async (text: string, rect: DOMRect): Promise<void> => {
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
      defaultValue: "Translating...",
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
      kind: "general",
    });
    if (seq !== activeSeq || popover !== el || !el.isConnected) return;

    if (!res.ok) {
      title.textContent = api.t("inline.selectionTitle", {
        defaultValue: "Selection Translation",
      });
      body.className = "snow-tr-error";
      body.textContent = res.error || "Translation failed";
      return;
    }

    title.textContent = res.cached
      ? `${api.t("inline.selectionTitle", { defaultValue: "Selection Translation" })} · ${api.t("status.cached", { defaultValue: "Cached" })}`
      : `${api.t("inline.selectionTitle", { defaultValue: "Selection Translation" })} · ${res.transport}`;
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
      measured.height,
    );
    el.style.left = `${adjusted.left}px`;
    el.style.top = `${adjusted.top}px`;
  };

  const onMouseUp = (e: MouseEvent): void => {
    if (
      e.target instanceof HTMLElement &&
      e.target.closest(
        '[data-snow-tr="selection-popover"], [data-snow-tr-control="selection"]',
      )
    ) {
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

  const onMouseDown = (e: MouseEvent): void => {
    if (
      e.target instanceof HTMLElement &&
      e.target.closest(
        '[data-snow-tr="selection-popover"], [data-snow-tr-control="selection"]',
      )
    ) {
      return;
    }
    removePopover();
  };

  const onKeyDown = (e: KeyboardEvent): void => {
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

  const scan = (settings: TranslatorSettings): void => {
    latestSettings = settings;
    if (!settings.enabled || !settings.selectionEnabled) {
      hideAll();
    }
  };

  const cleanup = (): void => {
    document.removeEventListener("mouseup", onMouseUp, true);
    document.removeEventListener("mousedown", onMouseDown, true);
    document.removeEventListener("keydown", onKeyDown, true);
    hideAll();
  };

  return { scan, cleanup };
}
