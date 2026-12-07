"use client";

import { useEffect, useRef } from "react";
import type { LayoutMorph } from "./layout-toggle";

const CELL_W = 9;
const CELL_H = 12;
const FONT = '500 8px ui-monospace, "SF Mono", Menlo, Consolas, monospace';
const FPS = 30;
const CLEAR_GAP = 24; // empty space kept beside the content column
const EDGE_FADE = 72; // the field thins out over this distance toward the content
const TRAIL_DECAY = 0.93; // per frame
const WAKE_RADIUS = 56;
const RIPPLE_SPEED = 0.32; // px per ms
const RIPPLE_WIDTH = 40;
const RIPPLE_LIFE = 1600; // ms
const ALPHA_LEVELS = 8;
const MORPH_WIDTH = 60; // px, the glowing band on the edge of a layout change

const easeOutCubic = (p: number) => 1 - (1 - p) ** 3;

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

/** Small integer hash, used to decide each cell's bit and when it flips. */
function hash(n: number) {
  n = (n ^ 61) ^ (n >>> 16);
  n = Math.imul(n, 9);
  n ^= n >>> 4;
  n = Math.imul(n, 0x27d4eb2d);
  return (n ^ (n >>> 15)) >>> 0;
}

/**
 * A field of 0s and 1s in the margins beside the page's content (the element
 * marked data-dot-exclude), in a pale beige that is barely there. A slow
 * current shapes where bits appear. Bits near the pointer warm up and glow very
 * faintly, and clicks send out a soft ripple. When the layout changes, a wave
 * spreads from the layout button and the bits glow along its edge.
 */
export function BinaryFieldBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const ink = readRgb("--field-ink", [205, 192, 168]);
    const glow = readRgb("--field-glow", [190, 160, 110]);
    const inkStyles = Array.from({ length: ALPHA_LEVELS }, (_, i) => `rgb(${ink.join(" ")} / ${(0.12 + (i / (ALPHA_LEVELS - 1)) * 0.33).toFixed(3)})`);
    const glowStyles = Array.from({ length: ALPHA_LEVELS }, (_, i) => `rgb(${glow.join(" ")} / ${(0.28 + (i / (ALPHA_LEVELS - 1)) * 0.32).toFixed(3)})`);
    const glowShadow = `rgb(${glow.join(" ")} / 0.45)`;

    let width = 0;
    let height = 0;
    let cols = 0;
    let rows = 0;
    let trail = new Float32Array(0);
    let frame = 0;
    let last = 0;
    let left = 0;
    let right = 0;
    const ripples: Ripple[] = [];
    let morph: (LayoutMorph & { start: number }) | null = null;
    const pointer = { x: -9999, y: -9999, moved: 0, inside: false };
    // Draw calls are grouped by color so each frame sets fillStyle a few times, not per glyph.
    const buckets: { x: number; y: number; ch: string }[][] = Array.from({ length: ALPHA_LEVELS * 2 }, () => []);

    const measure = () => {
      const rect = document.querySelector("[data-dot-exclude]")?.getBoundingClientRect();
      left = rect ? rect.left : width / 2;
      right = rect ? rect.right : width / 2;
    };

    /** 0 inside the content column and its gap, rising to 1 a little way outside it. */
    const edge = (x: number) => {
      const outside = x < left ? left - x : x > right ? x - right : -1;
      if (outside < CLEAR_GAP) return 0;
      return Math.min(1, (outside - CLEAR_GAP) / EDGE_FADE);
    };


    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cols = Math.ceil(width / CELL_W);
      rows = Math.ceil(height / CELL_H);
      trail = new Float32Array(cols * rows);
      measure();
    };

    const deposit = (px: number, py: number, radius: number, amount: number) => {
      const c0 = Math.max(0, Math.floor((px - radius) / CELL_W));
      const c1 = Math.min(cols - 1, Math.floor((px + radius) / CELL_W));
      const r0 = Math.max(0, Math.floor((py - radius) / CELL_H));
      const r1 = Math.min(rows - 1, Math.floor((py + radius) / CELL_H));
      for (let r = r0; r <= r1; r++) {
        for (let c = c0; c <= c1; c++) {
          const d = Math.hypot(c * CELL_W + CELL_W / 2 - px, r * CELL_H + CELL_H / 2 - py);
          if (d < radius) {
            const i = r * cols + c;
            trail[i] = Math.min(1.4, trail[i] + amount * (1 - d / radius));
          }
        }
      }
    };


    const draw = (t: number, animate: boolean) => {
      measure();
      ctx.clearRect(0, 0, width, height);
      for (const b of buckets) b.length = 0;

      if (animate) {
        for (let i = ripples.length - 1; i >= 0; i--) if (t - ripples[i].start > RIPPLE_LIFE) ripples.splice(i, 1);
        // Bits under the pointer stay softly lit while it rests, a little more as it moves.
        if (pointer.inside) {
          deposit(pointer.x, pointer.y, WAKE_RADIUS, 0.035 + 0.08 * pointer.moved);
          pointer.moved *= 0.85;
        }
      }

      // How far the layout-change wave has spread, if one is running.
      let front = -1;
      if (animate && morph) {
        const p = (t - morph.start) / morph.duration;
        if (p >= 1.15) morph = null;
        else front = morph.radius * easeOutCubic(Math.min(1, Math.max(0, p)));
      }

      const ts = t * 0.001;
      for (let r = 0; r < rows; r++) {
        const y = r * CELL_H + CELL_H / 2;
        for (let c = 0; c < cols; c++) {
          const x = c * CELL_W + CELL_W / 2;
          const e = edge(x);
          if (e === 0) continue;
          const i = r * cols + c;

          // The current: two slow interfering bands, like light on moving water.
          const current =
            0.5 +
            0.32 * Math.sin(x * 0.018 + ts * 0.35 + Math.sin(y * 0.011 - ts * 0.25) * 1.8) +
            0.18 * Math.sin(y * 0.024 - ts * 0.5 + x * 0.006);
          let energy = animate ? trail[i] : 0;
          for (const rp of ripples) {
            const age = t - rp.start;
            const band = 1 - Math.abs(Math.hypot(x - rp.x, y - rp.y) - age * RIPPLE_SPEED) / RIPPLE_WIDTH;
            if (band > 0) energy = Math.max(energy, band * (1 - age / RIPPLE_LIFE));
          }
          if (front >= 0 && morph) {
            // Bits on the wave's edge light up; the trail keeps a short afterglow behind it.
            const band = 1 - Math.abs(Math.hypot(x - morph.x, y - morph.y) - front) / MORPH_WIDTH;
            if (band > 0) {
              trail[i] = Math.max(trail[i], band * 0.9);
              energy = Math.max(energy, band);
            }
          }

          const level = (current - 0.42) * 1.6 * e;
          if (level < 0.05 && energy < 0.08) continue;

          // Calm cells flip now and then; energised ones flip fast.
          const rate = 0.15 + energy * 9;
          const bit = hash(i * 7919 + Math.floor(ts * rate + (hash(i) % 997) / 997)) & 1;
          let ch: string = bit ? "1" : "0";
          if (energy < 0.08 && level < 0.22) ch = level < 0.12 ? "·" : ":";

          if (energy >= 0.08) {
            const a = Math.min(ALPHA_LEVELS - 1, Math.floor(Math.min(1, energy) * e * ALPHA_LEVELS));
            buckets[ALPHA_LEVELS + a].push({ x, y, ch });
          } else {
            const a = Math.min(ALPHA_LEVELS - 1, Math.floor(Math.min(1, level) * ALPHA_LEVELS));
            buckets[a].push({ x, y, ch });
          }
        }
      }

      ctx.font = FONT;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      buckets.forEach((bucket, b) => {
        if (bucket.length === 0) return;
        const lit = b >= ALPHA_LEVELS;
        ctx.fillStyle = lit ? glowStyles[b - ALPHA_LEVELS] : inkStyles[b];
        // Lit bits get a faint halo; only these few pay for the blur.
        ctx.shadowColor = lit ? glowShadow : "transparent";
        ctx.shadowBlur = lit ? 6 : 0;
        for (const g of bucket) ctx.fillText(g.ch, g.x, g.y);
      });
      ctx.shadowBlur = 0;

      if (animate) for (let i = 0; i < trail.length; i++) trail[i] *= TRAIL_DECAY;
    };

    const loop = (t: number) => {
      frame = requestAnimationFrame(loop);
      if (t - last < 1000 / FPS) return;
      last = t;
      draw(t, true);
    };

    const start = () => {
      cancelAnimationFrame(frame);
      if (reducedMotion.matches) draw(0, false);
      else {
        last = performance.now();
        frame = requestAnimationFrame(loop);
      }
    };

    const onPointerMove = (event: PointerEvent) => {
      const dist = Math.hypot(event.clientX - pointer.x, event.clientY - pointer.y);
      pointer.x = event.clientX;
      pointer.y = event.clientY;
      pointer.moved = Math.min(1, pointer.moved + dist / 60);
      pointer.inside = true;
    };
    const onPointerLeave = () => {
      pointer.inside = false;
    };
    const onPointerDown = (event: PointerEvent) => {
      if (reducedMotion.matches) return;
      ripples.push({ x: event.clientX, y: event.clientY, start: performance.now() });
      if (ripples.length > 4) ripples.shift();
    };
    const onMorph = (event: Event) => {
      if (reducedMotion.matches) return;
      morph = { ...(event as CustomEvent<LayoutMorph>).detail, start: performance.now() };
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

    // The content column moves when the layout changes; a still field has to redraw for it.
    const layoutObserver = new MutationObserver(() => {
      if (reducedMotion.matches) draw(0, false);
    });
    layoutObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["data-layout"] });

    window.addEventListener("resize", onResize);
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerdown", onPointerDown, { passive: true });
    document.documentElement.addEventListener("pointerleave", onPointerLeave);
    window.addEventListener("layout-morph", onMorph);
    document.addEventListener("visibilitychange", onVisibility);
    reducedMotion.addEventListener("change", start);

    return () => {
      cancelAnimationFrame(frame);
      layoutObserver.disconnect();
      window.removeEventListener("resize", onResize);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerdown", onPointerDown);
      document.documentElement.removeEventListener("pointerleave", onPointerLeave);
      window.removeEventListener("layout-morph", onMorph);
      document.removeEventListener("visibilitychange", onVisibility);
      reducedMotion.removeEventListener("change", start);
    };
  }, []);

  return <canvas ref={canvasRef} aria-hidden="true" className="pointer-events-none fixed inset-0 z-0" />;
}
