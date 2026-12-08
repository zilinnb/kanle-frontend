"use client";

import { NodeViewWrapper, type NodeViewProps } from "@tiptap/react";
import { Film } from "lucide-react";
import type { PostDouban } from "@/lib/mock-data";
import DoubanMediaCard from "@/components/DoubanMediaCard";
import { decodePayload } from "../embed-utils";

export default function DoubanEmbedNodeView({
  node,
  deleteNode,
  selected,
}: NodeViewProps) {
  const item = decodePayload<PostDouban>(node.attrs.payload);
  if (!item) return null;

  const title = item.title || "豆瓣条目";

  const stopInteraction = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
  };

  return (
    <NodeViewWrapper
      as="div"
      className={`embed-node-wrapper douban-embed-wrapper ${selected ? "is-selected" : ""}`}
    >
      <a
        className="relative block rounded-lg px-1 py-1 transition-colors hover:bg-black/[0.03] dark:hover:bg-white/[0.04]"
        contentEditable={false}
        data-drag-handle
        onClick={(e) => e.preventDefault()}
      >
        {item.cover || item.rating > 0 || item.statusLabel ? (
          <DoubanMediaCard
            surface
            item={{
              title,
              cover: item.cover || "",
              rating: item.rating || 0,
              status: item.status,
              statusLabel: item.statusLabel,
              date: item.date,
            }}
          />
        ) : (
          <div className="flex items-center gap-3">
            <div className="flex h-16 w-11 shrink-0 items-center justify-center rounded-lg bg-wechat-bubble dark:bg-white/5">
              <Film className="h-4 w-4 text-wechat-time" />
            </div>
            <span className="text-[13px] text-wechat-text">{title}</span>
          </div>
        )}
        <span
          className="embed-delete-btn"
          contentEditable={false}
          title="删除"
          onMouseDown={stopInteraction}
          onClick={(e) => {
            stopInteraction(e);
            deleteNode();
          }}
        >
          ×
        </span>
      </a>
    </NodeViewWrapper>
  );
}
