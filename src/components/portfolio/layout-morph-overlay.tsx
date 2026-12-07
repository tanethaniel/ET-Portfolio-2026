"use client";

import { useEffect, useRef } from "react";
import type { LayoutMorph } from "./layout-toggle";

// The page is eaten in bites of nine small, tightly packed bits (three across, three down).
const BIT_W = 6;
const BIT_H = 8;
const BITE_W = BIT_W * 3;
const BITE_H = BIT_H * 3;
const FONT = '500 6px ui-monospace, "SF Mono", Menlo, Consolas, monospace';
const LEVELS = 6;
/** Shares of the morph's duration: a bite turns to bits over WARN before it is eaten, and fades over GONE after. */
const WARN = 0.07;
const GONE = 0.16;
/** Stray bits scattered this far ahead of the bites, over the old view. */
const CRUMBS = 0.17;
/** How ragged the eaten edge is, as a share of the full sweep. */
const RAGGED = 0.16;
const NOISE_SCALE = 150; // px across one blob of the ragged edge

function hash(n: number) {
  n = (n ^ 61) ^ (n >>> 16);
  n = Math.imul(n, 9);
  n ^= n >>> 4;
  n = Math.imul(n, 0x27d4eb2d);
  return (n ^ (n >>> 15)) >>> 0;
}

/** Smooth value noise in 0–1, so bites come in blobs rather than salt. */
function noise(x: number, y: number) {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const fx = x - xi;
  const fy = y - yi;
  const v = (i: number, j: number) => (hash((i + 1013) * 7919 + (j + 1009) * 104729) % 1000) / 1000;
  const sx = fx * fx * (3 - 2 * fx);
  const sy = fy * fy * (3 - 2 * fy);
  const top = v(xi, yi) + (v(xi + 1, yi) - v(xi, yi)) * sx;
  const bottom = v(xi, yi + 1) + (v(xi + 1, yi + 1) - v(xi, yi + 1)) * sx;
  return top + (bottom - top) * sy;
}

/** Inverse of easeOutCubic: when the background's ripple reaches a given share of its radius. */
const reach = (share: number) => 1 - Math.cbrt(1 - Math.min(1, Math.max(0, share)));

function readRgb(name: string, fallback: string) {
  const raw = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return raw.split(/\s+/).length === 3 ? raw : fallback;
}

/**
 * The layout change, drawn as bits eating the page. Starting at the layout
 * button, bites of the old view turn into flickering 0s and 1s, are eaten
 * away, and the new view shows through the holes as the bits fade. The edge
 * is ragged and spreads in blobs, so it reads as something consuming the page
 * rather than a wipe.
 *
 * The holes are a clip-path on the new view's snapshot, rebuilt each frame.
 */
export function LayoutMorphOverlay() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    let frame = 0;
    let morph: (LayoutMorph & { start: number }) | null = null;
    let cols = 0;
    let rows = 0;
    let eatAt = new Float32Array(0);
    let eatenCount = -1;
    let paper = "249 248 246";
    let tileStyles: string[] = [];
    let bitStyles: string[] = [];
    let clip: HTMLStyleElement | null = null;

    const setClip = (css: string) => {
      if (!clip) {
        clip = document.createElement("style");
        document.head.appendChild(clip);
      }
      clip.textContent = css;
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(window.innerWidth * dpr);
      canvas.height = Math.round(window.innerHeight * dpr);
      canvas.style.width = `${window.innerWidth}px`;
      canvas.style.height = `${window.innerHeight}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    /** When each bite is eaten, as a share of the morph: nearer the button first, in ragged blobs. */
    const plan = (m: LayoutMorph) => {
      cols = Math.ceil(window.innerWidth / BITE_W);
      rows = Math.ceil(window.innerHeight / BITE_H);
      eatAt = new Float32Array(cols * rows);
      const seed = hash(Math.floor(performance.now()));
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const x = c * BITE_W + BITE_W / 2;
          const y = r * BITE_H + BITE_H / 2;
          const share = Math.hypot(x - m.x, y - m.y) / m.radius;
          const blob = noise(x / NOISE_SCALE + (seed % 97), y / NOISE_SCALE + (seed % 89));
          const jitter = (hash(r * 4099 + c + seed) % 1000) / 1000;
          const ragged = (blob * 0.75 + jitter * 0.25 - 0.5) * RAGGED * 2;
          eatAt[r * cols + c] = Math.min(0.97, reach(share + ragged));
        }
      }
      eatenCount = -1;
    };

    /** Clip the new view to the eaten bites, merged into runs along each row. */
    const updateClip = (p: number) => {
      let count = 0;
      let d = "";
      for (let r = 0; r < rows; r++) {
        let run = -1;
        for (let c = 0; c <= cols; c++) {
          const eaten = c < cols && eatAt[r * cols + c] <= p;
          if (eaten) count++;
          if (eaten && run < 0) run = c;
          if (!eaten && run >= 0) {
            d += `M${run * BITE_W} ${r * BITE_H}h${(c - run) * BITE_W}v${BITE_H}h${-(c - run) * BITE_W}z`;
            run = -1;
          }
        }
      }
      if (count === eatenCount) return;
      eatenCount = count;
      setClip(`::view-transition-new(root){clip-path:path('${d || "M0 0z"}')}`);
    };

    const draw = (t: number) => {
      const width = window.innerWidth;
      const height = window.innerHeight;
      ctx.clearRect(0, 0, width, height);
      if (!morph) return;

      // The first frame can carry a timestamp from just before the click; clamp it.
      const p = Math.max(0, (t - morph.start) / morph.duration);
      if (p < 1) updateClip(p);
      else if (eatenCount !== -2) {
        eatenCount = -2;
        setClip("::view-transition-new(root){clip-path:none}");
      }

      const tiles: { x: number; y: number }[][] = Array.from({ length: LEVELS }, () => []);
      const bits: { x: number; y: number; ch: string }[][] = Array.from({ length: LEVELS }, () => []);
      const tick = Math.floor(t / 40);

      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const i = r * cols + c;
          const age = p - eatAt[i];
          if (age < -CRUMBS || age > GONE) continue;
          const x = c * BITE_W;
          const y = r * BITE_H;
          const seed = hash(i);

          if (age < -WARN) {
            // Crumbs: a few loose bits landing on the old view just ahead of the bites.
            if (seed % 5 !== 0) continue;
            const near = 1 - (-age - WARN) / (CRUMBS - WARN);
            const level = Math.floor(near * 2.99);
            const ch = hash(i * 7919 + tick) & 1 ? "1" : "0";
            bits[level].push({ x: x + BIT_W / 2 + (seed % 3) * BIT_W, y: y + BIT_H / 2 + ((seed >> 3) % 3) * BIT_H, ch });
            continue;
          }

          // Rising as the bite turns to bits over the old view, then fading off the new one.
          const strength = age < 0 ? 1 - -age / WARN : (1 - age / GONE) ** 1.4;
          const level = Math.min(LEVELS - 1, Math.floor(strength * LEVELS));
          tiles[level].push({ x, y });
          for (let k = 0; k < 9; k++) {
            // Some bits in a bite drop out first, so it breaks up as it fades.
            if (age > 0 && (hash(seed + k) % 7) / 7 > strength + 0.15) continue;
            const ch = hash(i * 31 + k * 7919 + tick) & 1 ? "1" : "0";
            bits[level].push({ x: x + BIT_W / 2 + (k % 3) * BIT_W, y: y + BIT_H / 2 + Math.floor(k / 3) * BIT_H, ch });
          }
        }
      }

      tiles.forEach((bucket, b) => {
        if (!bucket.length) return;
        ctx.fillStyle = tileStyles[b];
        for (const tile of bucket) ctx.fillRect(tile.x, tile.y, BITE_W, BITE_H);
      });
      ctx.font = FONT;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      bits.forEach((bucket, b) => {
        if (!bucket.length) return;
        ctx.fillStyle = bitStyles[b];
        // The freshest bites glow softly.
        const lit = b >= LEVELS - 2;
        ctx.shadowColor = lit ? bitStyles[LEVELS - 1] : "transparent";
        ctx.shadowBlur = lit ? 4 : 0;
        for (const g of bucket) ctx.fillText(g.ch, g.x, g.y);
      });
      ctx.shadowBlur = 0;

      if (p >= 1 + GONE) {
        morph = null;
        clip?.remove();
        clip = null;
      }
    };

    const loop = (t: number) => {
      draw(t);
      if (morph) frame = requestAnimationFrame(loop);
      else ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    };

    const onMorph = (event: Event) => {
      const bg = getComputedStyle(document.body).backgroundColor.match(/[\d.]+/g);
      if (bg && bg.length >= 3) paper = `${bg[0]} ${bg[1]} ${bg[2]}`;
      const glow = readRgb("--field-glow", "190 160 110");
      // A light veil, not a solid patch: over photos a solid tile reads as a white mosaic,
      // while over text it vanishes, so a veil keeps the morph the same on every tab.
      tileStyles = Array.from({ length: LEVELS }, (_, i) => `rgb(${paper} / ${(0.08 + (i / (LEVELS - 1)) * 0.37).toFixed(3)})`);
      bitStyles = Array.from({ length: LEVELS }, (_, i) => `rgb(${glow} / ${(0.12 + (i / (LEVELS - 1)) * 0.33).toFixed(3)})`);
      resize();
      const detail = (event as CustomEvent<LayoutMorph>).detail;
      plan(detail);
      morph = { ...detail, start: performance.now() };
      updateClip(0);
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(loop);
    };

    window.addEventListener("layout-morph", onMorph);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("layout-morph", onMorph);
      clip?.remove();
    };
  }, []);

  // Its own view-transition layer keeps it live and above both the old and new views.
  return <canvas ref={canvasRef} aria-hidden="true" className="layout-morph-overlay pointer-events-none fixed inset-0 z-40" />;
}
