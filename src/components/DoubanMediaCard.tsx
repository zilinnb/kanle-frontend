"use client";

import { Film, Star } from "lucide-react";
import { getImageUrl } from "@/lib/site-settings-store";

export interface DoubanMediaItem {
  title: string;
  cover: string;
  rating: number;
  status?: string;
  statusLabel?: string;
  date?: string;
}

const STATUS_DOTS: Record<string, string> = {
  collect: "bg-emerald-500",
  do: "bg-sky-500",
  wish: "bg-amber-400",
};

export function formatDoubanDate(dateStr?: string): string {
  if (!dateStr) return "";
  const match = dateStr.match(/(\d{4})-(\d{1,2})-(\d{1,2})/);
  if (match) return `${parseInt(match[2], 10)}月${parseInt(match[3], 10)}日`;
  return dateStr;
}

/**
 * 影单统一卡片：侧栏、动态、归档、文章预览、选择影单弹窗共用。
 * 版式与侧栏「影单」列表完全一致：小海报 + 标题 + 星级/状态/日期。
 */
export default function DoubanMediaCard({
  item,
  className = "",
  surface = false,
}: {
  item: DoubanMediaItem;
  className?: string;
  /** 插入到动态/文章里的卡片使用浅灰底；侧栏保持无底色行 */
  surface?: boolean;
}) {
  const date = formatDoubanDate(item.date);
  const title = (item.title || "").split("\n")[0].split("/")[0].trim() || item.title;
  return (
    <div
      className={`flex items-start gap-3 ${
        surface
          ? "w-full max-w-[280px] rounded-lg bg-[#f2f2f2] px-2.5 py-2 dark:bg-[#2a2a30]"
          : ""
      } ${className}`}
    >
      {item.cover ? (
        <img
          src={getImageUrl(item.cover)}
          alt={item.title}
          loading="lazy"
          referrerPolicy="no-referrer"
          className="h-16 w-11 shrink-0 rounded-lg bg-wechat-bubble object-cover dark:bg-white/5"
        />
      ) : (
        <div className="flex h-16 w-11 shrink-0 items-center justify-center rounded-lg bg-wechat-bubble dark:bg-white/5">
          <Film className="h-4 w-4 text-wechat-time" />
        </div>
      )}
      <div className="min-w-0 flex-1 py-0.5">
        <p className="line-clamp-2 text-[13px] font-medium leading-[1.55] text-wechat-text">
          {title}
        </p>
        <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-wechat-time">
          {item.rating > 0 && (
            <span className="inline-flex items-center gap-0.5 tabular-nums text-wechat-text/70">
              <Star className="h-2.5 w-2.5 fill-amber-400 text-amber-400" />
              {item.rating.toFixed(1)}
            </span>
          )}
          {item.statusLabel && (
            <span className="inline-flex items-center gap-1">
              <span
                className={`h-1 w-1 rounded-full ${STATUS_DOTS[item.status || ""] || "bg-wechat-time/50"}`}
              />
              {item.statusLabel}
            </span>
          )}
          {date && (
            <>
              <span className="h-0.5 w-0.5 rounded-full bg-wechat-time/40" />
              <span>{date}</span>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
