import { Node, mergeAttributes } from "@tiptap/core";
import { ReactNodeViewRenderer } from "@tiptap/react";
import RichHtmlNodeView from "../node-views/RichHtmlNodeView";

/**
 * 富文本块（秀米 / 微信公众号排版粘贴）。
 *
 * 保存为：
 * <div data-rich-html="true">转义后的完整 HTML</div>
 *
 * 编辑器里用 NodeView 实时渲染真实排版；文章详情页由 sanitizeHtml
 * 展开这个块并统一消毒后显示。这样既能保留 section/inline style，
 * 又不会让 ProseMirror 丢掉复杂排版。
 */
export const RichHtml = Node.create({
  name: "richHtml",
  group: "block",
  content: "text*",
  marks: "",
  atom: true,
  draggable: true,
  selectable: true,

  parseHTML() {
    return [{ tag: "div[data-rich-html]" }];
  },

  renderHTML({ HTMLAttributes }) {
    return [
      "div",
      mergeAttributes(HTMLAttributes, {
        "data-rich-html": "true",
        contenteditable: "false",
        class: "rich-html-block",
      }),
      0,
    ];
  },

  addNodeView() {
    return ReactNodeViewRenderer(RichHtmlNodeView);
  },
});
