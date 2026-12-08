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

function normalizeTitle(title: string): string {
  return (title || "").split("\n")[0].split("/")[0].trim() || title;
}

/**
 * 影单统一卡片。
 *
 * surface=true：插入到动态/文章/归档/编辑器预览时，使用文章卡片式布局：
 *   左侧竖版海报铺满高度，右侧标题 + 评分/状态，日期放在状态下面。
 * surface=false：侧栏影单保持紧凑的横向列表行。
 */
export default function DoubanMediaCard({
  item,
  className = "",
  surface = false,
}: {
  item: DoubanMediaItem;
  className?: string;
  surface?: boolean;
}) {
  const date = formatDoubanDate(item.date);
  const title = normalizeTitle(item.title);

  const rating = item.rating > 0 && (
    <span className="inline-flex items-center gap-0.5 tabular-nums text-wechat-text/70">
      <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
      {item.rating.toFixed(1)}
    </span>
  );

  const status = item.statusLabel && (
    <span className="inline-flex items-center gap-1">
      <span
        className={`h-1 w-1 rounded-full ${STATUS_DOTS[item.status || ""] || "bg-wechat-time/50"}`}
      />
      {item.statusLabel}
    </span>
  );

  if (surface) {
    return (
      <div
        className={`flex w-full max-w-[360px] overflow-hidden rounded-xl bg-[#f2f2f2] transition-colors dark:bg-[#2a2a30] ${className}`}
      >
        <div className="relative w-[84px] shrink-0 self-stretch bg-black/5 dark:bg-white/5">
          {item.cover ? (
            <img
              src={getImageUrl(item.cover)}
              alt={title}
              loading="lazy"
              referrerPolicy="no-referrer"
              className="absolute inset-0 h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center">
              <Film className="h-5 w-5 text-wechat-time" />
            </div>
          )}
        </div>
        <div className="flex min-w-0 flex-1 flex-col justify-center px-3 py-2.5">
          <p className="line-clamp-2 text-[14px] font-medium leading-[1.5] text-wechat-text md:text-[15px]">
            {title}
          </p>
          <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-wechat-time md:text-[12px]">
            {rating}
            {rating && status && <span className="h-0.5 w-0.5 rounded-full bg-wechat-time/40" />}
            {status}
          </div>
          {date && <p className="mt-1 text-[11px] leading-none text-wechat-time/75">{date}</p>}
        </div>
      </div>
    );
  }

  return (
    <div className={`flex items-start gap-3 ${className}`}>
      {item.cover ? (
        <img
          src={getImageUrl(item.cover)}
          alt={title}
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
        <p className="line-clamp-2 text-[13px] font-medium leading-[1.5] text-wechat-text">
          {title}
        </p>
        <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-wechat-time">
          {rating}
          {status}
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
