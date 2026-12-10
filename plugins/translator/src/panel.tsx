import { createTranslationEngine } from "./engine";
import { getReact, h } from "./jsx";
import {
  readHostChannelModels,
  readHostProfiles,
  type HostProfileOption,
} from "./profiles";
import { loadSettings, saveSettings, SUPPORTED_LANGUAGES } from "./settings";
import type {
  EngineStats,
  PluginRuntimeApi,
  SurfaceDisplayMode,
  TranslateResult,
  TranslatorBridge,
  TranslatorSettings,
} from "./types";

type PanelProps = {
  api: PluginRuntimeApi;
};

export function TranslatorPanel({ api }: PanelProps): unknown {
  const React = getReact();
  const [tab, setTab] = React.useState<"quick" | "settings">("quick");
  const [settings, setSettings] = React.useState<TranslatorSettings | null>(null);
  const [inputText, setInputText] = React.useState("");
  const [result, setResult] = React.useState<TranslateResult | null>(null);
  const [translating, setTranslating] = React.useState(false);
  const [copied, setCopied] = React.useState(false);
  const [notice, setNotice] = React.useState("");
  const [stats, setStats] = React.useState<EngineStats>({
    cacheEntries: 0,
    stickyTransport: "auto",
  });
  const [profiles, setProfiles] = React.useState<HostProfileOption[]>([]);
  const [channelModels, setChannelModels] = React.useState<string[]>([]);
  const [loadingModels, setLoadingModels] = React.useState(false);

  const fallbackEngineRef = React.useRef<ReturnType<typeof createTranslationEngine> | null>(null);
  const getBridge = React.useCallback((): TranslatorBridge => {
    const winBridge = (window as unknown as { __snowTranslatorBridge?: TranslatorBridge })
      .__snowTranslatorBridge;
    if (winBridge) return winBridge;
    if (!fallbackEngineRef.current) {
      fallbackEngineRef.current = createTranslationEngine(api);
    }
    const eng = fallbackEngineRef.current;
    return {
      translate: (text, s) => eng.translate({ text, settings: s, kind: "general" }),
      clearCache: () => eng.clearCache(),
      getStats: () => eng.getStats(),
      refreshSidebarNow: () => undefined,
      subscribeStats: (listener) => eng.subscribeStats(listener),
    };
  }, [api]);

  React.useEffect(() => {
    let active = true;
    void loadSettings(api).then((loaded) => {
      if (active) setSettings(loaded);
    });
    void readHostProfiles(api).then((list) => {
      if (active) setProfiles(list);
    });
    const bridge = getBridge();
    setStats(bridge.getStats());
    const unsub = bridge.subscribeStats(() => {
      if (active) setStats(getBridge().getStats());
    });
    return () => {
      active = false;
      unsub();
    };
  }, [api, getBridge]);

  const effectiveProfileName = React.useMemo(() => {
    if (!settings) return "";
    if (settings.aiProfile) return settings.aiProfile;
    return profiles.find((p) => p.isActive)?.profileName ?? profiles[0]?.profileName ?? "";
  }, [settings, profiles]);

  const refreshModels = React.useCallback(
    async (profileName: string) => {
      if (!profileName) {
        setChannelModels([]);
        return;
      }
      setLoadingModels(true);
      try {
        const fetched = await readHostChannelModels(api, profileName);
        const profile = profiles.find((p) => p.profileName === profileName);
        const merged = [...new Set([...(profile?.models ?? []), ...fetched])];
        setChannelModels(merged);
      } finally {
        setLoadingModels(false);
      }
    },
    [api, profiles],
  );

  React.useEffect(() => {
    if (settings?.engine === "ai" && effectiveProfileName) {
      void refreshModels(effectiveProfileName);
    }
  }, [settings?.engine, effectiveProfileName, refreshModels]);

  const updateSettings = React.useCallback(
    (patch: Partial<TranslatorSettings>) => {
      setSettings((prev) => {
        if (!prev) return prev;
        const next = { ...prev, ...patch };
        void saveSettings(api, next);
        return next;
      });
    },
    [api],
  );

  const handleTranslate = React.useCallback(async () => {
    if (!settings || !inputText.trim() || translating) return;
    setTranslating(true);
    setCopied(false);
    try {
      const res = await getBridge().translate(inputText, settings);
      setResult(res);
      setStats(getBridge().getStats());
    } finally {
      setTranslating(false);
    }
  }, [settings, inputText, translating, getBridge]);

  const handleCopy = React.useCallback(async () => {
    if (!result?.text) return;
    try {
      await navigator.clipboard.writeText(result.text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      // ignore clipboard errors
    }
  }, [result]);

  const handleClearCache = React.useCallback(async () => {
    await getBridge().clearCache();
    setStats(getBridge().getStats());
    setNotice(api.t("settings.cacheCleared", { defaultValue: "Cache cleared" }));
    window.setTimeout(() => setNotice(""), 2000);
  }, [api, getBridge]);

  const handleRefreshSidebar = React.useCallback(() => {
    getBridge().refreshSidebarNow();
    setNotice(api.t("quick.sidebarBatchDone", { defaultValue: "Sidebar titles refreshed" }));
    window.setTimeout(() => setNotice(""), 2000);
  }, [api, getBridge]);

  if (!settings) {
    return h("div", { className: "snow-tr-panel" }, "Loading...");
  }

  const checkboxRow = (
    label: string,
    checked: boolean,
    onChange: (val: boolean) => void,
    disabled = false,
  ) =>
    h(
      "label",
      { className: `snow-tr-check${disabled ? " is-disabled" : ""}` },
      h("input", {
        type: "checkbox",
        checked,
        disabled,
        onChange: (e: { target: HTMLInputElement }) => onChange(e.target.checked),
      }),
      h("span", null, label),
    );

  const surfaceModeRow = (
    value: SurfaceDisplayMode,
    onChange: (mode: SurfaceDisplayMode) => void,
    disabled = false,
  ) =>
    h(
      "div",
      { className: `snow-tr-field snow-tr-sub-field${disabled ? " is-disabled" : ""}` },
      h(
        "label",
        { className: "snow-tr-label" },
        api.t("settings.surfaceDisplayMode", { defaultValue: "Display Mode" }),
      ),
      h(
        "select",
        {
          className: "snow-tr-select",
          value,
          disabled,
          onChange: (e: { target: HTMLSelectElement }) => {
            const v = e.target.value;
            onChange(v === "replace" || v === "bilingual" ? v : "inherit");
          },
        },
        h(
          "option",
          { value: "inherit" },
          api.t("settings.display.inherit", { defaultValue: "Follow Default" }),
        ),
        h(
          "option",
          { value: "replace" },
          api.t("settings.display.replace", { defaultValue: "Replace" }),
        ),
        h(
          "option",
          { value: "bilingual" },
          api.t("settings.display.bilingual", { defaultValue: "Bilingual" }),
        ),
      ),
    );

  const hostAiReady = typeof api.ai?.completeText === "function";

  return h(
    "div",
    { className: "snow-tr-panel" },
    h(
      "div",
      { className: "snow-tr-panel-tabs" },
      h(
        "button",
        {
          type: "button",
          className: `snow-tr-tab${tab === "quick" ? " is-active" : ""}`,
          onClick: () => setTab("quick"),
        },
        api.t("tab.quick", { defaultValue: "Quick Translate" }),
      ),
      h(
        "button",
        {
          type: "button",
          className: `snow-tr-tab${tab === "settings" ? " is-active" : ""}`,
          onClick: () => setTab("settings"),
        },
        api.t("tab.settings", { defaultValue: "Settings" }),
      ),
    ),
    notice ? h("div", { className: "snow-tr-notice" }, notice) : null,
    tab === "quick"
      ? h(
          "div",
          { className: "snow-tr-panel-body" },
          h(
            "div",
            { className: "snow-tr-row" },
            h(
              "label",
              { className: "snow-tr-label" },
              api.t("settings.targetLang", { defaultValue: "Target Language" }),
            ),
            h(
              "select",
              {
                className: "snow-tr-select",
                value: settings.targetLang,
                onChange: (e: { target: HTMLSelectElement }) =>
                  updateSettings({ targetLang: e.target.value }),
              },
              SUPPORTED_LANGUAGES.map((lang) =>
                h("option", { key: lang.lang, value: lang.lang }, lang.label),
              ),
            ),
          ),
          h(
            "div",
            { className: "snow-tr-field" },
            h(
              "label",
              { className: "snow-tr-label" },
              api.t("quick.inputLabel", { defaultValue: "Source Text" }),
            ),
            h("textarea", {
              className: "snow-tr-textarea",
              rows: 6,
              value: inputText,
              placeholder: api.t("quick.placeholder", {
                defaultValue: "Paste text to translate...",
              }),
              onInput: (e: { target: HTMLTextAreaElement }) => setInputText(e.target.value),
              onKeyDown: (e: KeyboardEvent) => {
                if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
                  e.preventDefault();
                  void handleTranslate();
                }
              },
            }),
          ),
          h(
            "div",
            { className: "snow-tr-actions" },
            h(
              "button",
              {
                type: "button",
                className: "snow-tr-btn snow-tr-btn-primary",
                disabled: translating || !inputText.trim(),
                onClick: () => void handleTranslate(),
              },
              translating
                ? api.t("quick.translating", { defaultValue: "Translating..." })
                : api.t("quick.translate", { defaultValue: "Translate" }),
            ),
            h(
              "button",
              {
                type: "button",
                className: "snow-tr-btn",
                disabled: !inputText && !result,
                onClick: () => {
                  setInputText("");
                  setResult(null);
                },
              },
              api.t("quick.clear", { defaultValue: "Clear" }),
            ),
            h(
              "button",
              {
                type: "button",
                className: "snow-tr-btn",
                onClick: handleRefreshSidebar,
              },
              api.t("quick.sidebarBatch", { defaultValue: "Translate Sidebar" }),
            ),
          ),
          h(
            "div",
            { className: "snow-tr-field" },
            h(
              "div",
              { className: "snow-tr-output-head" },
              h(
                "span",
                { className: "snow-tr-label" },
                api.t("quick.outputLabel", { defaultValue: "Translation" }),
              ),
              result?.text
                ? h(
                    "button",
                    {
                      type: "button",
                      className: "snow-tr-mini-btn",
                      onClick: () => void handleCopy(),
                    },
                    copied
                      ? api.t("quick.copied", { defaultValue: "Copied" })
                      : api.t("quick.copy", { defaultValue: "Copy" }),
                  )
                : null,
            ),
            result
              ? h(
                  "div",
                  { className: "snow-tr-output-box" },
                  result.error
                    ? h("div", { className: "snow-tr-error" }, result.error)
                    : h("pre", { className: "snow-tr-output-pre" }, result.text),
                  h(
                    "div",
                    { className: "snow-tr-badges" },
                    h("span", { className: "snow-tr-badge" }, result.transport || result.engine),
                    result.cached
                      ? h(
                          "span",
                          { className: "snow-tr-badge" },
                          api.t("status.cached", { defaultValue: "Cached" }),
                        )
                      : null,
                    result.skipped
                      ? h(
                          "span",
                          { className: "snow-tr-badge" },
                          api.t("status.skipped", { defaultValue: "Skipped" }),
                        )
                      : null,
                    h(
                      "span",
                      {
                        className: `snow-tr-badge${result.tokensIntact ? "" : " is-warn"}`,
                      },
                      result.tokensIntact
                        ? api.t("status.tokens", { defaultValue: "Tokens intact" })
                        : api.t("status.tokensWarn", { defaultValue: "Token mismatch" }),
                    ),
                  ),
                )
              : h(
                  "div",
                  { className: "snow-tr-empty" },
                  api.t("quick.emptyOutput", {
                    defaultValue: "Translation result will appear here.",
                  }),
                ),
          ),
        )
      : h(
          "div",
          { className: "snow-tr-panel-body" },
          h(
            "section",
            { className: "snow-tr-section" },
            h(
              "h4",
              { className: "snow-tr-section-title" },
              api.t("settings.general", { defaultValue: "General" }),
            ),
            checkboxRow(
              api.t("settings.enabled", { defaultValue: "Enable inline translation" }),
              settings.enabled,
              (val) => updateSettings({ enabled: val }),
            ),
            h(
              "div",
              { className: "snow-tr-field" },
              h(
                "label",
                { className: "snow-tr-label" },
                api.t("settings.targetLang", { defaultValue: "Target Language" }),
              ),
              h(
                "select",
                {
                  className: "snow-tr-select",
                  value: settings.targetLang,
                  onChange: (e: { target: HTMLSelectElement }) =>
                    updateSettings({ targetLang: e.target.value }),
                },
                SUPPORTED_LANGUAGES.map((lang) =>
                  h("option", { key: lang.lang, value: lang.lang }, lang.label),
                ),
              ),
            ),
            h(
              "div",
              { className: "snow-tr-field" },
              h(
                "label",
                { className: "snow-tr-label" },
                api.t("settings.displayMode", { defaultValue: "Default Display Mode" }),
              ),
              h(
                "select",
                {
                  className: "snow-tr-select",
                  value: settings.displayMode,
                  onChange: (e: { target: HTMLSelectElement }) =>
                    updateSettings({
                      displayMode: e.target.value === "replace" ? "replace" : "bilingual",
                    }),
                },
                h(
                  "option",
                  { value: "bilingual" },
                  api.t("settings.display.bilingual", { defaultValue: "Bilingual" }),
                ),
                h(
                  "option",
                  { value: "replace" },
                  api.t("settings.display.replace", { defaultValue: "Replace" }),
                ),
              ),
            ),
          ),
          h(
            "section",
            { className: "snow-tr-section" },
            h(
              "h4",
              { className: "snow-tr-section-title" },
              api.t("settings.surfaces", { defaultValue: "Translation Surfaces" }),
            ),
            checkboxRow(
              api.t("settings.thinking.enable", { defaultValue: "LLM Thinking Blocks" }),
              settings.thinkingEnabled,
              (val) => updateSettings({ thinkingEnabled: val }),
            ),
            checkboxRow(
              api.t("settings.thinking.auto", { defaultValue: "Auto-translate expanded thinking" }),
              settings.thinkingAuto,
              (val) => updateSettings({ thinkingAuto: val }),
              !settings.thinkingEnabled,
            ),
            checkboxRow(
              api.t("settings.thinking.preview", { defaultValue: "Translate streaming preview line" }),
              settings.thinkingPreview,
              (val) => updateSettings({ thinkingPreview: val }),
              !settings.thinkingEnabled,
            ),
            surfaceModeRow(
              settings.thinkingDisplayMode,
              (val) => updateSettings({ thinkingDisplayMode: val }),
              !settings.thinkingEnabled,
            ),
            checkboxRow(
              api.t("settings.git.enable", { defaultValue: "Git Commit Tree" }),
              settings.gitEnabled,
              (val) => updateSettings({ gitEnabled: val }),
            ),
            checkboxRow(
              api.t("settings.git.auto", { defaultValue: "Auto-translate visible Git commits" }),
              settings.gitAuto,
              (val) => updateSettings({ gitAuto: val }),
              !settings.gitEnabled,
            ),
            checkboxRow(
              api.t("settings.git.preservePrefix", { defaultValue: "Preserve Conventional Commits prefix" }),
              settings.gitPreservePrefix,
              (val) => updateSettings({ gitPreservePrefix: val }),
              !settings.gitEnabled,
            ),
            surfaceModeRow(
              settings.gitDisplayMode,
              (val) => updateSettings({ gitDisplayMode: val }),
              !settings.gitEnabled,
            ),
            checkboxRow(
              api.t("settings.assistant.enable", { defaultValue: "Assistant Replies" }),
              settings.assistantEnabled,
              (val) => updateSettings({ assistantEnabled: val }),
            ),
            checkboxRow(
              api.t("settings.assistant.auto", { defaultValue: "Auto-translate completed assistant replies" }),
              settings.assistantAuto,
              (val) => updateSettings({ assistantAuto: val }),
              !settings.assistantEnabled,
            ),
            surfaceModeRow(
              settings.assistantDisplayMode,
              (val) => updateSettings({ assistantDisplayMode: val }),
              !settings.assistantEnabled,
            ),
            checkboxRow(
              api.t("settings.sidebar.enable", { defaultValue: "Sidebar Conversation Titles" }),
              settings.sidebarEnabled,
              (val) => updateSettings({ sidebarEnabled: val }),
            ),
            checkboxRow(
              api.t("settings.sidebar.auto", { defaultValue: "Auto-translate visible sidebar titles" }),
              settings.sidebarAuto,
              (val) => updateSettings({ sidebarAuto: val }),
              !settings.sidebarEnabled,
            ),
            surfaceModeRow(
              settings.sidebarDisplayMode,
              (val) => updateSettings({ sidebarDisplayMode: val }),
              !settings.sidebarEnabled,
            ),
            checkboxRow(
              api.t("settings.selection.enable", { defaultValue: "Selection Popover (Alt+T)" }),
              settings.selectionEnabled,
              (val) => updateSettings({ selectionEnabled: val }),
            ),
            checkboxRow(
              api.t("settings.widgets.enable", { defaultValue: "AI Questions & Error Notices" }),
              settings.widgetsEnabled,
              (val) => updateSettings({ widgetsEnabled: val }),
            ),
            checkboxRow(
              api.t("settings.widgets.auto", { defaultValue: "Auto-translate questions & errors" }),
              settings.widgetsAuto,
              (val) => updateSettings({ widgetsAuto: val }),
              !settings.widgetsEnabled,
            ),
            surfaceModeRow(
              settings.widgetsDisplayMode,
              (val) => updateSettings({ widgetsDisplayMode: val }),
              !settings.widgetsEnabled,
            ),
            checkboxRow(
              api.t("settings.mdPreview.enable", { defaultValue: "Markdown File Preview" }),
              settings.markdownPreviewEnabled,
              (val) => updateSettings({ markdownPreviewEnabled: val }),
            ),
            surfaceModeRow(
              settings.markdownPreviewDisplayMode,
              (val) => updateSettings({ markdownPreviewDisplayMode: val }),
              !settings.markdownPreviewEnabled,
            ),
            h(
              "div",
              {
                className: "snow-tr-field",
              },
              h(
                "label",
                { className: "snow-tr-label" },
                api.t("settings.draft.targetLang", { defaultValue: "Draft Target Language" }),
              ),
              h(
                "select",
                {
                  className: "snow-tr-select",
                  value: settings.draftTargetLang,
                  onChange: (e: { target: HTMLSelectElement }) =>
                    updateSettings({ draftTargetLang: e.target.value }),
                },
                SUPPORTED_LANGUAGES.map((lang) =>
                  h("option", { key: lang.lang, value: lang.lang }, lang.label),
                ),
              ),
            ),
          ),
          h(
            "section",
            { className: "snow-tr-section" },
            h(
              "h4",
              { className: "snow-tr-section-title" },
              api.t("settings.engine", { defaultValue: "Translation Engine" }),
            ),
            h(
              "div",
              { className: "snow-tr-field" },
              h(
                "label",
                { className: "snow-tr-label" },
                api.t("settings.engine.mode", { defaultValue: "Engine" }),
              ),
              h(
                "select",
                {
                  className: "snow-tr-select",
                  value: settings.engine,
                  onChange: (e: { target: HTMLSelectElement }) =>
                    updateSettings({ engine: e.target.value === "ai" ? "ai" : "free" }),
                },
                h(
                  "option",
                  { value: "free" },
                  api.t("settings.engine.free", { defaultValue: "Free Cascade (GTX + Edge)" }),
                ),
                h(
                  "option",
                  { value: "ai" },
                  api.t("settings.engine.hostAi", { defaultValue: "Snow App Built-in AI Channel" }),
                ),
              ),
            ),
            settings.engine === "free"
              ? h(
                  React.Fragment,
                  null,
                  h(
                    "div",
                    { className: "snow-tr-field" },
                    h(
                      "label",
                      { className: "snow-tr-label" },
                      api.t("settings.engine.prefer", { defaultValue: "Preferred Free Transport" }),
                    ),
                    h(
                      "select",
                      {
                        className: "snow-tr-select",
                        value: settings.preferredFree,
                        onChange: (e: { target: HTMLSelectElement }) =>
                          updateSettings({
                            preferredFree: e.target.value === "edge" ? "edge" : "google-gtx",
                          }),
                      },
                      h(
                        "option",
                        { value: "google-gtx" },
                        api.t("settings.engine.prefer.gtx", { defaultValue: "Google GTX first" }),
                      ),
                      h(
                        "option",
                        { value: "edge" },
                        api.t("settings.engine.prefer.edge", { defaultValue: "Microsoft Edge first" }),
                      ),
                    ),
                  ),
                  h(
                    "details",
                    { className: "snow-tr-details" },
                    h(
                      "summary",
                      { className: "snow-tr-details-summary" },
                      api.t("settings.engine.advanced", {
                        defaultValue: "Advanced: Optional Custom Google translateHtml",
                      }),
                    ),
                    h(
                      "div",
                      { className: "snow-tr-details-body" },
                      h(
                        "div",
                        { className: "snow-tr-field" },
                        h(
                          "label",
                          { className: "snow-tr-label" },
                          api.t("settings.engine.googleHtmlUrl", {
                            defaultValue: "Endpoint URL",
                          }),
                        ),
                        h("input", {
                          className: "snow-tr-input",
                          type: "text",
                          value: settings.customGoogleHtmlUrl,
                          placeholder: "https://...",
                          onInput: (e: { target: HTMLInputElement }) =>
                            updateSettings({ customGoogleHtmlUrl: e.target.value }),
                        }),
                      ),
                      h(
                        "div",
                        { className: "snow-tr-field" },
                        h(
                          "label",
                          { className: "snow-tr-label" },
                          api.t("settings.engine.googleHtmlKey", {
                            defaultValue: "API Key",
                          }),
                        ),
                        h("input", {
                          className: "snow-tr-input",
                          type: "password",
                          value: settings.customGoogleHtmlKey,
                          onInput: (e: { target: HTMLInputElement }) =>
                            updateSettings({ customGoogleHtmlKey: e.target.value }),
                        }),
                      ),
                    ),
                  ),
                )
              : h(
                  React.Fragment,
                  null,
                  !hostAiReady
                    ? h(
                        "div",
                        { className: "snow-tr-error" },
                        api.t("settings.ai.hostUnavailable", {
                          defaultValue:
                            "Host AI completion API unavailable; please restart the updated Snow App build.",
                        }),
                      )
                    : null,
                  h(
                    "div",
                    { className: "snow-tr-field" },
                    h(
                      "label",
                      { className: "snow-tr-label" },
                      api.t("settings.ai.profile", { defaultValue: "Snow App API Channel" }),
                    ),
                    h(
                      "select",
                      {
                        className: "snow-tr-select",
                        value: settings.aiProfile,
                        onChange: (e: { target: HTMLSelectElement }) =>
                          updateSettings({ aiProfile: e.target.value, aiModel: "" }),
                      },
                      h(
                        "option",
                        { value: "" },
                        api.t("settings.ai.followActive", {
                          defaultValue: "Follow Active App Channel",
                        }),
                      ),
                      profiles.map((p) =>
                        h(
                          "option",
                          { key: p.profileName, value: p.profileName },
                          p.isActive ? `${p.displayName} (Active)` : p.displayName,
                        ),
                      ),
                    ),
                  ),
                  h(
                    "div",
                    { className: "snow-tr-field" },
                    h(
                      "div",
                      { className: "snow-tr-output-head" },
                      h(
                        "label",
                        { className: "snow-tr-label" },
                        api.t("settings.ai.model", { defaultValue: "Model" }),
                      ),
                      h(
                        "button",
                        {
                          type: "button",
                          className: "snow-tr-mini-btn",
                          disabled: loadingModels || !effectiveProfileName,
                          onClick: () => void refreshModels(effectiveProfileName),
                        },
                        loadingModels
                          ? "…"
                          : api.t("settings.ai.refreshModels", { defaultValue: "Refresh" }),
                      ),
                    ),
                    h(
                      "select",
                      {
                        className: "snow-tr-select",
                        value: settings.aiModel,
                        onChange: (e: { target: HTMLSelectElement }) =>
                          updateSettings({ aiModel: e.target.value }),
                      },
                      h(
                        "option",
                        { value: "" },
                        api.t("settings.ai.followModel", {
                          defaultValue: "Follow Channel Default Model",
                        }),
                      ),
                      channelModels.map((m) => h("option", { key: m, value: m }, m)),
                    ),
                  ),
                  h(
                    "div",
                    { className: "snow-tr-field" },
                    h(
                      "label",
                      { className: "snow-tr-label" },
                      api.t("settings.ai.customPrompt", { defaultValue: "Extra Prompt (Optional)" }),
                    ),
                    h("input", {
                      className: "snow-tr-input",
                      type: "text",
                      value: settings.aiCustomPrompt,
                      onInput: (e: { target: HTMLInputElement }) =>
                        updateSettings({ aiCustomPrompt: e.target.value }),
                    }),
                  ),
                ),
          ),
          h(
            "section",
            { className: "snow-tr-section" },
            h(
              "h4",
              { className: "snow-tr-section-title" },
              api.t("settings.cache", { defaultValue: "Cache & Status" }),
            ),
            h(
              "div",
              { className: "snow-tr-stats-row" },
              h(
                "span",
                null,
                api.t("settings.cacheEntries", {
                  defaultValue: "Cached entries: {{count}}",
                  values: { count: stats.cacheEntries },
                }),
              ),
              h(
                "span",
                null,
                api.t("settings.preferredTransport", {
                  defaultValue: "Sticky transport: {{name}}",
                  values: { name: stats.stickyTransport },
                }),
              ),
            ),
            h(
              "button",
              {
                type: "button",
                className: "snow-tr-btn",
                onClick: () => void handleClearCache(),
              },
              api.t("settings.clearCache", { defaultValue: "Clear Cache" }),
            ),
          ),
        ),
  );
}
