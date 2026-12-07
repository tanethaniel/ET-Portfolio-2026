"use client";

import { useEffect, useRef } from "react";
import type { LayoutMorph } from "./layout-toggle";

const CELL_W = 9;
const CELL_H = 12;
const FONT = '500 8px ui-monospace, "SF Mono", Menlo, Consolas, monospace';
const BAND = 300; // px, how far the bits trail behind the wave's edge
const LEAD = 110; // px, how far they run ahead of it, over the old view
const ECHO_AT = 0.6; // a fainter second ring follows at this share of the edge's radius
const ECHO_WIDTH = 46;
const DRIFT = 7; // px, how far bits near the edge are blown outward
const BITS_LEVELS = 6;

const easeOutCubic = (p: number) => 1 - (1 - p) ** 3;

function hash(n: number) {
  n = (n ^ 61) ^ (n >>> 16);
  n = Math.imul(n, 9);
  n ^= n >>> 4;
  n = Math.imul(n, 0x27d4eb2d);
  return (n ^ (n >>> 15)) >>> 0;
}

function readRgb(name: string, fallback: string) {
  const raw = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return raw.split(/\s+/).length === 3 ? raw : fallback;
}

/**
 * The layout change, drawn as bits. While the new layout opens in a circle from
 * the layout button, a thick band of 0s and 1s rides its edge, over the page:
 * the old view dissolves into bits as the band reaches it, and the new view
 * resolves out of them as the band moves on.
 */
export function LayoutMorphOverlay() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    let frame = 0;
    let morph: (LayoutMorph & { start: number }) | null = null;
    let paper = "rgb(249 248 246)";
    let bitStyles: string[] = [];

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(window.innerWidth * dpr);
      canvas.height = Math.round(window.innerHeight * dpr);
      canvas.style.width = `${window.innerWidth}px`;
      canvas.style.height = `${window.innerHeight}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const draw = (t: number) => {
      const width = window.innerWidth;
      const height = window.innerHeight;
      ctx.clearRect(0, 0, width, height);
      if (!morph) return;

      // The first frame can carry a timestamp from just before the click; clamp it.
      const p = Math.min(1, Math.max(0, (t - morph.start) / morph.duration));
      const front = morph.radius * easeOutCubic(p);
      // Past the far corner the band thins away instead of stopping dead.
      const fade = p < 0.85 ? 1 : 1 - (p - 0.85) / 0.15;
      const inner = Math.max(0, front - BAND);
      const outer = front + LEAD;

      // Paper over the page across the band, solid at the edge, so the old view
      // fades into bits ahead of it and the new one emerges behind it.
      const span = outer - inner;
      const cover = ctx.createRadialGradient(morph.x, morph.y, inner, morph.x, morph.y, outer);
      cover.addColorStop(0, paper.replace(")", " / 0)"));
      cover.addColorStop(Math.max(0, (front - inner - BAND * 0.45) / span), paper.replace(")", ` / ${0.9 * fade})`));
      cover.addColorStop((front - inner) / span, paper.replace(")", ` / ${fade})`));
      cover.addColorStop(1, paper.replace(")", " / 0)"));
      ctx.fillStyle = cover;
      ctx.beginPath();
      ctx.arc(morph.x, morph.y, outer, 0, Math.PI * 2);
      if (inner > 0) ctx.arc(morph.x, morph.y, inner, 0, Math.PI * 2, true);
      ctx.fill("evenodd");

      // Bits across the band, flickering fast, brightest near the edge.
      const buckets: { x: number; y: number; ch: string }[][] = Array.from({ length: BITS_LEVELS }, () => []);
      const tick = Math.floor(t / 32);
      const echo = front * ECHO_AT;
      const c0 = Math.max(0, Math.floor((morph.x - outer) / CELL_W));
      const c1 = Math.min(Math.ceil(width / CELL_W), Math.ceil((morph.x + outer) / CELL_W));
      const r0 = Math.max(0, Math.floor((morph.y - outer) / CELL_H));
      const r1 = Math.min(Math.ceil(height / CELL_H), Math.ceil((morph.y + outer) / CELL_H));
      for (let r = r0; r <= r1; r++) {
        const y = r * CELL_H + CELL_H / 2;
        for (let c = c0; c <= c1; c++) {
          const x = c * CELL_W + CELL_W / 2;
          const d = Math.hypot(x - morph.x, y - morph.y);
          if (d > outer) continue;
          const i = r * 4099 + c;
          const seed = hash(i);
          const ch = hash(i * 7919 + tick) & 1 ? "1" : "0";

          if (d < inner) {
            // The echo: a thin, sparse ring of bits that trails the wave.
            const e = 1 - Math.abs(d - echo) / ECHO_WIDTH;
            if (e > 0 && seed % 1000 < e * 450) buckets[Math.max(0, Math.min(2, Math.floor(e * 3 * fade)))].push({ x, y, ch });
            continue;
          }

          // 0 at the edge, rising to 1 at either side of the band.
          const depth = d <= front ? (front - d) / BAND : (d - front) / LEAD;
          // Thin out toward both sides so each view shows through.
          if ((seed % 1000) / 1000 < depth * 0.9) continue;
          const level = Math.min(BITS_LEVELS - 1, Math.floor((1 - depth) * fade * BITS_LEVELS));
          if (!(level >= 0)) continue;
          // Bits near the edge are blown outward and wobble as the wave passes.
          const push = (1 - depth) * DRIFT + Math.sin(t * 0.018 + (seed % 628) / 100) * 2.5 * (1 - depth);
          const ux = d > 0 ? (x - morph.x) / d : 0;
          const uy = d > 0 ? (y - morph.y) / d : 0;
          buckets[level].push({ x: x + ux * push, y: y + uy * push, ch });
        }
      }
      ctx.font = FONT;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      buckets.forEach((bucket, b) => {
        ctx.fillStyle = bitStyles[b];
        // The brightest bits, right on the edge, carry a soft glow.
        const lit = b >= BITS_LEVELS - 2;
        ctx.shadowColor = lit ? bitStyles[BITS_LEVELS - 1] : "transparent";
        ctx.shadowBlur = lit ? 8 : 0;
        for (const g of bucket) ctx.fillText(g.ch, g.x, g.y);
      });
      ctx.shadowBlur = 0;

      if (p >= 1) morph = null;
    };

    const loop = (t: number) => {
      draw(t);
      if (morph) frame = requestAnimationFrame(loop);
      else ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    };

    const onMorph = (event: Event) => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const bg = getComputedStyle(document.body).backgroundColor.match(/[\d.]+/g);
      if (bg && bg.length >= 3) paper = `rgb(${bg[0]} ${bg[1]} ${bg[2]})`;
      const glow = readRgb("--field-glow", "190 160 110");
      bitStyles = Array.from({ length: BITS_LEVELS }, (_, i) => `rgb(${glow} / ${(0.25 + (i / (BITS_LEVELS - 1)) * 0.6).toFixed(3)})`);
      resize();
      morph = { ...(event as CustomEvent<LayoutMorph>).detail, start: performance.now() };
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(loop);
    };

    window.addEventListener("layout-morph", onMorph);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("layout-morph", onMorph);
    };
  }, []);

  // Its own view-transition layer keeps it live and above both the old and new views.
  return <canvas ref={canvasRef} aria-hidden="true" className="layout-morph-overlay pointer-events-none fixed inset-0 z-40" />;
}
