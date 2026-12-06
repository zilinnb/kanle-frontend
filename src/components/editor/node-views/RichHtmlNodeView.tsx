"use client";

import { useMemo } from "react";
import { NodeViewWrapper, type NodeViewProps } from "@tiptap/react";
import { sanitizeHtml } from "@/lib/sanitize";

/**
 * 富文本块在编辑器内的预览。
 * 内容不可直接编辑，避免 ProseMirror 改写秀米/公众号的复杂排版；
 * 需要重新排版时删除此块后重新粘贴即可。
 */
export default function RichHtmlNodeView({
  node,
  selected,
}: NodeViewProps) {
  const rawHtml = node.textContent || "";
  const safeHtml = useMemo(() => sanitizeHtml(rawHtml), [rawHtml]);

  return (
    <NodeViewWrapper
      as="div"
      className={`rich-html-node ${selected ? "is-selected" : ""}`}
      contentEditable={false}
      data-rich-html-node
      data-drag-handle
    >
      <div
        className="article-rich-html rich-html-preview"
        dangerouslySetInnerHTML={{ __html: safeHtml }}
      />
    </NodeViewWrapper>
  );
}
