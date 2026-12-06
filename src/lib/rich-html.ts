/**
 * 判断剪贴板 HTML 是否属于“复杂排版”（秀米、135、微信公众号等）。
 *
 * 普通加粗/列表/链接仍交给 Tiptap 原生解析，保持可编辑；
 * 带 section 容器、flex/grid、渐变、圆角、大量内联样式的整篇排版
 * 则作为富文本块整体保留，避免被 ProseMirror 拆散。
 */
export function shouldPasteAsRichHtml(html: string): boolean {
  if (!html || html.length < 200) return false;
  if (/<(section|figure|figcaption|picture)\b/i.test(html)) return true;
  if (
    /style\s*=\s*["'][^"']*(?:display\s*:\s*(?:flex|grid)|grid-template|linear-gradient|box-shadow|border-radius|background(?:-image|-color)?\s*:|letter-spacing\s*:|writing-mode\s*:)/i.test(
      html
    )
  ) {
    return true;
  }
  if (
    /class\s*=\s*["'][^"']*(?:rich_media|js_|xiumi|135editor|mdnice|weui)/i.test(
      html
    )
  ) {
    return true;
  }
  // 大量内联 style 也视为复杂排版
  const styleCount = (html.match(/style\s*=/gi) || []).length;
  return styleCount >= 12;
}
