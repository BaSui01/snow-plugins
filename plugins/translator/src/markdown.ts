function renderInlineMarkdown(container: HTMLElement, text: string): void {
  const tokenRe =
    /(`[^`\n]+`)|(\[([^\]\n]+)\]\((https?:\/\/[^\s)]+)\))|(\*\*([^*\n]+)\*\*)|(\*([^*\n]+)\*)/g;
  let lastIndex = 0;
  for (const match of text.matchAll(tokenRe)) {
    const index = match.index ?? 0;
    if (index > lastIndex) {
      container.append(document.createTextNode(text.slice(lastIndex, index)));
    }
    if (match[1]) {
      const code = document.createElement("code");
      code.className = "snow-tr-inline-code";
      code.textContent = match[1].slice(1, -1);
      container.append(code);
    } else if (match[2] && match[3] && match[4]) {
      const link = document.createElement("a");
      link.className = "snow-tr-link";
      link.href = match[4];
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.textContent = match[3];
      container.append(link);
    } else if (match[5] && match[6]) {
      const strong = document.createElement("strong");
      strong.textContent = match[6];
      container.append(strong);
    } else if (match[7] && match[8]) {
      const em = document.createElement("em");
      em.textContent = match[8];
      container.append(em);
    }
    lastIndex = index + match[0].length;
  }
  if (lastIndex < text.length) {
    container.append(document.createTextNode(text.slice(lastIndex)));
  }
}

export function renderSafeMarkdown(container: HTMLElement, markdown: string): void {
  container.replaceChildren();
  const lines = String(markdown ?? "").replace(/\r\n/g, "\n").split("\n");
  let i = 0;
  let listEl: HTMLUListElement | HTMLOListElement | null = null;
  let listKind: "ul" | "ol" | null = null;

  const flushList = (): void => {
    listEl = null;
    listKind = null;
  };

  while (i < lines.length) {
    const line = lines[i] ?? "";
    const fenceMatch = /^([ \t]*)(`{3,}|~{3,})([^\n]*)$/.exec(line);
    if (fenceMatch) {
      flushList();
      const fenceToken = fenceMatch[2] ?? "```";
      const fenceChar = fenceToken[0] ?? "`";
      const fenceLen = fenceToken.length;
      const closeRe = new RegExp(`^[ \\t]*${fenceChar}{${fenceLen},}[ \\t]*$`);
      const codeLines: string[] = [];
      i += 1;
      while (i < lines.length) {
        const current = lines[i] ?? "";
        if (closeRe.test(current)) {
          i += 1;
          break;
        }
        codeLines.push(current);
        i += 1;
      }
      const pre = document.createElement("pre");
      pre.className = "snow-tr-pre";
      const code = document.createElement("code");
      code.textContent = codeLines.join("\n");
      pre.append(code);
      container.append(pre);
      continue;
    }

    if (!line.trim()) {
      flushList();
      i += 1;
      continue;
    }

    const headingMatch = /^(#{1,6})\s+(.*)$/.exec(line);
    if (headingMatch) {
      flushList();
      const level = Math.min(6, headingMatch[1]!.length);
      const heading = document.createElement(`h${level}`);
      heading.className = `snow-tr-h snow-tr-h${level}`;
      renderInlineMarkdown(heading, headingMatch[2] ?? "");
      container.append(heading);
      i += 1;
      continue;
    }

    if (/^[ \t]*(?:(?:\*[ \t]*){3,}|(?:-[ \t]*){3,}|(?:_[ \t]*){3,})$/.test(line)) {
      flushList();
      const hr = document.createElement("hr");
      hr.className = "snow-tr-hr";
      container.append(hr);
      i += 1;
      continue;
    }

    const quoteMatch = /^>\s?(.*)$/.exec(line);
    if (quoteMatch) {
      flushList();
      const quote = document.createElement("blockquote");
      quote.className = "snow-tr-quote";
      renderInlineMarkdown(quote, quoteMatch[1] ?? "");
      container.append(quote);
      i += 1;
      continue;
    }

    const ulMatch = /^[ \t]*[-*+]\s+(.*)$/.exec(line);
    if (ulMatch) {
      if (listKind !== "ul" || !listEl) {
        listEl = document.createElement("ul");
        listEl.className = "snow-tr-ul";
        listKind = "ul";
        container.append(listEl);
      }
      const li = document.createElement("li");
      renderInlineMarkdown(li, ulMatch[1] ?? "");
      listEl.append(li);
      i += 1;
      continue;
    }

    const olMatch = /^[ \t]*\d+[.)]\s+(.*)$/.exec(line);
    if (olMatch) {
      if (listKind !== "ol" || !listEl) {
        listEl = document.createElement("ol");
        listEl.className = "snow-tr-ol";
        listKind = "ol";
        container.append(listEl);
      }
      const li = document.createElement("li");
      renderInlineMarkdown(li, olMatch[1] ?? "");
      listEl.append(li);
      i += 1;
      continue;
    }

    flushList();
    const paraLines = [line];
    i += 1;
    while (i < lines.length) {
      const next = lines[i] ?? "";
      if (
        !next.trim() ||
        /^(#{1,6}\s|>\s?|[ \t]*[-*+]\s+|[ \t]*\d+[.)]\s+|[ \t]*(?:`{3,}|~{3,}))/.test(next)
      ) {
        break;
      }
      paraLines.push(next);
      i += 1;
    }
    const p = document.createElement("p");
    p.className = "snow-tr-p";
    renderInlineMarkdown(p, paraLines.join("\n"));
    container.append(p);
  }
}

function serializeInlineNode(node: Node): string {
  if (node.nodeType === Node.TEXT_NODE) {
    return node.textContent ?? "";
  }
  if (!(node instanceof HTMLElement)) return "";
  if (node.hasAttribute("data-snow-tr")) return "";
  const tag = node.tagName.toLowerCase();
  if (tag === "br") return "\n";
  if (tag === "code") {
    const txt = node.textContent ?? "";
    const fence = txt.includes("`") ? "``" : "`";
    return `${fence}${txt}${fence}`;
  }
  if (tag === "strong" || tag === "b") {
    return `**${Array.from(node.childNodes).map(serializeInlineNode).join("")}**`;
  }
  if (tag === "em" || tag === "i") {
    return `*${Array.from(node.childNodes).map(serializeInlineNode).join("")}*`;
  }
  if (tag === "a") {
    const href = node.getAttribute("href") ?? "";
    const label = Array.from(node.childNodes).map(serializeInlineNode).join("");
    return /^https?:\/\//i.test(href) ? `[${label}](${href})` : label;
  }
  return Array.from(node.childNodes).map(serializeInlineNode).join("");
}

function serializeBlockNode(node: Node): string {
  if (node.nodeType === Node.TEXT_NODE) {
    return node.textContent ?? "";
  }
  if (!(node instanceof HTMLElement)) return "";
  if (node.hasAttribute("data-snow-tr") || node.hasAttribute("data-snow-tr-control")) {
    return "";
  }
  const tag = node.tagName.toLowerCase();
  if (tag === "pre") {
    const codeText = (node.querySelector("code")?.textContent ?? node.textContent ?? "").replace(/\n+$/, "");
    return `\n\`\`\`\n${codeText}\n\`\`\`\n\n`;
  }
  if (/^h[1-6]$/.test(tag)) {
    const level = Number(tag[1]);
    return `${"#".repeat(level)} ${Array.from(node.childNodes).map(serializeInlineNode).join("").trim()}\n\n`;
  }
  if (tag === "blockquote") {
    const inner = Array.from(node.childNodes).map(serializeBlockNode).join("").trim();
    return (
      inner
        .split("\n")
        .map((line) => `> ${line}`)
        .join("\n") + "\n\n"
    );
  }
  if (tag === "ul" || tag === "ol") {
    const items = Array.from(node.children)
      .filter((child) => child.tagName.toLowerCase() === "li")
      .map((li, idx) => {
        const prefix = tag === "ol" ? `${idx + 1}. ` : "- ";
        return `${prefix}${Array.from(li.childNodes).map(serializeInlineNode).join("").trim()}`;
      });
    return `${items.join("\n")}\n\n`;
  }
  if (tag === "p") {
    return `${Array.from(node.childNodes).map(serializeInlineNode).join("").trim()}\n\n`;
  }
  if (tag === "hr") {
    return "---\n\n";
  }
  return Array.from(node.childNodes).map(serializeBlockNode).join("");
}

export function extractDomMarkdown(root: HTMLElement): string {
  const raw = Array.from(root.childNodes).map(serializeBlockNode).join("");
  return raw.replace(/\n{3,}/g, "\n\n").trim();
}
