import { createTranslationEngine } from "./engine";
import { loadSettings } from "./settings";
import { createAssistantMessagesSurface } from "./surfaces/assistantMessages";
import { createChatWidgetsSurface } from "./surfaces/chatWidgets";
import { createGitGraphSurface } from "./surfaces/gitGraph";
import { createMarkdownPreviewSurface } from "./surfaces/markdownPreview";
import { createSelectionSurface } from "./surfaces/selection";
import { createSidebarTitlesSurface } from "./surfaces/sidebarTitles";
import { createThinkingSurface } from "./surfaces/thinking";
import type {
  PluginRuntimeApi,
  RendererHookContext,
  TranslatorBridge,
  TranslatorSettings,
} from "./types";

declare global {
  interface Window {
    __snowTranslatorBridge?: TranslatorBridge;
  }
}

export async function start(
  api: PluginRuntimeApi,
  context: RendererHookContext,
): Promise<() => void> {
  let settings: TranslatorSettings = await loadSettings(api);
  if (context.signal.aborted) {
    return () => undefined;
  }

  const engine = createTranslationEngine(api);
  const thinking = createThinkingSurface(api, engine);
  const gitGraph = createGitGraphSurface(api, engine);
  const assistantMessages = createAssistantMessagesSurface(api, engine);
  const sidebarTitles = createSidebarTitlesSurface(engine);
  const selection = createSelectionSurface(api, engine);
  const chatWidgets = createChatWidgetsSurface(engine);
  const markdownPreview = createMarkdownPreviewSurface(api, engine);

  // Clean up any legacy DOM button previously injected into chat.input.actions
  document
    .querySelectorAll<HTMLElement>('[data-snow-tr-control="draft"]')
    .forEach((el) => el.remove());

  const runScan = (): void => {
    if (context.signal.aborted) return;
    thinking.scan(settings);
    gitGraph.scan(settings);
    assistantMessages.scan(settings);
    sidebarTitles.scan(settings);
    selection.scan(settings);
    chatWidgets.scan(settings);
    markdownPreview.scan(settings);
  };

  let scanTimer: number | null = null;
  const scheduleScan = (): void => {
    if (context.signal.aborted || scanTimer !== null) return;
    scanTimer = window.setTimeout(() => {
      scanTimer = null;
      runScan();
    }, 60);
  };

  const isOwnedMutation = (mutations: MutationRecord[]): boolean => {
    for (const m of mutations) {
      const target =
        m.target instanceof HTMLElement ? m.target : m.target.parentElement;
      if (!target) continue;
      if (target.closest("[data-snow-tr], [data-snow-tr-control]")) {
        continue;
      }
      return false;
    }
    return true;
  };

  const observer = new MutationObserver((mutations) => {
    if (isOwnedMutation(mutations)) return;
    scheduleScan();
  });

  observer.observe(document.body, {
    childList: true,
    subtree: true,
    characterData: true,
  });

  const bridge: TranslatorBridge = {
    translate: (text, overrideSettings) =>
      engine.translate({ text, settings: overrideSettings, kind: "general" }),
    clearCache: () => engine.clearCache(),
    getStats: () => engine.getStats(),
    refreshSidebarNow: () => sidebarTitles.refreshNow(settings),
    subscribeStats: (listener) => engine.subscribeStats(listener),
  };
  window.__snowTranslatorBridge = bridge;

  const unsubscribeStorage = context.onStorageChange(() => {
    void loadSettings(api).then((next) => {
      if (context.signal.aborted) return;
      settings = next;
      runScan();
    });
  });

  runScan();

  return () => {
    observer.disconnect();
    unsubscribeStorage();
    if (scanTimer !== null) {
      window.clearTimeout(scanTimer);
      scanTimer = null;
    }
    thinking.cleanup();
    gitGraph.cleanup();
    assistantMessages.cleanup();
    sidebarTitles.cleanup();
    selection.cleanup();
    chatWidgets.cleanup();
    markdownPreview.cleanup();
    if (window.__snowTranslatorBridge === bridge) {
      delete window.__snowTranslatorBridge;
    }
  };
}
