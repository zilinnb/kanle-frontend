"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";

type IntroPhase = "loading" | "reveal" | "done";

/**
 * 站点进入动画：
 * 1. 中间一个圆点呼吸闪动
 * 2. 页面加载完成后，从中心向外逐渐展开
 * 3. 展开完成移除遮罩
 *
 * 只在首次完整加载时出现；客户端路由跳转不会重复触发。
 */
export default function SiteIntro() {
  const pathname = usePathname();
  const isAdmin = pathname?.startsWith("/admin") ?? false;
  const [phase, setPhase] = useState<IntroPhase>("loading");

  useEffect(() => {
    const root = document.documentElement;

    if (isAdmin) {
      root.classList.remove("site-intro-active", "site-intro-revealing");
      setPhase("done");
      return;
    }

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      root.classList.add("site-intro-revealing");
      setPhase("reveal");
      return;
    }

    let finished = false;
    const startedAt = performance.now();
    let revealTimer: ReturnType<typeof setTimeout> | null = null;
    let fallbackTimer: ReturnType<typeof setTimeout> | null = null;

    const reveal = () => {
      if (finished) return;
      finished = true;
      if (fallbackTimer) clearTimeout(fallbackTimer);
      const minHold = 1200;
      const wait = Math.max(0, minHold - (performance.now() - startedAt));
      revealTimer = setTimeout(() => {
        root.classList.add("site-intro-revealing");
        setPhase("reveal");
      }, wait);
    };

    if (document.readyState === "complete") {
      reveal();
    } else {
      window.addEventListener("load", reveal, { once: true });
    }
    fallbackTimer = setTimeout(reveal, 2800);

    return () => {
      window.removeEventListener("load", reveal);
      if (revealTimer) clearTimeout(revealTimer);
      if (fallbackTimer) clearTimeout(fallbackTimer);
    };
  }, [isAdmin]);

  useEffect(() => {
    if (phase !== "reveal") return;
    const timer = setTimeout(() => {
      document.documentElement.classList.remove("site-intro-active", "site-intro-revealing");
      setPhase("done");
    }, 2300);
    return () => clearTimeout(timer);
  }, [phase]);

  if (isAdmin || phase === "done") return null;

  return (
    <div
      aria-hidden="true"
      className={`site-intro ${phase === "reveal" ? "site-intro--reveal" : ""}`}
    >
      <div className="site-intro-mask" />
      <span className="site-intro-dot" />
    </div>
  );
}
