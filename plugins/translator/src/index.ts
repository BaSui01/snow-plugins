import { bindReact, h } from "./jsx";
import { TranslatorPanel } from "./panel";
import type { PluginRuntimeApi } from "./types";

export { translateDraft } from "./surfaces/chatInputDraft";

export default function Panel({ api }: { api: PluginRuntimeApi }): unknown {
  bindReact(api.ui.React);
  return h(TranslatorPanel, { api });
}
