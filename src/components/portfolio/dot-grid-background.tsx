"use client";

import { useEffect, useRef } from "react";

const SPACING = 22;
const BASE_RADIUS = 0.9;
const BASE_ALPHA = 0.17;
const HOVER_RADIUS = 150;
const PUSH = 7;
const RIPPLE_SPEED = 0.45; // px per ms
const RIPPLE_WIDTH = 46;
const RIPPLE_LIFE = 1400; // ms
const MAX_RIPPLES = 4;
const CLEAR_GAP = 24; // empty space kept beside the content column
const EDGE_FADE = 60; // dots grow back to full size over this distance

type Rgb = [number, number, number];

interface Ripple {
  x: number;
  y: number;
  start: number;
}

function readRgb(name: string, fallback: Rgb): Rgb {
  const raw = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  const parts = raw.split(/\s+/).map(Number);
  return parts.length === 3 && parts.every((n) => Number.isFinite(n)) ? (parts as Rgb) : fallback;
}

function smoothstep(t: number) {
  return t * t * (3 - 2 * t);
}

/** 0 inside the content column (and its gap), rising to 1 a little way outside it. */
function edgeScale(x: number, left: number, right: number) {
  const outside = x < left ? left - x : x > right ? x - right : -1;
  if (outside < CLEAR_GAP) return 0;
  return Math.min(1, (outside - CLEAR_GAP) / EDGE_FADE);
}

/**
 * A fixed, full-viewport dot grid in the margins beside the page's content
 * (the element marked data-dot-exclude). Dots near the pointer swell, take on
 * the accent color and drift away from the cursor; clicks send out a ripple.
 */
export function DotGridBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let width = 0;
    let height = 0;
    let dpr = 1;
    const dot = readRgb("--dot", [20, 24, 31]);
    const active = readRgb("--dot-active", [74, 138, 104]);
    let frame = 0;

    // Eased pointer state; strength fades in/out as the pointer enters or leaves.
    const pointer = { x: -9999, y: -9999, tx: -9999, ty: -9999, strength: 0, target: 0 };
    const ripples: Ripple[] = [];


    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const draw = (now: number, animate: boolean) => {
      ctx.clearRect(0, 0, width, height);

      if (animate) {
        pointer.x += (pointer.tx - pointer.x) * 0.18;
        pointer.y += (pointer.ty - pointer.y) * 0.18;
        pointer.strength += (pointer.target - pointer.strength) * 0.08;
        for (let i = ripples.length - 1; i >= 0; i--) {
          if (now - ripples[i].start > RIPPLE_LIFE) ripples.splice(i, 1);
        }
      }

      const content = document.querySelector("[data-dot-exclude]")?.getBoundingClientRect();
      const left = content ? content.left : width / 2;
      const right = content ? content.right : width / 2;

      const offsetX = ((width % SPACING) + SPACING) / 2;
      const offsetY = ((height % SPACING) + SPACING) / 2;
      const lit: { x: number; y: number; r: number; e: number }[] = [];

      // Calm dots share one path and one fill for speed.
      ctx.beginPath();
      for (let y = offsetY; y < height; y += SPACING) {
        for (let x = offsetX; x < width; x += SPACING) {
          const scale = edgeScale(x, left, right);
          if (scale === 0) continue;
          let e = 0;
          let dx = 0;
          let dy = 0;

          if (animate && pointer.strength > 0.01) {
            const px = x - pointer.x;
            const py = y - pointer.y;
            const d = Math.hypot(px, py);
            if (d < HOVER_RADIUS) {
              const t = smoothstep(1 - d / HOVER_RADIUS) * pointer.strength;
              e = t;
              if (d > 0.001) {
                dx = (px / d) * PUSH * t;
                dy = (py / d) * PUSH * t;
              }
            }
          }

          for (const r of ripples) {
            const age = now - r.start;
            const ring = age * RIPPLE_SPEED;
            const d = Math.hypot(x - r.x, y - r.y);
            const band = 1 - Math.abs(d - ring) / RIPPLE_WIDTH;
            if (band > 0) {
              const fade = 1 - age / RIPPLE_LIFE;
              e = Math.max(e, smoothstep(band) * fade * 0.9);
            }
          }

          // A slow travelling swell keeps the grid alive when nothing else is happening.
          const ambient = animate ? 0.25 * (1 + Math.sin(x * 0.012 + y * 0.009 - now * 0.0007)) : 0;
          const radius = (BASE_RADIUS + ambient * 0.35) * scale;
          e *= scale;

          if (e > 0.02) {
            lit.push({ x: x + dx, y: y + dy, r: radius + e * 1.7, e });
          } else {
            ctx.moveTo(x + radius, y);
            ctx.arc(x, y, radius, 0, Math.PI * 2);
          }
        }
      }
      ctx.fillStyle = `rgb(${dot[0]} ${dot[1]} ${dot[2]} / ${BASE_ALPHA})`;
      ctx.fill();

      for (const p of lit) {
        const c = dot.map((v, i) => Math.round(v + (active[i] - v) * p.e));
        ctx.fillStyle = `rgb(${c[0]} ${c[1]} ${c[2]} / ${BASE_ALPHA + p.e * 0.6})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const loop = (now: number) => {
      draw(now, true);
      frame = requestAnimationFrame(loop);
    };

    const start = () => {
      cancelAnimationFrame(frame);
      if (reducedMotion.matches) draw(0, false);
      else frame = requestAnimationFrame(loop);
    };

    const onPointerMove = (event: PointerEvent) => {
      if (pointer.target === 0) {
        // Jump to the entry point instead of sliding in from far away.
        pointer.x = event.clientX;
        pointer.y = event.clientY;
      }
      pointer.tx = event.clientX;
      pointer.ty = event.clientY;
      pointer.target = event.pointerType === "touch" ? 0.8 : 1;
    };
    const onPointerLeave = () => {
      pointer.target = 0;
    };
    const onPointerDown = (event: PointerEvent) => {
      if (reducedMotion.matches) return;
      ripples.push({ x: event.clientX, y: event.clientY, start: performance.now() });
      if (ripples.length > MAX_RIPPLES) ripples.shift();
    };
    const onVisibility = () => {
      if (document.hidden) cancelAnimationFrame(frame);
      else start();
    };
    const onResize = () => {
      resize();
      if (reducedMotion.matches) draw(0, false);
    };

    resize();
    start();

    // The content column moves when the layout changes; a still grid has to redraw for it.
    const layoutObserver = new MutationObserver(() => {
      if (reducedMotion.matches) draw(0, false);
    });
    layoutObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["data-layout"] });

    window.addEventListener("resize", onResize);
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerdown", onPointerDown, { passive: true });
    document.documentElement.addEventListener("pointerleave", onPointerLeave);
    window.addEventListener("blur", onPointerLeave);
    document.addEventListener("visibilitychange", onVisibility);
    reducedMotion.addEventListener("change", start);

    return () => {
      cancelAnimationFrame(frame);
      layoutObserver.disconnect();
      window.removeEventListener("resize", onResize);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerdown", onPointerDown);
      document.documentElement.removeEventListener("pointerleave", onPointerLeave);
      window.removeEventListener("blur", onPointerLeave);
      document.removeEventListener("visibilitychange", onVisibility);
      reducedMotion.removeEventListener("change", start);
    };
  }, []);

  return <canvas ref={canvasRef} aria-hidden="true" className="pointer-events-none fixed inset-0 z-0" />;
}
