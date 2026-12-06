"use client";

import { useCallback, useEffect, useRef } from "react";
import { NodeViewWrapper, type NodeViewProps } from "@tiptap/react";
import { sanitizeHtml } from "@/lib/sanitize";

/**
 * 富文本块在编辑器内的可编辑预览。
 *
 * 外层由 ProseMirror 作为 atom 管理，内层 contentEditable 负责直接增删文字。
 * 编辑结果会写回 node.attrs.html（保存时仍是完整 HTML），
 * 这样秀米/公众号排版不用被 ProseMirror 拆散，同时又能直接改字。
 */
export default function RichHtmlNodeView({
  node,
  updateAttributes,
  selected,
}: NodeViewProps) {
  const contentRef = useRef<HTMLDivElement>(null);
  const syncedHtmlRef = useRef("");
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const rawHtml = String(node.attrs.html || node.textContent || "");

  // 外部内容变化（例如重新加载文章）时刷新预览；
  // 用户正在输入时不要覆盖光标。
  useEffect(() => {
    const el = contentRef.current;
    if (!el) return;
    if (rawHtml === syncedHtmlRef.current) return;
    if (document.activeElement === el) return;
    el.innerHTML = sanitizeHtml(rawHtml);
    syncedHtmlRef.current = rawHtml;
  }, [rawHtml]);

  useEffect(() => {
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, []);

  const syncToEditor = useCallback(() => {
    const el = contentRef.current;
    if (!el) return;
    const html = el.innerHTML;
    if (html === syncedHtmlRef.current) return;
    syncedHtmlRef.current = html;
    updateAttributes({ html });
  }, [updateAttributes]);

  const scheduleSync = useCallback(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(syncToEditor, 320);
  }, [syncToEditor]);

  return (
    <NodeViewWrapper
      as="div"
      className={`rich-html-node ${selected ? "is-selected" : ""}`}
      contentEditable={false}
      data-rich-html-node
      data-drag-handle
    >
      <div
        ref={contentRef}
        className="article-rich-html rich-html-preview rich-html-editable"
        contentEditable
        suppressContentEditableWarning
        spellCheck={false}
        onMouseDown={(e) => {
          e.stopPropagation();
          // ProseMirror 的 NodeView 点击可能先 preventDefault，手动把焦点交给可编辑区
          requestAnimationFrame(() => contentRef.current?.focus());
        }}
        onPointerDown={(e) => {
          e.stopPropagation();
          requestAnimationFrame(() => contentRef.current?.focus());
        }}
        onInput={scheduleSync}
        onBlur={syncToEditor}
        title="可直接编辑这里的文字"
      />
    </NodeViewWrapper>
  );
}
