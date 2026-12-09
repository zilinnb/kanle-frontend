"use client";

import { useEffect } from "react";

/**
 * 切到新标签页再回来时，部分浏览器/滚动容器会自己恢复到旧的滚动位置，
 * 看起来像页面自动滚动了一下。这里在隐藏时记录位置，回到前台时只在
 * 位置被浏览器改掉的情况下静默修正，不播放平滑滚动动画。
 */
export default function VisibilityScrollGuard() {
  useEffect(() => {
    if (typeof window === "undefined") return;
    if (window.location.pathname.startsWith("/admin")) return;

    const getScrollTarget = (): HTMLElement | Window => {
      const root = document.getElementById("scroll-root");
      if (root && root.scrollHeight > root.clientHeight) return root;
      return window;
    };

    const read = () => {
      const target = getScrollTarget();
      return target === window ? window.scrollY : (target as HTMLElement).scrollTop;
    };

    const write = (top: number) => {
      const target = getScrollTarget();
      if (target === window) {
        window.scrollTo({ top, behavior: "auto" });
      } else {
        (target as HTMLElement).scrollTop = top;
      }
    };

    let saved: { top: number } | null = null;
    let savedAtBottom = false;
    let pagehideTop: number | null = null;
    let restoreTimers: number[] = [];
    let userInteracted = false;

    const clearRestoreTimers = () => {
      restoreTimers.forEach((timer) => window.clearTimeout(timer));
      restoreTimers = [];
    };

    const onVisibilityChange = () => {
      if (document.visibilityState === "hidden") {
        clearRestoreTimers();
        const top = read();
        saved = { top };
        const target = getScrollTarget();
        const max =
          target === window
            ? document.documentElement.scrollHeight - window.innerHeight
            : (target as HTMLElement).scrollHeight - (target as HTMLElement).clientHeight;
        savedAtBottom = max > 0 && top >= max - 8;
        userInteracted = false;
        return;
      }

      if (!saved) return;
      // 已经在底部时，浏览器恢复滚动位置本身不会跳动；
      // 懒加载后高度变化再强行写 scrollTop 反而会闪一下。
      if (savedAtBottom) {
        saved = null;
        return;
      }
      const snapshot = saved;
      let attempts = 0;
      const restore = () => {
        if (userInteracted || !saved) return;
        const current = read();
        if (Math.abs(current - snapshot.top) > 2) {
          write(snapshot.top);
        }
        if (attempts++ < 12) {
          restoreTimers.push(window.setTimeout(restore, 120));
        }
      };
      restoreTimers.push(window.setTimeout(restore, 0));
    };

    const onPageHide = () => {
      pagehideTop = read();
    };

    const onPageShow = (event: PageTransitionEvent) => {
      if (event.persisted && pagehideTop !== null) {
        const top = pagehideTop;
        userInteracted = false;
        window.setTimeout(() => {
          if (!userInteracted) write(top);
        }, 0);
      }
    };

    const onUserIntent = () => {
      userInteracted = true;
      clearRestoreTimers();
      saved = null;
    };

    document.addEventListener("visibilitychange", onVisibilityChange);
    window.addEventListener("pagehide", onPageHide);
    window.addEventListener("pageshow", onPageShow);
    window.addEventListener("wheel", onUserIntent, { passive: true });
    window.addEventListener("touchstart", onUserIntent, { passive: true });
    window.addEventListener("keydown", onUserIntent);
    window.addEventListener("pointerdown", onUserIntent);

    return () => {
      clearRestoreTimers();
      document.removeEventListener("visibilitychange", onVisibilityChange);
      window.removeEventListener("pagehide", onPageHide);
      window.removeEventListener("pageshow", onPageShow);
      window.removeEventListener("wheel", onUserIntent);
      window.removeEventListener("touchstart", onUserIntent);
      window.removeEventListener("keydown", onUserIntent);
      window.removeEventListener("pointerdown", onUserIntent);
    };
  }, []);

  return null;
}
