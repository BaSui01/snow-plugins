import type { ReactLike } from "./types";

let react: ReactLike | null = null;

export const bindReact = (value: ReactLike): ReactLike => {
  react = value;
  return value;
};

export const getReact = (): ReactLike => {
  if (!react) {
    throw new Error("Plugin React runtime is unavailable");
  }
  return react;
};

export const h = (
  type: unknown,
  props?: Record<string, unknown> | null,
  ...children: unknown[]
): unknown => getReact().createElement(type, props, ...children);

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace JSX {
    type Element = unknown;
    interface IntrinsicElements {
      [elementName: string]: Record<string, unknown>;
    }
  }
}
