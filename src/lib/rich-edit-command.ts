/**
 * 秀米/135/公众号富文本块内部是原生 contentEditable，
 * Tiptap 的格式命令作用不到里面，这里用浏览器 execCommand 桥接工具栏操作。
 */

export const RICH_EDITABLE_SELECTOR = ".rich-html-editable";

export function getActiveRichEditable(): HTMLElement | null {
  if (typeof document === "undefined") return null;
  const active = document.activeElement;
  if (active instanceof HTMLElement) {
    const editable = active.closest<HTMLElement>(RICH_EDITABLE_SELECTOR);
    if (editable) return editable;
  }
  const selection = window.getSelection();
  const anchor = selection?.anchorNode;
  if (!anchor) return null;
  const element =
    anchor.nodeType === Node.ELEMENT_NODE
      ? (anchor as HTMLElement)
      : anchor.parentElement;
  return element?.closest<HTMLElement>(RICH_EDITABLE_SELECTOR) || null;
}

export function captureRichRange(): Range | null {
  const editable = getActiveRichEditable();
  const selection = window.getSelection();
  if (!editable || !selection || selection.rangeCount === 0) return null;
  const range = selection.getRangeAt(0);
  if (!editable.contains(range.commonAncestorContainer)) return null;
  return range.cloneRange();
}

function restoreRange(editable: HTMLElement, range: Range | null): void {
  if (!range) return;
  try {
    if (!editable.contains(range.commonAncestorContainer)) return;
    const selection = window.getSelection();
    if (!selection) return;
    editable.focus();
    selection.removeAllRanges();
    selection.addRange(range);
  } catch {
    // 选区已经失效时忽略，命令会在当前光标处执行
  }
}

function emitRichInput(editable: HTMLElement): void {
  try {
    editable.dispatchEvent(
      new InputEvent("input", {
        bubbles: true,
        inputType: "insertText",
        data: null,
      })
    );
  } catch {
    editable.dispatchEvent(new Event("input", { bubbles: true }));
  }
}

export function execRichCommand(
  command: string,
  value?: string,
  range?: Range | null
): boolean {
  const editable = getActiveRichEditable();
  if (!editable) return false;
  editable.focus();
  restoreRange(editable, range ?? null);
  try {
    document.execCommand(command, false, value);
  } catch {
    return false;
  }
  emitRichInput(editable);
  return true;
}

function getRichEditableForRange(range?: Range | null): HTMLElement | null {
  if (range) {
    const node = range.commonAncestorContainer;
    const element =
      node.nodeType === Node.ELEMENT_NODE ? (node as HTMLElement) : node.parentElement;
    const fromRange = element?.closest<HTMLElement>(RICH_EDITABLE_SELECTOR);
    if (fromRange) return fromRange;
  }
  return getActiveRichEditable();
}

export function insertRichLink(url: string, range?: Range | null): boolean {
  const editable = getRichEditableForRange(range);
  if (!editable) return false;
  editable.focus();
  restoreRange(editable, range ?? null);

  const selection = window.getSelection();
  const selectedText = selection?.toString() || "";
  const escapedUrl = url
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");

  try {
    if (selectedText) {
      document.execCommand("createLink", false, url);
      editable.querySelectorAll<HTMLAnchorElement>(`a[href="${CSS.escape(url)}"]`).forEach((a) => {
        a.target = "_blank";
        a.rel = "noopener noreferrer";
      });
    } else {
      document.execCommand(
        "insertHTML",
        false,
        `<a href="${escapedUrl}" target="_blank" rel="noopener noreferrer">${escapedUrl}</a>`
      );
    }
  } catch {
    return false;
  }
  emitRichInput(editable);
  return true;
}

export function toggleRichInlineCode(range?: Range | null): boolean {
  const editable = getRichEditableForRange(range);
  if (!editable) return false;
  editable.focus();
  restoreRange(editable, range ?? null);

  const selection = window.getSelection();
  if (!selection || selection.rangeCount === 0) return false;
  const current = selection.getRangeAt(0);

  // 已选中代码：取消行内代码
  const parent =
    current.startContainer.nodeType === Node.ELEMENT_NODE
      ? (current.startContainer as HTMLElement)
      : current.startContainer.parentElement;
  const existing = parent?.closest("code");
  if (existing && editable.contains(existing)) {
    existing.replaceWith(...Array.from(existing.childNodes));
    emitRichInput(editable);
    return true;
  }

  if (current.collapsed) return false;
  const fragment = current.extractContents();
  const code = document.createElement("code");
  code.className = "rich-inline-code";
  code.appendChild(fragment);
  current.insertNode(code);

  const next = document.createRange();
  next.selectNodeContents(code);
  selection.removeAllRanges();
  selection.addRange(next);
  emitRichInput(editable);
  return true;
}

export function setRichCodeBlock(range?: Range | null): boolean {
  const editable = getRichEditableForRange(range);
  if (!editable) return false;
  editable.focus();
  restoreRange(editable, range ?? null);

  const selection = window.getSelection();
  if (!selection || selection.rangeCount === 0) return false;
  const current = selection.getRangeAt(0);
  const text = selection.toString();
  const escaped = text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");

  const html = `<pre class="macos-code-block"><code>${escaped || "\u200b"}</code></pre>`;
  current.deleteContents();
  try {
    document.execCommand("insertHTML", false, html);
  } catch {
    return false;
  }
  emitRichInput(editable);
  return true;
}

export function insertRichEmoji(
  src: string,
  alt: string,
  range?: Range | null
): boolean {
  const editable = getRichEditableForRange(range);
  if (!editable) return false;
  editable.focus();
  restoreRange(editable, range ?? null);
  const safeSrc = src
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
  const safeAlt = alt
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
  try {
    document.execCommand(
      "insertHTML",
      false,
      `<img src="${safeSrc}" alt="${safeAlt}" class="inline-emoji emoji-loaded" />`
    );
  } catch {
    return false;
  }
  emitRichInput(editable);
  return true;
}
