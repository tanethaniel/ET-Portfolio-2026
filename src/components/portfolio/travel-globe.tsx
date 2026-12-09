"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { geoDistance, geoOrthographic, geoPath, type GeoProjection } from "d3-geo";
import type { MultiLineString } from "geojson";
import { ImageIcon, Minus, Plus, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { cities, routes, visitedCountries, type City } from "@/content/travel";
import { DOT_STEP, dotGrid, dotIndexer, type GlobeLand } from "./globe-dots";

const byId = new Map(cities.map((city) => [city.id, city]));
const routeLines: MultiLineString = {
  type: "MultiLineString",
  coordinates: routes.flatMap(([from, to]) => {
    const a = byId.get(from);
    const b = byId.get(to);
    return a && b ? [[[a.lon, a.lat], [b.lon, b.lat]]] : [];
  }),
};

const SPIN = 0.006; // degrees per millisecond: a turn a minute
/**
 * Milliseconds for the spin to ease toward its speed; it gets there in about
 * three times this. Stopping answers the user (a hover, a click), so it is
 * quick; starting again is the globe going back to idle, so it is gentler.
 */
const SPIN_START = 250;
const SPIN_STOP = 80;

/** Moves `from` toward `to` over `dt` ms with time constant `tau`, the same at any frame rate. */
const approach = (from: number, to: number, dt: number, tau: number) => from + (to - from) * (1 - Math.exp(-dt / tau));
const TILT = -18; // looks slightly down on the north, where most cities are
const OPEN_DELAY = 140; // hover intent before a card opens
const CLOSE_DELAY = 220; // grace to move from a pin onto its card
const MIN_ZOOM = 1;
const MAX_ZOOM = 8;
const CARD_HALF = 184; // half the card's width plus a margin, to keep it inside
/** Dots are drawn in this many groups by distance from the rim, so each group is one fill. */
const RIM_BANDS = 6;

/**
 * How each kind of dot is drawn: its colour, opacity, and size against a land
 * dot, at rest and when its country is selected. Border dots sit back at rest
 * so a selected country's outline can come forward.
 */
const DOT_STYLES = {
  ocean: { color: "hsl(36 20% 60%)", alpha: 0.24, size: 0.8, raised: { alpha: 0.24, size: 0.8 } },
  land: { color: "hsl(34 14% 62%)", alpha: 1, size: 1, raised: { alpha: 1, size: 1.2 } },
  visited: { color: "primary", alpha: 1, size: 1, raised: { alpha: 1, size: 1.2 } },
  border: { color: "primary", alpha: 0.6, size: 0.55, raised: { alpha: 1, size: 0.7 } },
};
type DotKind = keyof typeof DOT_STYLES;
/** How far a selected country's dots rise off the globe, as a share of its radius. */
const LIFT = 0.035;

type Placement = "above" | "below";

/**
 * A globe of dots that turns slowly on its own: visited countries in sage, a
 * row of small sage dots along each border, flown routes as faint arcs. Click a
 * country to raise it and bring its outline forward; click it again, the
 * ocean, or press Escape to set it down. Drag to spin it. Zoom in with
 * the buttons, a pinch, or ctrl/⌘ and scroll: the globe grows past its frame,
 * like flying closer, toward the point under the pointer, so close clusters
 * of pins spread apart. Hovering a pin opens a card with that city's photos.
 */
export function TravelGlobe({ land }: { land: GlobeLand }) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pinRefs = useRef(new Map<string, HTMLButtonElement>());
  const anchorRef = useRef<HTMLDivElement>(null);
  const shadowRef = useRef<HTMLDivElement>(null);

  const [openId, setOpenId] = useState<string | null>(null);
  const [shownId, setShownId] = useState<string | null>(null);
  const [placement, setPlacement] = useState<Placement>("below");
  const [zoomLevel, setZoomLevel] = useState(MIN_ZOOM);

  // Everything the frame loop reads lives in a ref, so turning never re-renders.
  const state = useRef({
    lambda: -125,
    phi: TILT,
    speed: 0,
    velocity: 0,
    hovering: false,
    focused: false,
    dragging: false,
    openId: null as string | null,
    tween: null as null | { from: [number, number]; to: [number, number]; start: number; duration: number; done: () => void },
    /** The frame's size; the globe's diameter fits the shorter side. */
    width: 0,
    height: 0,
    size: 0,
    positions: new Map<string, { x: number; y: number; visible: boolean }>(),
    reduced: false,
    zoom: MIN_ZOOM,
    zoomTarget: MIN_ZOOM,
    /** Set by the frame loop: zoom to z keeping the place under (x, y) in the same spot. */
    zoomAt: null as null | ((x: number, y: number, z: number) => void),
    /** Set by the frame loop: the country under (x, y), or -1 for ocean or space. */
    countryAt: null as null | ((x: number, y: number) => number),
    /** The clicked country, or -1. */
    selected: -1,
    /** The country drawn raised, and how far, from 0 to 1. It settles before another rises. */
    lifted: -1,
    lift: 0,
  });
  const timers = useRef<{ open?: number; close?: number }>({});

  useEffect(() => {
    state.current.openId = openId;
  }, [openId]);

  const open = useCallback((id: string, at?: Placement) => {
    window.clearTimeout(timers.current.open);
    window.clearTimeout(timers.current.close);
    const pos = state.current.positions.get(id);
    setPlacement(at ?? (pos && pos.y < state.current.height * 0.45 ? "below" : "above"));
    setShownId(id);
    setOpenId(id);
  }, []);

  const close = useCallback(() => {
    window.clearTimeout(timers.current.open);
    window.clearTimeout(timers.current.close);
    setOpenId(null);
  }, []);

  // Hover: a short pause before opening, unless a card is already open, then
  // moving to the next pin swaps straight away.
  const hoverOpen = (id: string) => {
    window.clearTimeout(timers.current.close);
    window.clearTimeout(timers.current.open);
    if (state.current.openId) open(id);
    else timers.current.open = window.setTimeout(() => open(id), OPEN_DELAY);
  };
  const hoverClose = () => {
    window.clearTimeout(timers.current.open);
    window.clearTimeout(timers.current.close);
    timers.current.close = window.setTimeout(close, CLOSE_DELAY);
  };

  /**
   * Zoom within MIN_ZOOM–MAX_ZOOM. With a point (a pinch or ctrl-scroll), the
   * place under it stays put, as in a map; without one (the buttons), it eases
   * in toward the middle.
   */
  const zoomTo = useCallback((value: number, at?: { x: number; y: number }) => {
    const s = state.current;
    const next = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, value));
    if (at && s.zoomAt) s.zoomAt(at.x, at.y, next);
    else {
      s.zoomTarget = next;
      if (s.reduced) s.zoom = next;
    }
    setZoomLevel(next);
  }, []);

  /**
   * Keyboard: + and − zoom toward the middle, 0 resets, left and right give the
   * globe a flick (it coasts to a stop), up and down tilt it.
   */
  const onKeyDown = useCallback(
    (event: React.KeyboardEvent) => {
      if (event.ctrlKey || event.metaKey || event.altKey) return;
      const s = state.current;
      const step = (s.size / 2 || 1) * s.zoom;
      const nudge = (24 / step) * (180 / Math.PI); // about 24px of turn on screen, whatever the zoom
      switch (event.key) {
        case "+":
        case "=":
          zoomTo(s.zoomTarget * 1.6);
          break;
        case "-":
        case "_":
          zoomTo(s.zoomTarget / 1.6);
          break;
        case "0":
          zoomTo(MIN_ZOOM);
          break;
        case "Escape":
          if (s.selected < 0) return;
          s.selected = -1;
          s.hovering = false;
          break;
        case "ArrowLeft":
        case "ArrowRight": {
          const dir = event.key === "ArrowRight" ? 1 : -1;
          s.tween = null;
          if (s.reduced) s.lambda += dir * nudge;
          else s.velocity = dir * (nudge / 270);
          break;
        }
        case "ArrowUp":
        case "ArrowDown": {
          const dir = event.key === "ArrowUp" ? 1 : -1;
          const phi = Math.max(-80, Math.min(80, s.phi + dir * nudge));
          if (s.reduced) s.phi = phi;
          else s.tween = { from: [s.lambda, s.phi], to: [s.lambda, phi], start: -1, duration: 220, done: () => {} };
          break;
        }
        default:
          return;
      }
      event.preventDefault();
    },
    [zoomTo],
  );

  // Escape or a press elsewhere closes the card.
  useEffect(() => {
    if (!openId) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
    };
    const onPointer = (event: PointerEvent) => {
      const root = wrapRef.current?.parentElement;
      if (!root?.contains(event.target as Node)) close();
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
    };
  }, [openId, close]);

  // The frame loop: turn, draw, and move the pins and the open card with the globe.
  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!wrap || !canvas || !ctx) return;
    const s = state.current;

    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onMotion = () => (s.reduced = motion.matches);
    onMotion();
    motion.addEventListener("change", onMotion);

    const css = getComputedStyle(wrap);
    const primary = css.getPropertyValue("--primary").trim() || "hsl(150 25% 40%)";

    const front = geoOrthographic().precision(0.6);
    // Each dot's position, country and unit vector, so the far side is skipped before projecting.
    const points = dotGrid();
    const country = new Int16Array(points.length);
    const neighbour = new Int16Array(points.length);
    for (let r = 0, at = 0; r < land.runs.length; r += 3) {
      country.fill(land.runs[r], at, at + land.runs[r + 2]);
      neighbour.fill(land.runs[r + 1], at, at + land.runs[r + 2]);
      at += land.runs[r + 2];
    }
    const visited = new Set(land.visited);
    const grid = points.map(([lon, lat], i) => {
      const [l, p] = [(lon * Math.PI) / 180, (lat * Math.PI) / 180];
      const kind: DotKind =
        country[i] < 0 ? "ocean" : neighbour[i] >= 0 ? "border" : visited.has(country[i]) ? "visited" : "land";
      return { lon, lat, kind, country: country[i], neighbour: neighbour[i], x: Math.cos(p) * Math.cos(l), y: Math.cos(p) * Math.sin(l), z: Math.sin(p) };
    });
    const dotAt = dotIndexer();

    let dpr = 1;
    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      s.width = wrap.clientWidth;
      s.height = wrap.clientHeight;
      s.size = Math.min(s.width, s.height);
      canvas.width = Math.round(s.width * dpr);
      canvas.height = Math.round(s.height * dpr);
      draw();
    };

    const place = (projection: GeoProjection) => {
      const r = s.size / 2 - 2;
      projection.scale(r * s.zoom).translate([s.width / 2, s.height / 2]);
    };

    s.zoomAt = (px, py, z) => {
      const deg = 180 / Math.PI;
      place(front);
      front.rotate([s.lambda, s.phi]);
      const spot = front.invert?.([px, py]);
      s.zoom = s.zoomTarget = z;
      // Only steer when the pointer is over the globe itself.
      if (!spot || !Number.isFinite(spot[0]) || geoDistance(spot, [-s.lambda, -s.phi]) > Math.PI / 2 - 0.05) return;
      for (let i = 0; i < 4; i++) {
        place(front);
        front.rotate([s.lambda, s.phi]);
        const at = front(spot);
        if (!at) break;
        const R = (s.size / 2 - 2) * s.zoom;
        s.lambda += ((px - at[0]) / R) * deg;
        s.phi = Math.max(-80, Math.min(80, s.phi - ((py - at[1]) / R) * deg));
      }
    };

    s.countryAt = (px, py) => {
      place(front);
      front.rotate([s.lambda, s.phi]);
      const spot = front.invert?.([px, py]);
      if (!spot || !Number.isFinite(spot[0]) || geoDistance(spot, [-s.lambda, -s.phi]) > Math.PI / 2) return -1;
      return country[dotAt(spot[0], spot[1])];
    };

    function draw() {
      const size = s.size;
      if (!size || !ctx) return;
      const { width, height } = s;
      place(front);
      front.rotate([s.lambda, s.phi]);
      const frontPath = geoPath(front, ctx);

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);
      // Zoomed in, the globe grows past the frame, as if flying closer.
      const R = (size / 2 - 2) * s.zoom;
      const dotRadius = ((DOT_STEP * Math.PI) / 180) * R * 0.3;

      // Dots facing us, grouped by kind, by whether they're raised, and by
      // distance from the rim. Toward the rim they shrink and fade, which is
      // what makes the globe read as round.
      const [cl, cp] = [(-s.lambda * Math.PI) / 180, (-s.phi * Math.PI) / 180];
      const [ux, uy, uz] = [Math.cos(cp) * Math.cos(cl), Math.cos(cp) * Math.sin(cl), Math.sin(cp)];
      const [cx, cy] = [width / 2, height / 2];
      const { lifted, lift } = s;
      const groups = new Map<string, { kind: DotKind; raised: boolean; paths: Path2D[] }>();
      for (const dot of grid) {
        const facing = dot.x * ux + dot.y * uy + dot.z * uz;
        if (facing <= 0) continue;
        let [x, y] = front([dot.lon, dot.lat]) ?? [-1, -1];
        if (x < -dotRadius || y < -dotRadius || x > width + dotRadius || y > height + dotRadius) continue;
        // A raised country lifts straight off the surface, which on screen is
        // straight out from the globe's centre.
        const raised = lift > 0 && (dot.country === lifted || (dot.kind === "border" && dot.neighbour === lifted));
        if (raised && dot.country === lifted) [x, y] = [cx + (x - cx) * (1 + LIFT * lift), cy + (y - cy) * (1 + LIFT * lift)];
        const band = Math.min(RIM_BANDS - 1, Math.floor(facing * RIM_BANDS));
        const near = (band + 0.5) / RIM_BANDS;
        const style = DOT_STYLES[dot.kind];
        const size = raised ? style.size + (style.raised.size - style.size) * lift : style.size;
        const radius = dotRadius * size * (0.55 + 0.45 * near);
        const key = `${dot.kind}${raised ? "+" : ""}`;
        let group = groups.get(key);
        if (!group) groups.set(key, (group = { kind: dot.kind, raised, paths: Array.from({ length: RIM_BANDS }, () => new Path2D()) }));
        group.paths[band].moveTo(x + radius, y);
        group.paths[band].arc(x, y, radius, 0, Math.PI * 2);
      }
      // Raised dots draw last, over the dots they rise above.
      for (const { kind, raised, paths } of [...groups.values()].sort((a, b) => Number(a.raised) - Number(b.raised))) {
        const style = DOT_STYLES[kind];
        const alpha = raised ? style.alpha + (style.raised.alpha - style.alpha) * lift : style.alpha;
        ctx.fillStyle = style.color === "primary" ? primary : style.color;
        paths.forEach((path, band) => {
          const near = (band + 0.5) / RIM_BANDS;
          ctx.globalAlpha = alpha * (kind === "ocean" ? near : 0.35 + 0.65 * near);
          ctx.fill(path);
        });
      }
      ctx.globalAlpha = 1;

      ctx.beginPath();
      frontPath(routeLines);
      ctx.globalAlpha = 0.45;
      ctx.strokeStyle = primary;
      ctx.lineWidth = 1;
      ctx.lineCap = "round";
      ctx.stroke();
      ctx.globalAlpha = 1;


      // The shadow under the globe fades as it fills the frame.
      if (shadowRef.current) shadowRef.current.style.opacity = String(Math.max(0, 1 - (s.zoom - 1) * 2.5));

      // Pins: placed on the globe, fading out as they turn past the edge.
      const center: [number, number] = [-s.lambda, -s.phi];
      for (const city of cities) {
        const el = pinRefs.current.get(city.id);
        const [x, y] = front([city.lon, city.lat]) ?? [0, 0];
        const angle = geoDistance([city.lon, city.lat], center);
        // Fade out past the globe's edge, and near the frame's edge when zoomed in.
        const edge = Math.min(x, y, width - x, height - y) / 14;
        const fade = Math.max(0, Math.min(1, (Math.PI / 2 - angle) / 0.22, edge));
        const visible = fade > 0.05;
        s.positions.set(city.id, { x, y, visible });
        if (!el) continue;
        el.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%) scale(${0.6 + fade * 0.4})`;
        el.style.opacity = String(fade);
        if (el.dataset.visible !== String(visible)) {
          el.dataset.visible = String(visible);
          el.tabIndex = visible ? 0 : -1;
          el.style.pointerEvents = visible ? "auto" : "none";
        }
      }

      const anchor = anchorRef.current;
      const pos = s.openId ? s.positions.get(s.openId) : null;
      if (anchor && pos) {
        const x = Math.max(CARD_HALF, Math.min(width - CARD_HALF, pos.x));
        anchor.style.transform = `translate(${x}px, ${pos.y}px)`;
      }
    }

    let frame = 0;
    let last = performance.now();
    let running = false;
    let drawn = { lambda: NaN, phi: NaN, zoom: NaN, width: NaN, height: NaN, lifted: NaN, lift: NaN };
    const tick = (now: number) => {
      const dt = Math.min(now - last, 64);
      last = now;
      if (s.tween) {
        if (s.tween.start < 0) s.tween.start = now;
        const t = Math.min(1, (now - s.tween.start) / s.tween.duration);
        const e = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
        s.lambda = s.tween.from[0] + (s.tween.to[0] - s.tween.from[0]) * e;
        s.phi = s.tween.from[1] + (s.tween.to[1] - s.tween.from[1]) * e;
        if (t === 1) {
          const done = s.tween.done;
          s.tween = null;
          done();
        }
        s.speed = 0;
      } else if (!s.dragging) {
        // Ease the spin back in after a pause; stop while someone is looking,
        // and while zoomed in, where it reads as a map rather than a globe.
        const still = s.reduced || s.hovering || s.focused || s.openId || s.selected >= 0 || s.zoomTarget > MIN_ZOOM;
        const target = still ? 0 : SPIN / s.zoom;
        s.speed = approach(s.speed, target, dt, Math.abs(target) < Math.abs(s.speed) ? SPIN_STOP : SPIN_START);
        if (Math.abs(target - s.speed) < 0.00005) s.speed = target;
        s.lambda += (s.speed + s.velocity) * dt;
        s.velocity *= Math.pow(0.94, dt / 16);
        if (Math.abs(s.velocity) < 0.0005) s.velocity = 0;
      }
      s.zoom = approach(s.zoom, s.zoomTarget, dt, 110);
      if (Math.abs(s.zoomTarget - s.zoom) < 0.001) s.zoom = s.zoomTarget;
      // The raised country settles down before the next one rises.
      const liftTarget = s.selected >= 0 && s.lifted === s.selected ? 1 : 0;
      s.lift = s.reduced ? liftTarget : approach(s.lift, liftTarget, dt, 90);
      if (Math.abs(liftTarget - s.lift) < 0.01) s.lift = liftTarget;
      if (s.lift === 0) s.lifted = s.selected;
      // A still globe (paused for a card, hover or reduced motion) needs no redraw.
      if (
        s.lambda !== drawn.lambda ||
        s.phi !== drawn.phi ||
        s.zoom !== drawn.zoom ||
        s.width !== drawn.width ||
        s.height !== drawn.height ||
        s.lifted !== drawn.lifted ||
        s.lift !== drawn.lift
      ) {
        draw();
        drawn = { lambda: s.lambda, phi: s.phi, zoom: s.zoom, width: s.width, height: s.height, lifted: s.lifted, lift: s.lift };
      }
      frame = requestAnimationFrame(tick);
    };
    const start = () => {
      if (running) return;
      running = true;
      last = performance.now();
      frame = requestAnimationFrame(tick);
    };
    const stop = () => {
      running = false;
      cancelAnimationFrame(frame);
    };

    // Only turn while the globe is on screen.
    const seen = new IntersectionObserver(([entry]) => (entry.isIntersecting ? start() : stop()));
    seen.observe(wrap);
    const sized = new ResizeObserver(resize);
    sized.observe(wrap);
    resize();

    return () => {
      stop();
      seen.disconnect();
      sized.disconnect();
      motion.removeEventListener("change", onMotion);
    };
  }, [land]);

  // Drag to spin, with a little momentum on release; pinch with two fingers to zoom.
  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;
    const s = state.current;
    let lastX = 0;
    let lastY = 0;
    let lastT = 0;
    // Where a press began, so a press that barely moves counts as a click.
    let pressX = 0;
    let pressY = 0;
    const pointers = new Map<number, { x: number; y: number }>();
    let pinch: { distance: number; zoom: number } | null = null;
    const spread = () => {
      const [a, b] = [...pointers.values()];
      return Math.hypot(a.x - b.x, a.y - b.y) || 1;
    };

    const down = (event: PointerEvent) => {
      if ((event.target as Element).closest("button, [role=dialog]")) return;
      wrap.setPointerCapture(event.pointerId);
      pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
      s.tween = null;
      s.velocity = 0;
      if (pointers.size === 2) {
        s.dragging = false;
        pinch = { distance: spread(), zoom: s.zoomTarget };
        return;
      }
      s.dragging = true;
      lastX = pressX = event.clientX;
      lastY = pressY = event.clientY;
      lastT = event.timeStamp;
      wrap.dataset.dragging = "true";
    };
    const move = (event: PointerEvent) => {
      if (!pointers.has(event.pointerId)) return;
      pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
      if (pinch && pointers.size >= 2) {
        const [a, b] = [...pointers.values()];
        const box = wrap.getBoundingClientRect();
        zoomTo((pinch.zoom * spread()) / pinch.distance, { x: (a.x + b.x) / 2 - box.left, y: (a.y + b.y) / 2 - box.top });
        return;
      }
      if (!s.dragging) return;
      // Slower when zoomed in, so the map stays under the pointer.
      const r = (s.size / 2 || 1) * s.zoom;
      const dx = ((event.clientX - lastX) / r) * (180 / Math.PI) * 0.9;
      const dy = ((event.clientY - lastY) / r) * (180 / Math.PI) * 0.9;
      const dt = Math.max(1, event.timeStamp - lastT);
      s.lambda += dx;
      s.phi = Math.max(-80, Math.min(80, s.phi - dy));
      s.velocity = dx / dt;
      lastX = event.clientX;
      lastY = event.clientY;
      lastT = event.timeStamp;
    };
    const up = (event: PointerEvent) => {
      if (!pointers.delete(event.pointerId)) return;
      if (pinch) {
        if (pointers.size < 2) pinch = null;
        s.velocity = 0;
        return;
      }
      s.dragging = false;
      delete wrap.dataset.dragging;
      if (event.timeStamp - lastT > 80) s.velocity = 0;
      if (event.type === "pointerup" && Math.hypot(event.clientX - pressX, event.clientY - pressY) < 4) {
        const box = wrap.getBoundingClientRect();
        const hit = s.countryAt?.(event.clientX - box.left, event.clientY - box.top) ?? -1;
        s.selected = hit === s.selected ? -1 : hit;
        // A raised country stays under the finger: the spin stops at once.
        if (s.selected >= 0) s.speed = 0;
        s.velocity = 0;
        // Setting a country down hands the globe back to its spin, even under the pointer.
        if (s.selected < 0) s.hovering = false;
      }
    };
    // A trackpad pinch arrives as a wheel event with ctrlKey; so does ctrl/⌘ + scroll.
    // A plain scroll is left alone, so the page still scrolls past the globe.
    const wheel = (event: WheelEvent) => {
      if (!event.ctrlKey && !event.metaKey) return;
      event.preventDefault();
      const box = wrap.getBoundingClientRect();
      zoomTo(s.zoomTarget * Math.exp(-event.deltaY * 0.004), { x: event.clientX - box.left, y: event.clientY - box.top });
    };
    const enter = (event: PointerEvent) => {
      if (event.pointerType === "mouse") s.hovering = true;
    };
    const leave = (event: PointerEvent) => {
      if (event.pointerType === "mouse") s.hovering = false;
    };
    // A press anywhere outside the globe and its cards sets a raised country down.
    const outside = (event: PointerEvent) => {
      if (!wrap.parentElement?.contains(event.target as Node)) s.selected = -1;
    };

    wrap.addEventListener("pointerdown", down);
    wrap.addEventListener("pointermove", move);
    wrap.addEventListener("pointerup", up);
    wrap.addEventListener("pointercancel", up);
    wrap.addEventListener("pointerenter", enter);
    wrap.addEventListener("pointerleave", leave);
    wrap.addEventListener("wheel", wheel, { passive: false });
    document.addEventListener("pointerdown", outside);
    return () => {
      document.removeEventListener("pointerdown", outside);
      wrap.removeEventListener("wheel", wheel);
      wrap.removeEventListener("pointerdown", down);
      wrap.removeEventListener("pointermove", move);
      wrap.removeEventListener("pointerup", up);
      wrap.removeEventListener("pointercancel", up);
      wrap.removeEventListener("pointerenter", enter);
      wrap.removeEventListener("pointerleave", leave);
    };
  }, [zoomTo]);

  const shown = shownId ? byId.get(shownId) : null;
  const countryCount = new Set(cities.map((city) => city.country)).size;

  return (
    <figure>
      <div className="@container">
        <div
          ref={wrapRef}
          data-expanded={zoomLevel > MIN_ZOOM ? "" : undefined}
          // Only keyboard focus (on the globe or a pin) holds the spin; a click also focuses the globe.
          onFocus={(event) => (state.current.focused = event.target.matches(":focus-visible"))}
          onBlur={() => (state.current.focused = false)}
          onKeyDown={onKeyDown}
          tabIndex={0}
          role="group"
          aria-label="Travel globe. Plus and minus zoom, 0 resets, arrow keys turn it, Escape sets a raised country down."
          aria-keyshortcuts="+ - 0 ArrowLeft ArrowRight ArrowUp ArrowDown Escape"
          className="travel-globe relative mx-auto h-[min(30rem,100cqw)] w-[min(30rem,100cqw)] touch-pan-y transition-[width] duration-500 ease-[var(--ease-out-soft)] data-[expanded]:w-full motion-reduce:transition-none select-none rounded-[1.75rem] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
        >
          <div ref={shadowRef} aria-hidden="true" className="absolute inset-x-[14%] -bottom-3 h-8 rounded-[50%] bg-[rgb(70_52_25/0.16)] blur-xl" />
          <canvas
            ref={canvasRef}
            role="img"
            aria-label={`A turning globe of dots with ${visitedCountries.length} countries in sage and pins on ${cities.length} cities I've been to`}
            className="relative block size-full rounded-[1.75rem]"
          />

          {cities.map((city) => {
            const active = city.id === openId;
            return (
              <button
                key={city.id}
                ref={(el) => {
                  if (el) pinRefs.current.set(city.id, el);
                  else pinRefs.current.delete(city.id);
                }}
                type="button"
                aria-label={`${city.name}, ${city.country}`}
                aria-expanded={active}
                aria-controls={active ? "travel-card" : undefined}
                onPointerEnter={(event) => event.pointerType === "mouse" && hoverOpen(city.id)}
                onPointerLeave={(event) => event.pointerType === "mouse" && hoverClose()}
                onClick={() => open(city.id)}
                style={{ opacity: 0 }}
                className={cn(
                  "travel-pin group absolute top-0 left-0 grid size-5 place-items-center rounded-full will-change-transform focus-visible:outline-2 focus-visible:outline-ring",
                  // Cities with photos sit above close neighbours, so their pins stay reachable.
                  city.photos.length > 0 && "z-[5]",
                  active && "z-10",
                )}
              >
                <span
                  className={cn(
                    "block size-[7px] rounded-full bg-primary ring-[1.5px] ring-background transition-[scale,background-color] duration-200 ease-[var(--ease-out-soft)] group-hover:scale-150",
                    active && "scale-150 bg-foreground",
                  )}
                />
                {active ? <span aria-hidden="true" className="travel-pin-ring absolute size-5 rounded-full border border-primary" /> : null}
              </button>
            );
          })}

          <div className="absolute right-1 bottom-1 z-10 flex flex-col gap-1">
            <ZoomButton label="Zoom in" disabled={zoomLevel >= MAX_ZOOM} onClick={() => zoomTo(zoomLevel * 1.6)}>
              <Plus className="size-4" aria-hidden="true" />
            </ZoomButton>
            <ZoomButton label="Zoom out" disabled={zoomLevel <= MIN_ZOOM} onClick={() => zoomTo(zoomLevel / 1.6)}>
              <Minus className="size-4" aria-hidden="true" />
            </ZoomButton>
          </div>

          <div ref={anchorRef} className="pointer-events-none absolute top-0 left-0 z-20">
            {shown ? (
              <div
                className="absolute left-0 top-0"
                style={{ transform: placement === "below" ? "translate(-50%, 16px)" : "translate(-50%, calc(-100% - 16px))" }}
              >
                <CityCard
                  key={shown.id}
                  city={shown}
                  open={openId === shown.id}
                  placement={placement}
                  onClose={close}
                  onPointerEnter={() => window.clearTimeout(timers.current.close)}
                  onPointerLeave={hoverClose}
                />
              </div>
            ) : null}
          </div>
        </div>
      </div>

      <figcaption className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-xs text-faint">
        <span>
          <span className="tabular-nums text-foreground">{countryCount}</span> countries
        </span>
        <span>
          <span className="tabular-nums text-foreground">{cities.length}</span> cities
        </span>
      </figcaption>
    </figure>
  );
}

const POLAROID_TILTS = ["-rotate-3", "rotate-2", "-rotate-1", "rotate-3"];

/** Placeholder tiles, shaded unevenly like a contribution grid, until photos are added. */
const TILE_SHADES = [0.1, 0.22, 0.06, 0.32, 0.14, 0.05, 0.26, 0.12, 0.38, 0.08, 0.18, 0.04, 0.16, 0.3, 0.1, 0.22, 0.06, 0.12];

function CityCard({
  city,
  open,
  placement,
  onClose,
  onPointerEnter,
  onPointerLeave,
}: {
  city: City;
  open: boolean;
  placement: Placement;
  onClose: () => void;
  onPointerEnter: () => void;
  onPointerLeave: () => void;
}) {
  const COLS = 6;
  return (
    <div
      id="travel-card"
      role="dialog"
      aria-label={`Photos of ${city.name}`}
      aria-hidden={!open}
      data-open={open}
      onPointerEnter={(event) => event.pointerType === "mouse" && onPointerEnter()}
      onPointerLeave={(event) => event.pointerType === "mouse" && onPointerLeave()}
      style={{ transformOrigin: placement === "below" ? "top center" : "bottom center" }}
      className={cn(
        "travel-card rounded-2xl bg-card/95 p-3 shadow-[0_18px_40px_-18px_rgb(20_24_31/0.45)] ring-1 ring-border backdrop-blur-md",
        city.photos.length >= 4 ? "w-[min(22rem,calc(100vw-2rem))]" : city.photos.length > 0 ? "w-72" : "w-60",
        open ? "pointer-events-auto" : "pointer-events-none",
      )}
    >
      <div className="travel-card-item flex items-start justify-between gap-2" style={{ "--i": 0 } as React.CSSProperties}>
        <div>
          <p className="text-[0.9rem] font-semibold text-foreground">{city.name}</p>
          <p className="text-xs text-faint">{city.country}</p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          tabIndex={open ? 0 : -1}
          className="-mt-1 -mr-1 grid size-7 place-items-center rounded-full text-faint transition-colors hover:bg-secondary hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
        >
          <X className="size-3.5" aria-hidden="true" />
        </button>
      </div>

      {city.photos.length > 0 ? (
        <ul className={cn("mt-3 grid gap-2 px-0.5 pb-1", city.photos.length >= 4 ? "grid-cols-4" : city.photos.length === 2 ? "grid-cols-2" : "grid-cols-3")}>
          {city.photos.map((photo, i) => (
            <li key={photo.src} className="travel-card-item" style={{ "--i": 1 + i } as React.CSSProperties}>
              {/* A small polaroid, tilted a little, that straightens up on hover. */}
              <figure
                className={cn(
                  "rounded-[3px] bg-white p-1 pb-0 shadow-[0_1px_2px_rgb(0_0_0/0.08),0_6px_14px_-8px_rgb(0_0_0/0.3)] ring-1 ring-border/60 transition-[rotate,scale] duration-300 ease-[var(--ease-out-soft)] hover:rotate-0 hover:scale-[1.06]",
                  POLAROID_TILTS[i % POLAROID_TILTS.length],
                )}
              >
                <div className="relative aspect-square overflow-hidden rounded-[1px] bg-secondary">
                  <Image src={photo.src} alt={photo.alt} fill sizes="96px" className="object-cover" />
                </div>
                <figcaption className="truncate py-1 text-center text-[0.6rem] leading-tight text-muted-foreground">
                  {photo.caption}
                </figcaption>
              </figure>
            </li>
          ))}
        </ul>
      ) : (
        <div className="mt-2.5">
          <div aria-hidden="true" className="grid grid-cols-6 gap-1">
            {TILE_SHADES.map((shade, i) => (
              <span
                key={i}
                className="travel-card-item aspect-square"
                // Fill in on a diagonal, top left first.
                style={{ "--i": 1 + (i % COLS) + Math.floor(i / COLS) } as React.CSSProperties}
              >
                <span className="block size-full rounded-[4px] bg-primary" style={{ opacity: shade }} />
              </span>
            ))}
          </div>
          <p
            className="travel-card-item mt-2 flex items-center gap-1.5 text-xs text-faint"
            style={{ "--i": 9 } as React.CSSProperties}
          >
            <ImageIcon className="size-3.5" aria-hidden="true" />
            Photos coming soon
          </p>
        </div>
      )}
    </div>
  );
}

function ZoomButton({
  label,
  disabled,
  onClick,
  children,
}: {
  label: string;
  disabled: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      disabled={disabled}
      onClick={onClick}
      className="grid size-8 place-items-center rounded-full bg-background/85 text-muted-foreground ring-1 ring-border/80 backdrop-blur-sm transition-[color,opacity,scale] duration-200 ease-[var(--ease-out-soft)] hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring active:scale-[0.96] disabled:pointer-events-none disabled:opacity-40"
    >
      {children}
    </button>
  );
}
