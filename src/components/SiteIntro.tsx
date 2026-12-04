"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";

const WELCOME = "欢迎来到我的朋友圈";
const TYPE_INTERVAL = 68;
const TYPE_START_DELAY = 180;
const REPLY_HOLD = 950;
const INTRO_SEEN_KEY = "kanle_intro_seen_v1";

type IntroStep = "typing" | "reply" | "reveal" | "done";

/**
 * 首页首次进入动画：
 * 1. 右侧打字机输出「欢迎来到我的朋友圈」
 * 2. 左侧 AI 气泡出现呼吸点（双方都不显示头像）
 * 3. 从 AI 呼吸点的位置向外展开整页
 *
 * 只有第一次访问首页时播放；刷新、从其他页面进入都不播放。
 */
export default function SiteIntro() {
  const pathname = usePathname();
  const isAdmin = pathname?.startsWith("/admin") ?? false;
  const isHome = pathname === "/";
  const [step, setStep] = useState<IntroStep>("typing");
  const [typed, setTyped] = useState("");
  const [pageReady, setPageReady] = useState(false);
  const dotRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!isHome || isAdmin) {
      document.documentElement.classList.remove("site-intro-active", "site-intro-revealing");
      setStep("done");
      return;
    }

    let hasSeen = false;
    try {
      hasSeen = localStorage.getItem(INTRO_SEEN_KEY) === "1";
    } catch {
      // localStorage 不可用时，本次仍展示一次
    }
    if (hasSeen) {
      document.documentElement.classList.remove("site-intro-active", "site-intro-revealing");
      setStep("done");
      return;
    }

    // 标记已看，后续刷新不再播放
    try {
      localStorage.setItem(INTRO_SEEN_KEY, "1");
    } catch {
      // ignore
    }

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      document.documentElement.classList.remove("site-intro-active", "site-intro-revealing");
      setStep("done");
      return;
    }

    let cancelled = false;
    let index = 0;
    let typeTimer: ReturnType<typeof setInterval> | null = null;
    let replyTimer: ReturnType<typeof setTimeout> | null = null;

    const startTimer = setTimeout(() => {
      typeTimer = setInterval(() => {
        index += 1;
        setTyped(WELCOME.slice(0, index));
        if (index >= WELCOME.length) {
          if (typeTimer) clearInterval(typeTimer);
          replyTimer = setTimeout(() => {
            if (!cancelled) setStep("reply");
          }, 420);
        }
      }, TYPE_INTERVAL);
    }, TYPE_START_DELAY);

    return () => {
      cancelled = true;
      clearTimeout(startTimer);
      if (typeTimer) clearInterval(typeTimer);
      if (replyTimer) clearTimeout(replyTimer);
    };
  }, [isHome, isAdmin]);

  // 等页面真正加载完成，避免展开后还是骨架
  useEffect(() => {
    if (!isHome || isAdmin) return;
    if (document.readyState === "complete") {
      setPageReady(true);
      return;
    }
    const onLoad = () => setPageReady(true);
    window.addEventListener("load", onLoad, { once: true });
    const fallback = setTimeout(() => setPageReady(true), 3000);
    return () => {
      window.removeEventListener("load", onLoad);
      clearTimeout(fallback);
    };
  }, [isHome, isAdmin]);

  useEffect(() => {
    if (step !== "reply" || !pageReady) return;
    const root = document.documentElement;
    const dot = dotRef.current;
    if (dot) {
      const rect = dot.getBoundingClientRect();
      root.style.setProperty("--site-intro-x", `${rect.left + rect.width / 2}px`);
      root.style.setProperty("--site-intro-y", `${rect.top + rect.height / 2}px`);
    }

    const timer = setTimeout(() => {
      root.classList.add("site-intro-revealing");
      setStep("reveal");
    }, REPLY_HOLD);
    return () => clearTimeout(timer);
  }, [step, pageReady]);

  useEffect(() => {
    if (step !== "reveal") return;
    const timer = setTimeout(() => {
      const root = document.documentElement;
      root.classList.remove("site-intro-active", "site-intro-revealing");
      root.style.removeProperty("--site-intro-x");
      root.style.removeProperty("--site-intro-y");
      setStep("done");
    }, 2300);
    return () => clearTimeout(timer);
  }, [step]);

  if (isAdmin || !isHome || step === "done") return null;
  const revealing = step === "reveal";

  return (
    <div aria-hidden="true" className={`site-intro ${revealing ? "site-intro--reveal" : ""}`}>
      <div className="site-intro-mask" />

      <div className="site-intro-chat">
        <div className="site-intro-row site-intro-row--user">
          <div className="site-intro-bubble site-intro-bubble--user">
            <span>{typed}</span>
            {step === "typing" && <span className="site-intro-cursor" />}
          </div>
        </div>

        {(step === "reply" || step === "reveal") && (
          <div className="site-intro-row site-intro-row--ai">
            <div className="site-intro-bubble site-intro-bubble--ai">
              <span ref={dotRef} className="site-intro-dot" />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
