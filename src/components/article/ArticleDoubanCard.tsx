"use client";

import { Film, Star } from "lucide-react";
import type { PostDouban } from "@/lib/mock-data";
import { getImageUrl } from "@/lib/site-settings-store";

const STATUS_STYLES: Record<string, string> = {
  collect: "bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-400",
  do: "bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-400",
  wish: "bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-400",
};

/**
 * 文章正文 / 文章编辑器预览专用影单卡片。
 * 参考文章/链接卡片：固定尺寸小封面 + 标题 + 一行评分/状态 + 一行简介，
 * 使用浅灰背景，保持文章宽度内紧凑、不杂乱。
 */
export default function ArticleDoubanCard({
  item,
  className = "",
}: {
  item: PostDouban;
  className?: string;
}) {
  return (
    <div
      className={`flex w-full max-w-[400px] items-center gap-3 overflow-hidden rounded-xl bg-[#f2f2f2] p-2.5 transition-colors group-hover:bg-[#eaeaea] dark:bg-[#2a2a30] dark:group-hover:bg-[#33333a] ${className}`}
    >
      <div className="relative h-[72px] w-[54px] shrink-0 overflow-hidden rounded-md bg-black/5 dark:bg-white/5">
        {item.cover ? (
          <img
            src={getImageUrl(item.cover)}
            alt={item.title}
            loading="lazy"
            referrerPolicy="no-referrer"
            className="absolute inset-0 h-full w-full object-cover"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center">
            <Film className="h-4 w-4 text-black/30 dark:text-white/30" />
          </div>
        )}
      </div>

      <div className="min-w-0 flex-1">
        <p className="line-clamp-1 text-[14px] font-medium leading-5 text-black/[0.87] dark:text-white/90">
          {item.title}
        </p>

        <div className="mt-1 flex min-w-0 flex-wrap items-center gap-1.5">
          {item.rating > 0 && (
            <span className="flex shrink-0 items-center gap-1">
              <span className="flex items-center gap-0.5">
                {[1, 2, 3, 4, 5].map((n) => (
                  <Star
                    key={n}
                    className={`h-3 w-3 ${
                      n <= Math.round(item.rating)
                        ? "fill-amber-400 text-amber-400"
                        : "fill-transparent text-black/15 dark:text-white/20"
                    }`}
                  />
                ))}
              </span>
              <span className="text-[11px] tabular-nums text-black/45 dark:text-white/45">
                {item.rating.toFixed(1)}
              </span>
            </span>
          )}
          {item.statusLabel && (
            <span
              className={`shrink-0 rounded px-1.5 py-0.5 text-[10px] font-medium leading-tight ${
                STATUS_STYLES[item.status] ||
                "bg-gray-100 text-gray-600 dark:bg-white/10 dark:text-gray-400"
              }`}
            >
              {item.statusLabel}
            </span>
          )}
        </div>

        {item.intro && (
          <p className="mt-1 line-clamp-1 text-[11px] leading-[1.4] text-black/45 dark:text-white/45">
            {item.intro}
          </p>
        )}
      </div>
    </div>
  );
}
