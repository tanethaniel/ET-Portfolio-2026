"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { ImageIcon, X } from "lucide-react";
import { cn } from "@/lib/utils";
import type { City } from "@/content/travel";

export interface Pin extends City {
  /** Position on the map, in percent of its width and height. */
  x: number;
  y: number;
}

/**
 * A pin per city over the map (passed in as children), and the same cities as
 * a line of names below it, for pins too close together to tap. Either opens
 * a small card with that city's photos; Escape or a click elsewhere closes it.
 */
export function TravelPins({ pins, children }: { pins: Pin[]; children: React.ReactNode }) {
  const [openId, setOpenId] = useState<string | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const open = pins.find((pin) => pin.id === openId) ?? null;

  useEffect(() => {
    if (!openId) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpenId(null);
    };
    const onPointer = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpenId(null);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
    };
  }, [openId]);

  return (
    <div ref={rootRef}>
      <div className="relative">
        {children}
        <div className="absolute inset-0">
          {pins.map((pin) => {
            const active = pin.id === openId;
            return (
              <button
                key={pin.id}
                type="button"
                aria-label={`${pin.name}, ${pin.country}`}
                aria-expanded={active}
                aria-controls={active ? "travel-card" : undefined}
                onClick={() => setOpenId(active ? null : pin.id)}
                style={{ left: `${pin.x}%`, top: `${pin.y}%` }}
                className={cn(
                  "travel-pin group absolute grid size-5 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full focus-visible:outline-2 focus-visible:outline-ring",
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

          {open ? <CityCard key={open.id} pin={open} onClose={() => setOpenId(null)} /> : null}
        </div>
      </div>

      <ul aria-label="Cities" className="mt-4 flex flex-wrap gap-x-1 gap-y-0.5 text-xs leading-relaxed text-faint">
        {pins.map((pin, i) => (
          <li key={pin.id} className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setOpenId(pin.id === openId ? null : pin.id)}
              aria-pressed={pin.id === openId}
              className={cn(
                "rounded-sm transition-colors duration-200 hover:text-primary focus-visible:outline-2 focus-visible:outline-ring",
                pin.id === openId && "text-foreground",
              )}
            >
              {pin.name}
            </button>
            {i < pins.length - 1 ? <span aria-hidden="true">·</span> : null}
          </li>
        ))}
      </ul>
    </div>
  );
}

function CityCard({ pin, onClose }: { pin: Pin; onClose: () => void }) {
  // Open toward the side with more room, and keep the card inside the map.
  const below = pin.y < 45;
  const left = Math.min(Math.max(pin.x, 20), 80);
  return (
    <div
      id="travel-card"
      role="dialog"
      aria-label={`Photos of ${pin.name}`}
      style={{ left: `${left}%`, top: `${pin.y}%`, transformOrigin: below ? "top center" : "bottom center" }}
      className={cn(
        "travel-card absolute z-20 w-60 -translate-x-1/2 rounded-2xl bg-card/95 p-3 shadow-[0_18px_40px_-18px_rgb(20_24_31/0.45)] ring-1 ring-border backdrop-blur-md",
        below ? "mt-4" : "-translate-y-full -mt-4",
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="text-[0.9rem] font-semibold text-foreground">{pin.name}</p>
          <p className="text-xs text-faint">{pin.country}</p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="-mt-1 -mr-1 grid size-7 place-items-center rounded-full text-faint transition-colors hover:bg-secondary hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
        >
          <X className="size-3.5" aria-hidden="true" />
        </button>
      </div>

      {pin.photos.length > 0 ? (
        <ul className="mt-2.5 grid grid-cols-2 gap-1.5">
          {pin.photos.map((photo, i) => (
            <li key={photo.src} className={cn(pin.photos.length % 2 === 1 && i === 0 && "col-span-2")}>
              <div className="relative aspect-[4/3] overflow-hidden rounded-lg bg-secondary">
                <Image src={photo.src} alt={photo.alt} fill sizes="240px" className="object-cover" />
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <div className="mt-2.5 grid h-20 place-items-center rounded-lg border border-dashed border-border text-xs text-faint">
          <span className="flex items-center gap-1.5">
            <ImageIcon className="size-3.5" aria-hidden="true" />
            Photos coming soon
          </span>
        </div>
      )}
    </div>
  );
}
