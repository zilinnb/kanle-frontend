"use client";

type DockSide = "left" | "right";

/**
 * 小球吸附动画：从圆球位置生成一颗水珠，变成水滴后落到中间内容卡片的边缘，
 * 并在边缘产生一圈水波和几颗细小飞溅。
 */
export function spawnDockWaterDrop(anchor: HTMLElement, side: DockSide): void {
  if (typeof window === "undefined") return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const card = document.getElementById("scroll-root");
  if (!card) return;

  const beadRect = anchor.getBoundingClientRect();
  const cardRect = card.getBoundingClientRect();
  if (beadRect.width <= 0 || beadRect.height <= 0 || cardRect.width <= 0) return;

  const startX = beadRect.left + beadRect.width / 2;
  const startY = beadRect.top + beadRect.height / 2;
  const edgeX = side === "right" ? cardRect.right - 1 : cardRect.left + 1;
  const targetY = Math.min(
    Math.max(startY + 46, cardRect.top + 26),
    cardRect.bottom - 26
  );
  const dx = edgeX - startX;
  const dy = targetY - startY;

  const drop = document.createElement("div");
  drop.setAttribute("aria-hidden", "true");
  drop.style.cssText = [
    "position:fixed",
    `left:${startX}px`,
    `top:${startY}px`,
    "width:20px",
    "height:20px",
    "z-index:9998",
    "pointer-events:none",
    "border-radius:50%",
    "background:radial-gradient(circle at 32% 24%,rgba(255,255,255,0.98),rgba(255,255,255,0.58) 40%,rgba(255,255,255,0.12) 76%)",
    "border:1px solid rgba(255,255,255,0.72)",
    "box-shadow:0 8px 22px rgba(15,23,42,0.14),inset 0 1px 0 rgba(255,255,255,0.9)",
    "backdrop-filter:blur(5px)",
    "-webkit-backdrop-filter:blur(5px)",
    "transform:translate(-50%,-50%)",
    "will-change:transform,opacity,border-radius,filter",
  ].join(";");
  document.body.appendChild(drop);

  const animation = drop.animate(
    [
      {
        transform: "translate(-50%,-50%) scale(1,1)",
        borderRadius: "50%",
        opacity: 1,
        filter: "blur(0px)",
      },
      {
        transform: "translate(-50%,-58%) scale(0.8,1.16)",
        borderRadius: "50% 50% 50% 50% / 64% 64% 36% 36%",
        opacity: 1,
        filter: "blur(0px)",
        offset: 0.22,
      },
      {
        transform: `translate(calc(-50% + ${dx * 0.55}px), calc(-50% + ${dy * 0.35}px)) scale(0.58,0.82)`,
        borderRadius: "50% 50% 50% 50% / 68% 68% 32% 32%",
        opacity: 0.9,
        filter: "blur(0.2px)",
        offset: 0.62,
      },
      {
        transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) scale(0.28,0.5)`,
        borderRadius: "50% 50% 50% 50% / 72% 72% 28% 28%",
        opacity: 0.45,
        filter: "blur(0.6px)",
        offset: 0.9,
      },
      {
        transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy + 7}px)) scale(0.08,0.16)`,
        borderRadius: "50%",
        opacity: 0,
        filter: "blur(2px)",
      },
    ],
    {
      duration: 680,
      easing: "cubic-bezier(0.4, 0, 0.2, 1)",
      fill: "forwards",
    }
  );

  animation.onfinish = () => {
    drop.remove();
    spawnRipple(edgeX, targetY);
  };
}

function spawnRipple(x: number, y: number): void {
  const ring = document.createElement("div");
  ring.setAttribute("aria-hidden", "true");
  ring.style.cssText = [
    "position:fixed",
    `left:${x}px`,
    `top:${y}px`,
    "width:12px",
    "height:12px",
    "z-index:9998",
    "pointer-events:none",
    "border-radius:50%",
    "border:1px solid rgba(255,255,255,0.88)",
    "box-shadow:0 0 12px rgba(255,255,255,0.3)",
    "transform:translate(-50%,-50%) scale(0.3)",
    "will-change:transform,opacity",
  ].join(";");
  document.body.appendChild(ring);

  const anim = ring.animate(
    [
      { transform: "translate(-50%,-50%) scale(0.3)", opacity: 0.9 },
      { transform: "translate(-50%,-50%) scale(2.4)", opacity: 0 },
    ],
    { duration: 480, easing: "cubic-bezier(0.16,1,0.3,1)" }
  );
  anim.onfinish = () => ring.remove();

  for (let i = 0; i < 4; i += 1) {
    const angle = (Math.PI * 2 * i) / 4 + Math.PI / 5;
    const distance = 10 + (i % 2) * 4;
    const dot = document.createElement("div");
    dot.setAttribute("aria-hidden", "true");
    dot.style.cssText = [
      "position:fixed",
      `left:${x}px`,
      `top:${y}px`,
      `width:${3 + (i % 2)}px`,
      `height:${3 + (i % 2)}px`,
      "z-index:9998",
      "pointer-events:none",
      "border-radius:50%",
      "background:rgba(255,255,255,0.9)",
      "box-shadow:0 1px 4px rgba(15,23,42,0.1)",
      "transform:translate(-50%,-50%)",
      "will-change:transform,opacity",
    ].join(";");
    document.body.appendChild(dot);

    const splash = dot.animate(
      [
        {
          transform: "translate(-50%,-50%) scale(0.4)",
          opacity: 0.9,
        },
        {
          transform: `translate(calc(-50% + ${Math.cos(angle) * distance}px), calc(-50% + ${Math.sin(angle) * distance}px)) scale(0.1)`,
          opacity: 0,
        },
      ],
      { duration: 360 + i * 24, easing: "cubic-bezier(0.16,1,0.3,1)" }
    );
    splash.onfinish = () => dot.remove();
  }
}
