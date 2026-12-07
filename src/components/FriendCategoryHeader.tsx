"use client";

import { ChevronDown } from "lucide-react";

interface FriendCategoryHeaderProps {
  category: string;
  count: number;
  expanded: boolean;
  onToggle: () => void;
  className?: string;
}

/** 友链分类标题：可折叠，移动端/桌面端共用 */
export default function FriendCategoryHeader({
  category,
  count,
  expanded,
  onToggle,
  className = "",
}: FriendCategoryHeaderProps) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-expanded={expanded}
      className={`group flex w-full items-center justify-between gap-2 rounded-xl px-2 py-2 text-left transition-colors hover:bg-black/[0.035] dark:hover:bg-white/[0.06] ${className}`}
    >
      <span className="flex min-w-0 items-center gap-2">
        <span className="h-3.5 w-[2px] shrink-0 rounded-full bg-wechat-nickname" />
        <span className="truncate text-[12px] font-semibold tracking-wide text-wechat-text">
          {category}
        </span>
        <span className="shrink-0 rounded-full bg-black/[0.04] px-1.5 py-0.5 text-[10px] tabular-nums text-wechat-time dark:bg-white/[0.08]">
          {count}
        </span>
      </span>
      <ChevronDown
        className={`h-3.5 w-3.5 shrink-0 text-wechat-time transition-transform duration-200 ${
          expanded ? "" : "-rotate-90"
        }`}
      />
    </button>
  );
}
