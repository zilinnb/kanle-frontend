"use client";

import { useEffect, useState } from "react";
import { Info, X } from "lucide-react";
import { useSiteSettings } from "@/lib/site-settings-store";

function normalizeHost(value: string): string {
  const raw = (value || "").trim();
  if (!raw) return "";
  try {
    const url = raw.includes("://") ? new URL(raw) : new URL(`https://${raw}`);
    return url.hostname.toLowerCase().replace(/^www\./, "");
  } catch {
    return "";
  }
}

/**
 * 站外链接确认弹窗。
 * 只拦截真正的外部域名；本站域名及其子域名（如 *.kanle.net）直接放行。
 */
export default function ExternalLinkGuard() {
  const siteDomain = useSiteSettings((s) => s.domain);
  const [pendingUrl, setPendingUrl] = useState("");
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

      const anchor = (event.target as Element | null)?.closest?.("a[href]");
      if (!(anchor instanceof HTMLAnchorElement)) return;
      if (anchor.hasAttribute("download")) return;

      const rawHref = anchor.getAttribute("href") || "";
      if (
        !rawHref ||
        rawHref.startsWith("#") ||
        /^(mailto:|tel:|javascript:|blob:|data:)/i.test(rawHref)
      ) {
        return;
      }

      let url: URL;
      try {
        url = new URL(anchor.href, window.location.href);
      } catch {
        return;
      }
      if (url.protocol !== "http:" && url.protocol !== "https:") return;

      const currentHost = window.location.hostname.toLowerCase();
      const allowedBases = new Set<string>([
        currentHost.replace(/^www\./, ""),
        "localhost",
        "127.0.0.1",
      ]);
      const envHost = normalizeHost(process.env.NEXT_PUBLIC_SITE_URL || "");
      if (envHost) allowedBases.add(envHost);
      const configuredHost = normalizeHost(siteDomain);
      if (configuredHost) allowedBases.add(configuredHost);

      const targetHost = url.hostname.toLowerCase().replace(/^www\./, "");
      const allowed = Array.from(allowedBases).some((base) => {
        if (!base) return false;
        if (/^\d+\.\d+\.\d+\.\d+$/.test(base)) {
          return targetHost === base || currentHost === base;
        }
        return targetHost === base || targetHost.endsWith(`.${base}`);
      });
      if (allowed) return;

      event.preventDefault();
      event.stopPropagation();
      setPendingUrl(url.href);
      setOpen(true);
    };

    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, [siteDomain]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  if (!open) return null;

  const openLink = () => {
    if (!pendingUrl) return;
    window.open(pendingUrl, "_blank", "noopener,noreferrer");
    setOpen(false);
    setPendingUrl("");
  };

  return (
    <div
      className="fixed inset-0 z-[10050] flex items-center justify-center bg-black/45 px-5 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="即将离开本站"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) setOpen(false);
      }}
    >
      <div className="relative w-full max-w-[360px] rounded-2xl bg-white px-6 pb-5 pt-6 text-center shadow-2xl dark:bg-[#2a2a30]">
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="absolute left-3 top-3 flex h-8 w-8 items-center justify-center rounded-full text-wechat-time transition-colors hover:bg-black/5 hover:text-wechat-text dark:hover:bg-white/10"
          aria-label="关闭"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#1296db] text-white">
          <Info className="h-8 w-8" />
        </div>

        <h3 className="mt-4 text-[17px] font-semibold text-wechat-text dark:text-gray-100">
          将要访问
        </h3>

        <p className="mt-3 break-all text-[13px] leading-[1.6] text-wechat-time">
          {pendingUrl}
        </p>

        <p className="mt-2 text-[13px] leading-[1.7] text-wechat-text/80 dark:text-gray-300">
          您即将跳转上面这个链接，请确认是否继续访问。
        </p>

        <div className="mt-5 flex gap-3">
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="h-10 flex-1 rounded-lg bg-wechat-bubble text-[14px] text-wechat-text transition-opacity hover:opacity-80 dark:bg-white/10 dark:text-gray-200"
          >
            取消
          </button>
          <button
            type="button"
            onClick={openLink}
            className="h-10 flex-1 rounded-lg bg-wechat-nickname text-[14px] font-medium text-white transition-opacity hover:opacity-90"
          >
            继续访问
          </button>
        </div>
      </div>
    </div>
  );
}
