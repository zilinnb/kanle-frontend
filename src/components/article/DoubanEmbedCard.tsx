"use client";

import type { PostDouban } from "@/lib/mock-data";
import DoubanMediaCard from "@/components/DoubanMediaCard";

interface DoubanEmbedCardProps {
  item: PostDouban;
  className?: string;
  /** 兼容旧调用方；现在动态/文章统一使用侧栏影单版式 */
  variant?: "article" | "feed";
}

/**
 * 影单统一卡片：动态、文章正文、文章编辑器预览、归档都使用侧栏影单版式。
 */
export default function DoubanEmbedCard({ item, className = "" }: DoubanEmbedCardProps) {
  return (
    <a
      href={item.link}
      target="_blank"
      rel="noopener noreferrer"
      className={`mt-2 block w-fit max-w-full rounded-lg transition-opacity active:opacity-80 ${className}`}
    >
      <DoubanMediaCard
        surface
        item={{
          title: item.title,
          cover: item.cover,
          rating: item.rating,
          status: item.status,
          statusLabel: item.statusLabel,
          date: item.date,
        }}
      />
    </a>
  );
}
