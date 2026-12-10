import type { TranslationEngine } from "../engine";
import { shouldSkipTranslation } from "../masking";
import { resolveSurfaceDisplayMode } from "../settings";
import type { DisplayMode, PluginRuntimeApi, TranslatorSettings } from "../types";

type GitModeState = DisplayMode | "off";

function extractTooltipBodyText(bodyEl: HTMLElement): string {
  const blocks: string[] = [];
  for (const child of Array.from(bodyEl.children)) {
    const tag = child.tagName.toLowerCase();
    if (tag === "ul" || tag === "ol") {
      const items = Array.from(child.children)
        .filter((li) => li.tagName.toLowerCase() === "li")
        .map((li) => `- ${(li.textContent ?? "").replace(/\s+/g, " ").trim()}`)
        .filter((line) => line.length > 2);
      if (items.length > 0) blocks.push(items.join("\n"));
    } else {
      const text = (child.textContent ?? "").replace(/\s+/g, " ").trim();
      if (text) blocks.push(text);
    }
  }
  if (blocks.length > 0) return blocks.join("\n\n");
  return (bodyEl.textContent ?? "").replace(/\s+/g, " ").trim();
}

export function createGitGraphSurface(
  api: PluginRuntimeApi,
  engine: TranslationEngine,
) {
  let modeOverride: GitModeState | null = null;
  let lastSettingSignature = "";
  let batchTimer: number | null = null;
  const queuedRows = new Set<HTMLElement>();
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting && entry.target instanceof HTMLElement) {
          queuedRows.add(entry.target);
        }
      }
      scheduleBatch();
    },
    { rootMargin: "160px 0px" },
  );

  let latestSettings: TranslatorSettings | null = null;

  const getSettingMode = (settings: TranslatorSettings): GitModeState => {
    if (!settings.enabled || !settings.gitEnabled || !settings.gitAuto) return "off";
    return resolveSurfaceDisplayMode(settings, settings.gitDisplayMode);
  };

  const getEffectiveMode = (settings: TranslatorSettings): GitModeState => {
    if (!settings.enabled || !settings.gitEnabled) return "off";
    return modeOverride ?? getSettingMode(settings);
  };

  const renderToolbarToggle = (settings: TranslatorSettings): void => {
    const slot = document.querySelector<HTMLElement>('[data-snow-slot="git.graph.actions"]');
    if (!slot) return;
    if (!settings.enabled || !settings.gitEnabled) {
      slot.querySelector('[data-snow-tr-control="git"]')?.remove();
      return;
    }
    let btn = slot.querySelector<HTMLButtonElement>(".snow-tr-chip-btn");
    if (!btn) {
      btn = document.createElement("button");
      btn.type = "button";
      btn.className = "snow-tr-chip-btn";
      btn.setAttribute("data-snow-tr-control", "git");
      slot.append(btn);
    }
    const mode = getEffectiveMode(settings);
    btn.classList.toggle("is-active", mode !== "off");
    btn.textContent =
      mode === "replace"
        ? api.t("inline.gitModeReplace", { defaultValue: "Translated" })
        : mode === "bilingual"
          ? api.t("inline.gitModeBilingual", { defaultValue: "Bilingual" })
          : api.t("inline.gitModeOff", { defaultValue: "Original" });
    btn.onclick = (e) => {
      e.preventDefault();
      e.stopPropagation();
      const current = getEffectiveMode(settings);
      modeOverride =
        current === "replace"
          ? "bilingual"
          : current === "bilingual"
            ? "off"
            : "replace";
      if (modeOverride === "off") {
        clearRendered();
      }
      if (latestSettings) scan(latestSettings);
    };
  };

  const applyRowVisibility = (row: HTMLElement, mode: GitModeState): void => {
    const msgEl = row.querySelector<HTMLElement>(".git-graph-message");
    const trSpan = row.querySelector<HTMLElement>(".snow-tr-git-subject");
    if (!msgEl) return;
    if (mode === "replace" && trSpan) {
      msgEl.setAttribute("data-snow-tr-hidden", "true");
    } else {
      msgEl.removeAttribute("data-snow-tr-hidden");
    }
  };

  const applyRowTranslation = (
    row: HTMLElement,
    translated: string,
    mode: GitModeState,
  ): void => {
    const msgEl = row.querySelector<HTMLElement>(".git-graph-message");
    if (!msgEl) return;
    const orig = msgEl.getAttribute("data-snow-commit-subject") ?? msgEl.textContent ?? "";
    if (!translated || translated === orig) return;

    let trSpan = row.querySelector<HTMLElement>(".snow-tr-git-subject");
    if (!trSpan) {
      trSpan = document.createElement("span");
      trSpan.className = "snow-tr-git-subject";
      trSpan.setAttribute("data-snow-tr", "git-subject");
      msgEl.insertAdjacentElement("afterend", trSpan);
    }
    trSpan.textContent = translated;
    trSpan.title = orig;
    applyRowVisibility(row, mode);
  };

  const scheduleBatch = (): void => {
    if (batchTimer !== null) return;
    batchTimer = window.setTimeout(() => {
      batchTimer = null;
      const settings = latestSettings;
      if (!settings) {
        queuedRows.clear();
        return;
      }
      const mode = getEffectiveMode(settings);
      if (mode === "off") {
        queuedRows.clear();
        return;
      }
      const rows = [...queuedRows].filter((row) => row.isConnected);
      queuedRows.clear();
      if (rows.length === 0) return;

      const todo: Array<{ row: HTMLElement; subject: string; key: string }> = [];
      for (const row of rows) {
        const msgEl = row.querySelector<HTMLElement>(".git-graph-message");
        if (!msgEl) continue;
        const subject = (msgEl.getAttribute("data-snow-commit-subject") ?? msgEl.textContent ?? "").trim();
        if (!subject || shouldSkipTranslation(subject, settings.targetLang)) continue;
        const key = `${settings.engine}|${settings.targetLang}|${settings.gitPreservePrefix ? 1 : 0}|${subject}`;
        const existingSpan = row.querySelector<HTMLElement>(".snow-tr-git-subject");
        if (row.getAttribute("data-snow-tr-key") === key && existingSpan) {
          applyRowVisibility(row, mode);
          continue;
        }
        todo.push({ row, subject, key });
      }
      if (todo.length === 0) return;

      void engine
        .translateCommitSubjects(
          todo.map((item) => item.subject),
          settings,
        )
        .then((translatedList) => {
          const liveMode = latestSettings ? getEffectiveMode(latestSettings) : mode;
          if (liveMode === "off") return;
          for (let i = 0; i < todo.length; i++) {
            const item = todo[i]!;
            const text = translatedList[i] ?? "";
            if (!item.row.isConnected || !text) continue;
            item.row.setAttribute("data-snow-tr-key", item.key);
            applyRowTranslation(item.row, text, liveMode);
          }
        })
        .catch(() => undefined);
    }, 90);
  };

  const translateDetailsAndTooltips = (
    settings: TranslatorSettings,
    mode: GitModeState,
  ): void => {
    if (mode === "off") return;

    document
      .querySelectorAll<HTMLElement>('[data-snow-commit-body="true"]')
      .forEach((bodyEl) => {
        const raw = (bodyEl.textContent ?? "").trim();
        if (!raw || shouldSkipTranslation(raw, settings.targetLang)) return;
        const key = `${settings.engine}|${settings.targetLang}|${raw}`;
        const parent = bodyEl.parentElement;
        if (!parent) return;
        let trBody = parent.querySelector<HTMLElement>(".snow-tr-git-body");
        if (bodyEl.getAttribute("data-snow-tr-key") === key && trBody) {
          if (mode === "replace") {
            bodyEl.setAttribute("data-snow-tr-hidden", "true");
          } else {
            bodyEl.removeAttribute("data-snow-tr-hidden");
          }
          return;
        }
        bodyEl.setAttribute("data-snow-tr-key", key);
        void engine.translate({ text: raw, settings, kind: "git" }).then((res) => {
          const liveMode = latestSettings ? getEffectiveMode(latestSettings) : mode;
          if (!bodyEl.isConnected || !res.ok || res.skipped || liveMode === "off") return;
          if (!trBody || !trBody.isConnected) {
            trBody = document.createElement("div");
            trBody.className = "snow-tr-git-body";
            trBody.setAttribute("data-snow-tr", "git-body");
            bodyEl.insertAdjacentElement("afterend", trBody);
          }
          trBody.textContent = res.text;
          if (liveMode === "replace") {
            bodyEl.setAttribute("data-snow-tr-hidden", "true");
          } else {
            bodyEl.removeAttribute("data-snow-tr-hidden");
          }
        });
      });

    document
      .querySelectorAll<HTMLElement>("[data-snow-commit-tooltip-hash]")
      .forEach((tooltip) => {
        const subjectEl = tooltip.querySelector<HTMLElement>(".git-graph-tooltip-subject");
        if (subjectEl) {
          const subject = (subjectEl.textContent ?? "").trim();
          const key = `${settings.engine}|${settings.targetLang}|${settings.gitPreservePrefix ? 1 : 0}|${subject}`;
          if (subject && !shouldSkipTranslation(subject, settings.targetLang)) {
            const existing = tooltip.querySelector<HTMLElement>(".snow-tr-git-tooltip-subject");
            if (subjectEl.getAttribute("data-snow-tr-key") === key && existing) {
              if (mode === "replace") {
                subjectEl.setAttribute("data-snow-tr-hidden", "true");
              } else {
                subjectEl.removeAttribute("data-snow-tr-hidden");
              }
            } else {
              subjectEl.setAttribute("data-snow-tr-key", key);
              void engine.translateCommitSubjects([subject], settings).then(([translated]) => {
                const liveMode = latestSettings ? getEffectiveMode(latestSettings) : mode;
                if (!subjectEl.isConnected || !translated || translated === subject || liveMode === "off") {
                  return;
                }
                let trNode = tooltip.querySelector<HTMLElement>(".snow-tr-git-tooltip-subject");
                if (!trNode) {
                  trNode = document.createElement("div");
                  trNode.className = "snow-tr-git-tooltip-subject";
                  trNode.setAttribute("data-snow-tr", "git-tooltip");
                  subjectEl.insertAdjacentElement("afterend", trNode);
                }
                trNode.textContent = translated;
                if (liveMode === "replace") {
                  subjectEl.setAttribute("data-snow-tr-hidden", "true");
                } else {
                  subjectEl.removeAttribute("data-snow-tr-hidden");
                }
              });
            }
          }
        }

        const bodyEl = tooltip.querySelector<HTMLElement>(".git-graph-tooltip-body");
        if (bodyEl) {
          const bodyText = extractTooltipBodyText(bodyEl);
          const key = `${settings.engine}|${settings.targetLang}|${bodyText}`;
          if (bodyText && !shouldSkipTranslation(bodyText, settings.targetLang)) {
            const existing = tooltip.querySelector<HTMLElement>(".snow-tr-git-tooltip-body");
            if (bodyEl.getAttribute("data-snow-tr-key") === key && existing) {
              if (mode === "replace") {
                bodyEl.setAttribute("data-snow-tr-hidden", "true");
              } else {
                bodyEl.removeAttribute("data-snow-tr-hidden");
              }
            } else {
              bodyEl.setAttribute("data-snow-tr-key", key);
              void engine.translate({ text: bodyText, settings, kind: "git" }).then((res) => {
                const liveMode = latestSettings ? getEffectiveMode(latestSettings) : mode;
                if (!bodyEl.isConnected || !res.ok || res.skipped || liveMode === "off") return;
                let trNode = tooltip.querySelector<HTMLElement>(".snow-tr-git-tooltip-body");
                if (!trNode) {
                  trNode = document.createElement("div");
                  trNode.className = "snow-tr-git-tooltip-body";
                  trNode.setAttribute("data-snow-tr", "git-tooltip");
                  bodyEl.insertAdjacentElement("afterend", trNode);
                }
                trNode.textContent = res.text;
                if (liveMode === "replace") {
                  bodyEl.setAttribute("data-snow-tr-hidden", "true");
                } else {
                  bodyEl.removeAttribute("data-snow-tr-hidden");
                }
              });
            }
          }
        }
      });
  };

  const clearRendered = (): void => {
    document
      .querySelectorAll<HTMLElement>(
        '[data-snow-tr="git-subject"], [data-snow-tr="git-body"], [data-snow-tr="git-tooltip"]',
      )
      .forEach((el) => el.remove());
    document
      .querySelectorAll<HTMLElement>(
        ".git-graph-message[data-snow-tr-hidden], .git-graph-detail-message-body[data-snow-tr-hidden], .git-graph-tooltip-subject[data-snow-tr-hidden], .git-graph-tooltip-body[data-snow-tr-hidden]",
      )
      .forEach((el) => el.removeAttribute("data-snow-tr-hidden"));
    document
      .querySelectorAll<HTMLElement>("[data-snow-commit-hash][data-snow-tr-key], [data-snow-commit-body][data-snow-tr-key], .git-graph-tooltip-subject[data-snow-tr-key], .git-graph-tooltip-body[data-snow-tr-key]")
      .forEach((el) => el.removeAttribute("data-snow-tr-key"));
  };

  const scan = (settings: TranslatorSettings): void => {
    const nextSig = `${settings.enabled}|${settings.gitEnabled}|${settings.gitAuto}|${settings.displayMode}|${settings.gitDisplayMode}`;
    if (lastSettingSignature && lastSettingSignature !== nextSig) {
      modeOverride = null;
    }
    lastSettingSignature = nextSig;
    latestSettings = settings;

    renderToolbarToggle(settings);
    const mode = getEffectiveMode(settings);
    if (mode === "off") {
      observer.disconnect();
      clearRendered();
      return;
    }

    document
      .querySelectorAll<HTMLElement>("[data-snow-commit-hash]")
      .forEach((row) => {
        applyRowVisibility(row, mode);
        observer.observe(row);
      });
    translateDetailsAndTooltips(settings, mode);
  };

  const cleanup = (): void => {
    observer.disconnect();
    if (batchTimer !== null) {
      window.clearTimeout(batchTimer);
      batchTimer = null;
    }
    queuedRows.clear();
    clearRendered();
    document
      .querySelectorAll<HTMLElement>('[data-snow-tr-control="git"]')
      .forEach((el) => el.remove());
  };

  return { scan, cleanup };
}
