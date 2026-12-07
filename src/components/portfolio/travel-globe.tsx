"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { geoDistance, geoGraticule10, geoOrthographic, geoPath, type GeoProjection } from "d3-geo";
import { merge, mesh } from "topojson-client";
import type { MultiLineString } from "geojson";
import type { GeometryCollection, Topology } from "topojson-specification";
import world from "world-atlas/countries-110m.json";
import { ImageIcon, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { cities, routes, visitedCountries, type City } from "@/content/travel";

// Shapes, built once: visited land, the rest of the land, country borders, flown routes.
const topology = world as unknown as Topology<{ countries: GeometryCollection }>;
const visitedIds = new Set(visitedCountries);
const allCountries = topology.objects.countries.geometries;
const visitedLand = merge(topology, allCountries.filter((c) => visitedIds.has(String(c.id))) as never);
const otherLand = merge(topology, allCountries.filter((c) => !visitedIds.has(String(c.id))) as never);
const borders = mesh(topology, topology.objects.countries, (a, b) => a !== b);
const graticule = geoGraticule10();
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
const TILT = -18; // looks slightly down on the north, where most cities are
const OPEN_DELAY = 140; // hover intent before a card opens
const CLOSE_DELAY = 220; // grace to move from a pin onto its card
const CARD_HALF = 128; // half the card's width plus a margin, to keep it inside

type Placement = "above" | "below";

/**
 * A globe that turns slowly on its own: visited countries shaded, flown routes
 * as faint arcs, the far side showing through. Drag to spin it. Hovering a pin
 * opens a card with that city's photos; a city in the list below turns the
 * globe to it and opens the same card.
 */
export function TravelGlobe() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pinRefs = useRef(new Map<string, HTMLButtonElement>());
  const anchorRef = useRef<HTMLDivElement>(null);

  const [openId, setOpenId] = useState<string | null>(null);
  const [shownId, setShownId] = useState<string | null>(null);
  const [placement, setPlacement] = useState<Placement>("below");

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
    size: 0,
    positions: new Map<string, { x: number; y: number; visible: boolean }>(),
    reduced: false,
  });
  const timers = useRef<{ open?: number; close?: number }>({});

  useEffect(() => {
    state.current.openId = openId;
  }, [openId]);

  const open = useCallback((id: string, at?: Placement) => {
    window.clearTimeout(timers.current.open);
    window.clearTimeout(timers.current.close);
    const pos = state.current.positions.get(id);
    setPlacement(at ?? (pos && pos.y < state.current.size * 0.45 ? "below" : "above"));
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

  /** Turn the globe until the city faces us, then open its card. */
  const goTo = (city: City) => {
    const s = state.current;
    const targetLambda = -city.lon;
    const targetPhi = Math.max(-50, Math.min(50, -city.lat * 0.8));
    const delta = ((targetLambda - s.lambda + 540) % 360) - 180;
    setOpenId(null);
    const finish = () => open(city.id, "below");
    if (s.reduced) {
      s.lambda += delta;
      s.phi = targetPhi;
      finish();
      return;
    }
    s.tween = {
      from: [s.lambda, s.phi],
      to: [s.lambda + delta, targetPhi],
      start: -1, // set by the first frame
      duration: 500 + Math.min(Math.abs(delta), 180) * 4,
      done: finish,
    };
  };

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
    const paper = css.getPropertyValue("--background").trim() || "hsl(45 20% 97%)";

    const front = geoOrthographic().precision(0.6);
    // The far side, seen through the globe: the antipode faces us, mirrored.
    const back = geoOrthographic().precision(0.6).reflectX(true);

    let dpr = 1;
    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      s.size = wrap.clientWidth;
      canvas.width = Math.round(s.size * dpr);
      canvas.height = Math.round(s.size * dpr);
      draw();
    };

    const place = (projection: GeoProjection) => {
      const r = s.size / 2 - 2;
      projection.scale(r).translate([s.size / 2, s.size / 2]);
    };

    function draw() {
      const size = s.size;
      if (!size || !ctx) return;
      const r = size / 2 - 2;
      const c = size / 2;
      place(front);
      place(back);
      front.rotate([s.lambda, s.phi]);
      back.rotate([s.lambda + 180, -s.phi]);
      const frontPath = geoPath(front, ctx);
      const backPath = geoPath(back, ctx);

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, size, size);

      // Ocean: lit from the upper left.
      const ocean = ctx.createRadialGradient(c - r * 0.4, c - r * 0.45, r * 0.1, c, c, r);
      ocean.addColorStop(0, "hsl(42 30% 98%)");
      ocean.addColorStop(1, "hsl(38 20% 90%)");
      ctx.beginPath();
      frontPath({ type: "Sphere" });
      ctx.fillStyle = ocean;
      ctx.fill();

      // Far side, faint.
      ctx.globalAlpha = 0.06;
      ctx.fillStyle = "hsl(30 20% 35%)";
      ctx.beginPath();
      backPath(otherLand);
      backPath(visitedLand);
      ctx.fill();
      ctx.globalAlpha = 1;

      ctx.beginPath();
      frontPath(graticule);
      ctx.strokeStyle = "hsl(36 20% 60% / 0.14)";
      ctx.lineWidth = 0.6;
      ctx.stroke();

      ctx.beginPath();
      frontPath(otherLand);
      ctx.fillStyle = "hsl(36 16% 79%)";
      ctx.fill();
      ctx.strokeStyle = "hsl(34 14% 62%)";
      ctx.lineWidth = 0.7;
      ctx.stroke();

      ctx.beginPath();
      frontPath(visitedLand);
      ctx.globalAlpha = 0.62;
      ctx.fillStyle = primary;
      ctx.fill();
      ctx.globalAlpha = 0.9;
      ctx.strokeStyle = primary;
      ctx.lineWidth = 0.8;
      ctx.stroke();
      ctx.globalAlpha = 1;

      // Borders between countries, crisp but quieter than the coasts.
      ctx.beginPath();
      frontPath(borders);
      ctx.strokeStyle = paper;
      ctx.globalAlpha = 0.85;
      ctx.lineWidth = 0.8;
      ctx.stroke();
      ctx.globalAlpha = 1;

      ctx.beginPath();
      frontPath(routeLines);
      ctx.globalAlpha = 0.45;
      ctx.strokeStyle = primary;
      ctx.lineWidth = 1;
      ctx.lineCap = "round";
      ctx.stroke();
      ctx.globalAlpha = 1;

      // Shade toward the rim so it reads as round.
      const shade = ctx.createRadialGradient(c - r * 0.35, c - r * 0.4, r * 0.2, c, c, r * 1.02);
      shade.addColorStop(0, "rgb(255 255 255 / 0.18)");
      shade.addColorStop(0.55, "rgb(255 255 255 / 0)");
      shade.addColorStop(1, "rgb(70 52 25 / 0.2)");
      ctx.beginPath();
      frontPath({ type: "Sphere" });
      ctx.fillStyle = shade;
      ctx.fill();
      ctx.strokeStyle = "hsl(36 18% 78%)";
      ctx.lineWidth = 0.8;
      ctx.stroke();

      // Pins: placed on the globe, fading out as they turn past the edge.
      const center: [number, number] = [-s.lambda, -s.phi];
      for (const city of cities) {
        const el = pinRefs.current.get(city.id);
        const [x, y] = front([city.lon, city.lat]) ?? [0, 0];
        const angle = geoDistance([city.lon, city.lat], center);
        const fade = Math.max(0, Math.min(1, (Math.PI / 2 - angle) / 0.22));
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
        const x = Math.max(CARD_HALF, Math.min(size - CARD_HALF, pos.x));
        anchor.style.transform = `translate(${x}px, ${pos.y}px)`;
      }
    }

    let frame = 0;
    let last = performance.now();
    let running = false;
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
        // Ease the spin back in after a pause; stop while someone is looking.
        const still = s.reduced || s.hovering || s.focused || s.openId;
        const target = still ? 0 : SPIN;
        s.speed += (target - s.speed) * Math.min(1, dt / 600);
        s.lambda += (s.speed + s.velocity) * dt;
        s.velocity *= Math.pow(0.94, dt / 16);
        if (Math.abs(s.velocity) < 0.0005) s.velocity = 0;
      }
      draw();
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
  }, []);

  // Drag to spin, with a little momentum on release.
  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;
    const s = state.current;
    let lastX = 0;
    let lastY = 0;
    let lastT = 0;
    let pointer = -1;

    const down = (event: PointerEvent) => {
      if ((event.target as Element).closest("button, [role=dialog]")) return;
      pointer = event.pointerId;
      wrap.setPointerCapture(pointer);
      s.dragging = true;
      s.tween = null;
      s.velocity = 0;
      lastX = event.clientX;
      lastY = event.clientY;
      lastT = event.timeStamp;
      wrap.dataset.dragging = "true";
    };
    const move = (event: PointerEvent) => {
      if (!s.dragging || event.pointerId !== pointer) return;
      const r = s.size / 2 || 1;
      const dx = ((event.clientX - lastX) / r) * (180 / Math.PI) * 0.9;
      const dy = ((event.clientY - lastY) / r) * (180 / Math.PI) * 0.9;
      const dt = Math.max(1, event.timeStamp - lastT);
      s.lambda += dx;
      s.phi = Math.max(-60, Math.min(60, s.phi - dy));
      s.velocity = dx / dt;
      lastX = event.clientX;
      lastY = event.clientY;
      lastT = event.timeStamp;
    };
    const up = (event: PointerEvent) => {
      if (event.pointerId !== pointer) return;
      s.dragging = false;
      pointer = -1;
      delete wrap.dataset.dragging;
      if (event.timeStamp - lastT > 80) s.velocity = 0;
    };
    const enter = (event: PointerEvent) => {
      if (event.pointerType === "mouse") s.hovering = true;
    };
    const leave = (event: PointerEvent) => {
      if (event.pointerType === "mouse") s.hovering = false;
    };

    wrap.addEventListener("pointerdown", down);
    wrap.addEventListener("pointermove", move);
    wrap.addEventListener("pointerup", up);
    wrap.addEventListener("pointercancel", up);
    wrap.addEventListener("pointerenter", enter);
    wrap.addEventListener("pointerleave", leave);
    return () => {
      wrap.removeEventListener("pointerdown", down);
      wrap.removeEventListener("pointermove", move);
      wrap.removeEventListener("pointerup", up);
      wrap.removeEventListener("pointercancel", up);
      wrap.removeEventListener("pointerenter", enter);
      wrap.removeEventListener("pointerleave", leave);
    };
  }, []);

  const shown = shownId ? byId.get(shownId) : null;
  const countryCount = new Set(cities.map((city) => city.country)).size;

  return (
    <figure>
      <div>
        <div
          ref={wrapRef}
          onFocus={() => (state.current.focused = true)}
          onBlur={() => (state.current.focused = false)}
          className="travel-globe relative mx-auto aspect-square w-full max-w-[30rem] touch-pan-y select-none"
        >
          <div aria-hidden="true" className="absolute inset-x-[14%] -bottom-3 h-8 rounded-[50%] bg-[rgb(70_52_25/0.16)] blur-xl" />
          <canvas
            ref={canvasRef}
            role="img"
            aria-label={`A turning globe with ${visitedIds.size} countries shaded and pins on ${cities.length} cities I've been to`}
            className="relative block size-full"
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

      <ul aria-label="Cities" className="mt-6 flex flex-wrap gap-x-1 gap-y-0.5 text-xs leading-relaxed text-faint">
        {cities.map((city, i) => (
          <li key={city.id} className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => goTo(city)}
              aria-pressed={city.id === openId}
              className={cn(
                "rounded-sm transition-colors duration-200 hover:text-primary focus-visible:outline-2 focus-visible:outline-ring",
                city.id === openId && "text-foreground",
              )}
            >
              {city.name}
            </button>
            {i < cities.length - 1 ? <span aria-hidden="true">·</span> : null}
          </li>
        ))}
      </ul>
      <figcaption className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-xs text-faint">
        <span>
          <span className="tabular-nums text-foreground">{countryCount}</span> countries
        </span>
        <span>
          <span className="tabular-nums text-foreground">{cities.length}</span> cities
        </span>
        <span>Drag to spin · hover a pin or pick a city to see photos</span>
      </figcaption>
    </figure>
  );
}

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
        "travel-card w-60 rounded-2xl bg-card/95 p-3 shadow-[0_18px_40px_-18px_rgb(20_24_31/0.45)] ring-1 ring-border backdrop-blur-md",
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
        <ul className="mt-2.5 grid grid-cols-2 gap-1.5">
          {city.photos.map((photo, i) => (
            <li
              key={photo.src}
              className={cn("travel-card-item", city.photos.length % 2 === 1 && i === 0 && "col-span-2")}
              style={{ "--i": 1 + i } as React.CSSProperties}
            >
              <div className="relative aspect-[4/3] overflow-hidden rounded-lg bg-secondary">
                <Image src={photo.src} alt={photo.alt} fill sizes="240px" className="object-cover" />
              </div>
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
