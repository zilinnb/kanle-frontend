"use client";

import Link from "next/link";
import { FileText } from "lucide-react";
import { getImageUrl, useSiteSettings } from "@/lib/site-settings-store";
import LazyImage from "@/components/LazyImage";
import type { ArticleEmbedData } from "../editor/embed-utils";

interface ArticleEmbedCardProps {
  article: ArticleEmbedData;
  className?: string;
}

export default function ArticleEmbedCard({ article, className }: ArticleEmbedCardProps) {
  const defaultCover = useSiteSettings((s) => s.defaultCover);
  const url = `/articles/${article.shortId || article.id}`;
  return (
    <Link
      href={url}
      className={`mt-2 flex w-full max-w-[240px] items-stretch overflow-hidden rounded-[8px] bg-[#f2f2f2] transition-colors hover:bg-[#eaeaea] dark:bg-white/[0.06] dark:hover:bg-white/[0.09] md:max-w-[280px] ${className || ""}`}
    >
      {/* 左侧封面 */}
      <div className="relative h-[72px] w-[72px] shrink-0 overflow-hidden bg-black/5 dark:bg-white/5 md:h-[80px] md:w-[80px]">
        {(article.cover || defaultCover) ? (
          <LazyImage
            src={getImageUrl(article.cover || defaultCover)}
            alt=""
            className="h-full w-full object-cover"
            onError={(e) => {
              (e.target as HTMLImageElement).style.display = "none";
            }}
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-wechat-time">
            <FileText className="h-5 w-5" />
          </div>
        )}
      </div>
      {/* 右侧内容 */}
      <div className="flex min-w-0 flex-1 flex-col justify-center bg-white/35 px-3 dark:bg-white/[0.04]">
        <p className="line-clamp-1 text-[14px] font-medium leading-[20px] text-black/[0.87] dark:text-white/90 md:text-[15px] md:leading-[21px]">
          {article.title || "文章"}
        </p>
        {article.excerpt && (
          <p className="mt-1 line-clamp-2 text-[12px] leading-[1.45] text-black/50 dark:text-white/50">
            {article.excerpt}
          </p>
        )}
      </div>
    </Link>
  );
}
