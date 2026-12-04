"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";

const WELCOME = "欢迎来到我的朋友圈";
const TYPE_INTERVAL = 68;
const TYPE_START_DELAY = 180;
const REPLY_HOLD = 950;

type IntroStep = "typing" | "reply" | "reveal" | "done";

function firstFive(text: string): string {
  const clean = (text || "")
    .replace(/^[：:\s]+/, "")
    .replace(/\s+/g, " ")
    .trim();
  return `${Array.from(clean).slice(0, 5).join("") || "内容"}...`;
}

/** 根据当前完整页面生成 AI 回复文案 */
function buildReplyText(): string {
  const path = window.location.pathname;
  if (path === "/") return "打开朋友圈";
  if (path.startsWith("/archives")) return "打开归档";

  const hash = decodeURIComponent(window.location.hash || "");
  if (hash.startsWith("#comment-")) {
    const id = hash.slice(1);
    const commentEl = document.getElementById(id);
    const contentEl = commentEl?.querySelector<HTMLElement>("[data-comment-content]");
    const content = (contentEl?.textContent || "").trim();
    if (content) return `打开${firstFive(content)}评论`;
    return `打开${firstFive("")}评论`;
  }

  const title = (document.title || "").trim();
  return `打开${firstFive(title)}`;
}

/**
 * 完整加载页面时的对话进入动画：
 * 用户消息打字机 → AI 根据当前页面回复 → AI 呼吸点 → 从点展开页面。
 * 仅完整刷新/直接打开时出现，客户端路由（骨架屏）不触发。
 */
export default function SiteIntro() {
  const pathname = usePathname();
  const isAdmin = pathname?.startsWith("/admin") ?? false;
  const [step, setStep] = useState<IntroStep>("typing");
  const [typed, setTyped] = useState("");
  const [replyText, setReplyText] = useState("打开页面");
  const [pageReady, setPageReady] = useState(false);
  const dotRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (isAdmin) {
      document.documentElement.classList.remove("site-intro-active", "site-intro-revealing");
      setStep("done");
      return;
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
    let contextTimer: ReturnType<typeof setInterval> | null = null;
    let contextAttempts = 0;

    const resolveContext = () => {
      if (cancelled) return;
      const text = buildReplyText();
      setReplyText(text);
      const commentHash = window.location.hash.startsWith("#comment-");
      const commentResolved = commentHash
        ? !!document.querySelector(`${window.location.hash} [data-comment-content]`)
        : false;
      if (commentHash && commentResolved && contextTimer) {
        clearInterval(contextTimer);
        contextTimer = null;
      }
    };

    // 评论内容在页面渲染后才存在，做几次短轮询。
    resolveContext();
    contextTimer = setInterval(() => {
      contextAttempts += 1;
      resolveContext();
      if (contextAttempts >= 10 && contextTimer) {
        clearInterval(contextTimer);
        contextTimer = null;
      }
    }, 160);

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
      if (contextTimer) clearInterval(contextTimer);
    };
  }, [isAdmin]);

  useEffect(() => {
    if (isAdmin) return;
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
  }, [isAdmin]);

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

  if (isAdmin || step === "done") return null;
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
              <span className="site-intro-ai-reply">{replyText}</span>
              <span ref={dotRef} className="site-intro-dot" />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
