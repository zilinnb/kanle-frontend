"use client";

import { useEffect, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";

/**
 * 用浏览器原生 View Transitions 接管站内跳转：
 * - 只有带同名 view-transition-name 的元素（朋友圈封面）做共享元素过渡
 * - root 快照禁用动画，页面其他部分不闪、不淡入、不翻页
 */
export default function RouteTransition() {
  const router = useRouter();
  const pathname = usePathname();
  const routeResolveRef = useRef<(() => void) | null>(null);
  const currentPathRef = useRef(pathname);

  useEffect(() => {
    if (currentPathRef.current === pathname) return;
    currentPathRef.current = pathname;
    routeResolveRef.current?.();
    routeResolveRef.current = null;
  }, [pathname]);

  useEffect(() => {
    if (typeof document === "undefined") return;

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

      const startViewTransition = (
        document as Document & {
          startViewTransition?: (callback: () => Promise<void>) => unknown;
        }
      ).startViewTransition;
      if (!startViewTransition) return;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

      event.preventDefault();

      const navigate = () =>
        new Promise<void>((resolve) => {
          routeResolveRef.current = resolve;
          router.push(`${url.pathname}${url.search}${url.hash}`);
          // 兜底，防止路由失败时 View Transition 永远挂起
          window.setTimeout(resolve, 1800);
        });

      try {
        startViewTransition.call(document, navigate);
      } catch {
        navigate();
      }
    };

    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, [router]);

  return null;
}
