"use client";

import { useEffect, useRef } from "react";

const CELL_W = 12;
const CELL_H = 16;
const FONT = '500 11px ui-monospace, "SF Mono", Menlo, Consolas, monospace';
const FPS = 30;
const CLEAR_GAP = 24; // empty space kept beside the content column
const EDGE_FADE = 72; // the field thins out over this distance toward the content
const TRAIL_DECAY = 0.93; // per frame
const SWIMMERS = 3;
const WAKE_RADIUS = 64;
const RIPPLE_SPEED = 0.32; // px per ms
const RIPPLE_WIDTH = 40;
const RIPPLE_LIFE = 1600; // ms
const ALPHA_LEVELS = 8;

type Rgb = [number, number, number];

interface Swimmer {
  x: number;
  y: number;
  heading: number;
  speed: number;
  seed: number;
}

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
 * marked data-dot-exclude). A slow current shapes where bits appear, a few
 * swimmers leave trails of flipping green bits, the pointer leaves a wake and
 * clicks send out ripples.
 */
export function BinaryFieldBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const ink = readRgb("--field-ink", [20, 24, 31]);
    const accent = readRgb("--field-accent", [74, 138, 104]);
    const inkStyles = Array.from({ length: ALPHA_LEVELS }, (_, i) => `rgb(${ink.join(" ")} / ${(0.06 + (i / (ALPHA_LEVELS - 1)) * 0.3).toFixed(3)})`);
    const accentStyles = Array.from({ length: ALPHA_LEVELS }, (_, i) => `rgb(${accent.join(" ")} / ${(0.3 + (i / (ALPHA_LEVELS - 1)) * 0.65).toFixed(3)})`);

    let width = 0;
    let height = 0;
    let cols = 0;
    let rows = 0;
    let trail = new Float32Array(0);
    let frame = 0;
    let last = 0;
    let left = 0;
    let right = 0;
    const swimmers: Swimmer[] = [];
    const ripples: Ripple[] = [];
    const pointer = { x: -9999, y: -9999, moved: 0 };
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

    const marginWidth = (side: number) => (side < 0 ? left : width - right) - CLEAR_GAP;

    const placeSwimmer = (s: Swimmer) => {
      const side = marginWidth(-1) >= marginWidth(1) ? -1 : 1;
      const span = Math.max(0, marginWidth(side));
      s.x = side < 0 ? Math.random() * span : right + CLEAR_GAP + Math.random() * span;
      s.y = Math.random() * height;
      s.heading = Math.random() < 0.5 ? Math.PI / 2 : -Math.PI / 2;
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
      if (swimmers.length === 0) {
        for (let i = 0; i < SWIMMERS; i++) {
          const s: Swimmer = { x: 0, y: 0, heading: 0, speed: 26 + Math.random() * 22, seed: Math.random() * 1000 };
          placeSwimmer(s);
          swimmers.push(s);
        }
      } else {
        swimmers.forEach(placeSwimmer);
      }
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

    const moveSwimmers = (dt: number, t: number) => {
      for (const s of swimmers) {
        const side = s.x < left ? -1 : 1;
        const minX = side < 0 ? 0 : right + CLEAR_GAP;
        const maxX = side < 0 ? left - CLEAR_GAP : width;
        if (maxX - minX < 40) continue; // margin too narrow to swim in

        // Wander with a smooth, swimmer-specific wobble.
        s.heading += Math.sin(t * 0.0009 + s.seed) * 0.03 + Math.sin(t * 0.0023 + s.seed * 2) * 0.02;
        // Near a side edge, turn gradually back toward the middle of the lane.
        if (s.x < minX + 30 || s.x > maxX - 30) {
          const target = s.x < minX + 30 ? 0 : Math.PI;
          const diff = Math.atan2(Math.sin(target - s.heading), Math.cos(target - s.heading));
          s.heading += diff * 0.06;
        }
        s.x += Math.cos(s.heading) * s.speed * dt;
        s.y += Math.sin(s.heading) * s.speed * dt;
        s.x = Math.min(maxX - 4, Math.max(minX + 4, s.x));
        if (s.y < -40) s.y = height + 40;
        if (s.y > height + 40) s.y = -40;

        deposit(s.x, s.y, 20, 0.5);
        // A thinner tail a little way behind the head.
        deposit(s.x - Math.cos(s.heading) * 22, s.y - Math.sin(s.heading) * 22, 12, 0.25);
      }
    };

    const draw = (t: number, animate: boolean) => {
      measure();
      ctx.clearRect(0, 0, width, height);
      for (const b of buckets) b.length = 0;

      if (animate) {
        for (let i = ripples.length - 1; i >= 0; i--) if (t - ripples[i].start > RIPPLE_LIFE) ripples.splice(i, 1);
        if (pointer.moved > 0) {
          deposit(pointer.x, pointer.y, WAKE_RADIUS, 0.12 * pointer.moved);
          pointer.moved *= 0.85;
        }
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
        ctx.fillStyle = b < ALPHA_LEVELS ? inkStyles[b] : accentStyles[b - ALPHA_LEVELS];
        for (const g of bucket) ctx.fillText(g.ch, g.x, g.y);
      });

      if (animate) for (let i = 0; i < trail.length; i++) trail[i] *= TRAIL_DECAY;
    };

    const loop = (t: number) => {
      frame = requestAnimationFrame(loop);
      if (t - last < 1000 / FPS) return;
      const dt = Math.min(0.1, (t - last) / 1000);
      last = t;
      moveSwimmers(dt, t);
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
    };
    const onPointerDown = (event: PointerEvent) => {
      if (reducedMotion.matches) return;
      ripples.push({ x: event.clientX, y: event.clientY, start: performance.now() });
      if (ripples.length > 4) ripples.shift();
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
      else swimmers.forEach(placeSwimmer);
    });
    layoutObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["data-layout"] });

    window.addEventListener("resize", onResize);
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerdown", onPointerDown, { passive: true });
    document.addEventListener("visibilitychange", onVisibility);
    reducedMotion.addEventListener("change", start);

    return () => {
      cancelAnimationFrame(frame);
      layoutObserver.disconnect();
      window.removeEventListener("resize", onResize);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("visibilitychange", onVisibility);
      reducedMotion.removeEventListener("change", start);
    };
  }, []);

  return <canvas ref={canvasRef} aria-hidden="true" className="pointer-events-none fixed inset-0 z-0" />;
}
