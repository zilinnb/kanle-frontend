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
 * 文章详情 / 文章编辑器预览专用影单卡片。
 * 左海报、右标题 + 五星 + 状态胶囊 + 两行简介，宽度铺满文章内容区。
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
      className={`flex w-full items-stretch overflow-hidden rounded-xl bg-[#f2f2f2] transition-colors group-hover:bg-[#ececec] dark:bg-[#2a2a30] dark:group-hover:bg-[#33333a] ${className}`}
    >
      <div className="relative w-[88px] shrink-0 self-stretch overflow-hidden bg-black/5 dark:bg-white/5">
        {item.cover ? (
          <img
            src={getImageUrl(item.cover)}
            alt={item.title}
            loading="lazy"
            referrerPolicy="no-referrer"
            className="absolute inset-0 h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center">
            <Film className="h-5 w-5 text-black/30 dark:text-white/30" />
          </div>
        )}
      </div>

      <div className="flex min-w-0 flex-1 flex-col justify-center px-3.5 py-3">
        <p className="line-clamp-1 text-[15px] font-medium leading-[21px] text-black/[0.87] dark:text-white/90">
          {item.title}
        </p>

        <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
          {item.rating > 0 && (
            <span className="flex items-center gap-0.5">
              {[1, 2, 3, 4, 5].map((n) => (
                <Star
                  key={n}
                  className={`h-3.5 w-3.5 ${
                    n <= Math.round(item.rating)
                      ? "fill-amber-400 text-amber-400"
                      : "fill-transparent text-black/15 dark:text-white/20"
                  }`}
                />
              ))}
            </span>
          )}
          {item.statusLabel && (
            <span
              className={`rounded px-1.5 py-0.5 text-[11px] font-medium leading-tight ${
                STATUS_STYLES[item.status] ||
                "bg-gray-100 text-gray-600 dark:bg-white/10 dark:text-gray-400"
              }`}
            >
              {item.statusLabel}
            </span>
          )}
        </div>

        {item.intro && (
          <p className="mt-1.5 line-clamp-2 text-[12px] leading-[1.5] text-black/50 dark:text-white/50 md:text-[13px]">
            {item.intro}
          </p>
        )}
      </div>
    </div>
  );
}
