"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";

/**
 * AJAX 跳转等待提示：
 * - 不显示进度条
 * - 不移动/不渐显页面和顶栏
 * - 只在内容中心显示一个呼吸点
 * 80ms 内完成的路由不显示，避免快速跳转闪一下。
 */
export default function RouteLoading() {
  const pathname = usePathname();
  const [visible, setVisible] = useState(false);
  const showTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const hideTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const previousPathRef = useRef(pathname);

  const clearTimers = () => {
    if (showTimerRef.current) {
      clearTimeout(showTimerRef.current);
      showTimerRef.current = null;
    }
    if (hideTimerRef.current) {
      clearTimeout(hideTimerRef.current);
      hideTimerRef.current = null;
    }
  };

  const schedule = () => {
    clearTimers();
    showTimerRef.current = setTimeout(() => setVisible(true), 80);
    hideTimerRef.current = setTimeout(() => setVisible(false), 6000);
  };

  useEffect(() => {
    if (previousPathRef.current === pathname) return;
    previousPathRef.current = pathname;
    clearTimers();
    setVisible(false);
  }, [pathname]);

  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const anchor = (event.target as Element | null)?.closest?.("a");
      if (!(anchor instanceof HTMLAnchorElement)) return;
      if (anchor.target && anchor.target !== "_self") return;
      if (anchor.hasAttribute("download")) return;

      let url: URL;
      try {
        url = new URL(anchor.href, window.location.href);
      } catch {
        return;
      }
      if (url.origin !== window.location.origin) return;
      if (url.pathname === window.location.pathname) return;
      schedule();
    };

    const onPopState = () => schedule();

    document.addEventListener("click", onClick, true);
    window.addEventListener("popstate", onPopState);
    return () => {
      document.removeEventListener("click", onClick, true);
      window.removeEventListener("popstate", onPopState);
      clearTimers();
    };
  }, []);

  if (!visible) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[45] flex items-center justify-center"
    >
      <span className="route-loading-dot h-2.5 w-2.5 rounded-full bg-black/35 shadow-[0_0_16px_rgba(0,0,0,0.18)] dark:bg-white/55 dark:shadow-[0_0_18px_rgba(255,255,255,0.18)]" />
    </div>
  );
}
