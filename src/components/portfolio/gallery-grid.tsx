"use client";

import Image from "next/image";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Photo, PhotoMedium } from "@/types/portfolio";

const MEDIUMS: { value: PhotoMedium; label: string }[] = [
  { value: "film", label: "Film" },
  { value: "video", label: "Video" },
  { value: "digital", label: "Digital" },
];

/** How fast the wall drifts, in px per second. */
const DRIFT_SPEED = 26;

/** Deal photos round-robin across places, so the wall doesn't run a whole city at once. */
function mixByPlace(photos: Photo[]) {
  const groups = new Map<string, Photo[]>();
  for (const photo of photos) {
    const key = photo.location ?? photo.src;
    groups.set(key, [...(groups.get(key) ?? []), photo]);
  }
  const queues = [...groups.values()];
  const mixed: Photo[] = [];
  while (mixed.length < photos.length) {
    for (const queue of queues) {
      const next = queue.shift();
      if (next) mixed.push(next);
    }
  }
  return mixed;
}

/** Split photos into columns, each photo going to the shortest one so far. */
function toColumns(photos: { photo: Photo; index: number }[], count: number) {
  const columns = Array.from({ length: count }, () => ({ height: 0, items: [] as typeof photos }));
  for (const item of photos) {
    const shortest = columns.reduce((a, b) => (b.height < a.height ? b : a));
    shortest.items.push(item);
    shortest.height += (item.photo.height ?? 1067) / (item.photo.width ?? 1600);
  }
  return columns.map((column) => column.items);
}

/**
 * Photos with filters for where they were taken and what they were shot on.
 * Unfiltered, they form a slowly drifting wall that loops forever (paused
 * while the pointer or focus is on it); filtered, a still masonry grid. Any
 * photo opens in a lightbox, where the arrow keys step through the rest and
 * Escape closes it.
 */
export function GalleryGrid({ photos }: { photos: Photo[] }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState<number | null>(null);
  const [location, setLocation] = useState<string | null>(null);
  const [medium, setMedium] = useState<PhotoMedium | null>(null);

  const locations = useMemo(
    () => [...new Set(photos.map((photo) => photo.location).filter((place): place is string => Boolean(place)))],
    [photos],
  );
  const everything = !location && !medium;
  const list = useMemo(
    () =>
      everything
        ? mixByPlace(photos)
        : photos.filter((photo) => (!location || photo.location === location) && (!medium || photo.medium === medium)),
    [photos, everything, location, medium],
  );

  const show = (index: number) => {
    setOpen(index);
    dialogRef.current?.showModal();
  };
  const close = () => dialogRef.current?.close();
  const step = useCallback(
    (by: number) => setOpen((i) => (i === null ? i : (i + by + list.length) % list.length)),
    [list.length],
  );

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "ArrowRight") step(1);
      if (event.key === "ArrowLeft") step(-1);
    };
    const onClose = () => setOpen(null);
    dialog.addEventListener("keydown", onKey);
    dialog.addEventListener("close", onClose);
    return () => {
      dialog.removeEventListener("keydown", onKey);
      dialog.removeEventListener("close", onClose);
    };
  }, [step]);

  const current = open === null ? null : list[open];
  const items = list.map((photo, index) => ({ photo, index }));

  return (
    <>
      <div className="mb-5 space-y-2">
        <FilterRow label="Medium" icon={<CameraIcon />} options={MEDIUMS} value={medium} onChange={(value) => setMedium(value as PhotoMedium | null)} />
        <FilterRow
          label="Location"
          icon={<PinIcon />}
          options={locations.map((place) => ({ value: place, label: place }))}
          value={location}
          onChange={setLocation}
        />
      </div>

      <div key={`${location}-${medium}`} className="view-swap">
        {list.length === 0 ? (
          <p className="py-16 text-center text-[0.9rem] text-muted-foreground">No photos here yet.</p>
        ) : everything ? (
          <DriftWall columns={toColumns(items, 2)} onOpen={show} />
        ) : (
          <div className="grid grid-cols-2 items-start gap-3">
            {toColumns(items, 2).map((column, c) => (
              <ul key={c} className="space-y-3">
                {column.map(({ photo, index }) => (
                  <li key={photo.src}>
                    <Tile photo={photo} onOpen={() => show(index)} />
                  </li>
                ))}
              </ul>
            ))}
          </div>
        )}
      </div>

      <dialog
        ref={dialogRef}
        aria-label={current ? current.caption : "Photo"}
        onClick={(event) => {
          // A click on the backdrop (the dialog itself, outside the photo) closes it.
          if (event.target === event.currentTarget) close();
        }}
        className="gallery-dialog m-auto max-h-[92dvh] w-[min(92vw,64rem)] max-w-none overflow-visible bg-transparent p-0 backdrop:bg-[rgb(20_24_31/0.55)] backdrop:backdrop-blur-sm"
      >
        {current ? (
          <figure key={current.src} className="gallery-photo mx-auto w-fit max-w-full">
            <div className="relative mx-auto w-fit overflow-hidden rounded-[1rem] bg-secondary shadow-[0_30px_80px_-30px_rgb(0_0_0/0.6)]">
              <Image
                src={current.src}
                alt={current.alt}
                width={current.width ?? 1600}
                height={current.height ?? 1067}
                sizes="(min-width: 1024px) 1024px, 92vw"
                className="mx-auto h-auto max-h-[80dvh] w-auto max-w-full"
              />
            </div>
            <figcaption className="mt-3 flex items-center justify-between gap-4 text-[0.9rem] text-white/90">
              <span>{current.caption}</span>
              <span className="tabular-nums text-white/60">
                {(open ?? 0) + 1} / {list.length}
              </span>
            </figcaption>
          </figure>
        ) : null}

        <div className="pointer-events-none absolute inset-y-0 -inset-x-3 flex items-center justify-between sm:-inset-x-16">
          <LightboxButton label="Previous photo" onClick={() => step(-1)}>
            <ChevronLeft className="size-5" aria-hidden="true" />
          </LightboxButton>
          <LightboxButton label="Next photo" onClick={() => step(1)}>
            <ChevronRight className="size-5" aria-hidden="true" />
          </LightboxButton>
        </div>
        <LightboxButton label="Close" onClick={close} className="absolute -top-3 right-0 -translate-y-full">
          <X className="size-5" aria-hidden="true" />
        </LightboxButton>
      </dialog>
    </>
  );
}

/** A camera. When its row is hovered, the lens stops down and the flash lifts. */
function CameraIcon() {
  return (
    <svg viewBox="0 0 18 18" className="filter-icon size-[1.2rem]" aria-hidden="true">
      <rect className="camera-flash" x="6" y="3" width="6" height="3" rx="1" fill="currentColor" />
      <rect x="2" y="5" width="14" height="10" rx="2.2" fill="currentColor" />
      <circle className="camera-lens" cx="9" cy="10" r="2.9" fill="var(--background)" />
    </svg>
  );
}

/** A map pin. When its row is hovered, it lifts, whirls a full turn and drops back onto its shadow. */
function PinIcon() {
  return (
    <svg viewBox="0 0 18 18" className="filter-icon size-[1.2rem] overflow-visible" aria-hidden="true">
      <ellipse className="pin-shadow" cx="9" cy="16" rx="3" ry="1" fill="currentColor" opacity="0.45" />
      <g className="pin-body">
        <path d="M9 1.8a5.2 5.2 0 0 0-5.2 5.2c0 3.6 5.2 7.9 5.2 7.9s5.2-4.3 5.2-7.9A5.2 5.2 0 0 0 9 1.8Z" fill="currentColor" />
        <circle cx="9" cy="7" r="1.9" fill="var(--background)" />
      </g>
    </svg>
  );
}

/**
 * One filter: an icon, then its pills on a single line. However many options
 * there are, the line scrolls sideways (trackpad, touch, or the mouse wheel)
 * and fades at whichever edge has more, so it never grows taller.
 */
function FilterRow<T extends string>({
  label,
  icon,
  options,
  value,
  onChange,
}: {
  label: string;
  icon: React.ReactNode;
  options: { value: T; label: string }[];
  value: T | null;
  onChange: (value: T | null) => void;
}) {
  const choices: { value: T | null; label: string }[] = [{ value: null, label: "All" }, ...options];
  const scrollerRef = useRef<HTMLDivElement>(null);

  // Mark which edges have more pills past them, for the fades.
  useEffect(() => {
    const scroller = scrollerRef.current;
    if (!scroller) return;
    const update = () => {
      const max = scroller.scrollWidth - scroller.clientWidth;
      scroller.toggleAttribute("data-more-start", scroller.scrollLeft > 1);
      scroller.toggleAttribute("data-more-end", scroller.scrollLeft < max - 1);
    };
    // A mouse wheel turns the line while it can still move that way, then
    // hands back to the page.
    const wheel = (event: WheelEvent) => {
      if (Math.abs(event.deltaX) >= Math.abs(event.deltaY)) return;
      const max = scroller.scrollWidth - scroller.clientWidth;
      if (max <= 0) return;
      const next = scroller.scrollLeft + event.deltaY;
      if ((event.deltaY < 0 && scroller.scrollLeft <= 0) || (event.deltaY > 0 && scroller.scrollLeft >= max)) return;
      event.preventDefault();
      scroller.scrollLeft = Math.max(0, Math.min(max, next));
    };
    update();
    scroller.addEventListener("scroll", update, { passive: true });
    scroller.addEventListener("wheel", wheel, { passive: false });
    const observer = new ResizeObserver(update);
    observer.observe(scroller);
    return () => {
      scroller.removeEventListener("scroll", update);
      scroller.removeEventListener("wheel", wheel);
      observer.disconnect();
    };
  }, []);

  // Keep the chosen pill in view.
  useEffect(() => {
    const selected = scrollerRef.current?.querySelector<HTMLElement>('[aria-checked="true"]');
    selected?.scrollIntoView({ block: "nearest", inline: "nearest", behavior: "smooth" });
  }, [value]);

  return (
    <div role="radiogroup" aria-label={label} className="filter-row flex items-center gap-1.5">
      <span title={label} className="mr-1.5 grid size-7 shrink-0 place-items-center text-faint">
        {icon}
      </span>
      <div ref={scrollerRef} className="filter-scroller -my-1 flex min-w-0 flex-1 gap-1.5 overflow-x-auto px-0.5 py-1">
        {choices.map((choice) => {
          const selected = choice.value === value;
          return (
            <button
              key={choice.label}
              type="button"
              role="radio"
              aria-checked={selected}
              onClick={() => onChange(choice.value)}
              className={cn(
                "shrink-0 rounded-full px-3 py-1 text-[0.78rem] whitespace-nowrap ring-1 transition-[background-color,color,box-shadow,scale] duration-200 ease-[var(--ease-out-soft)] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring active:scale-[0.96]",
                selected
                  ? "bg-foreground text-background ring-foreground"
                  : "bg-card/70 text-muted-foreground ring-border hover:text-foreground",
              )}
            >
              {choice.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function Tile({ photo, onOpen, hidden }: { photo: Photo; onOpen: () => void; hidden?: boolean }) {
  return (
    <button
      type="button"
      onClick={onOpen}
      tabIndex={hidden ? -1 : undefined}
      aria-label={`Open photo: ${photo.caption}`}
      className="group relative block w-full overflow-hidden rounded-[0.9rem] bg-secondary ring-1 ring-border/70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
    >
      <Image
        src={photo.src}
        alt={hidden ? "" : photo.alt}
        width={photo.width ?? 1600}
        height={photo.height ?? 1067}
        sizes="(min-width: 1024px) 320px, 50vw"
        className="h-auto w-full transition-[scale] duration-500 ease-[var(--ease-out-soft)] group-hover:scale-[1.03]"
      />
      {/* Caption: fades up over a soft shade on hover and focus. */}
      <span className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/45 to-transparent px-3 pt-8 pb-2.5 text-left text-[0.8rem] font-medium text-white opacity-0 translate-y-1 transition-[opacity,translate] duration-200 ease-[var(--ease-out-soft)] group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100">
        {photo.caption}
      </span>
    </button>
  );
}

/**
 * Columns that drift past forever, in opposite directions. Each column holds
 * its photos twice and slides up by one set, so the loop has no seam. The
 * second set still opens on click (it is on screen half the time) but is
 * skipped by Tab and hidden from screen readers.
 */
function DriftWall({
  columns,
  onOpen,
}: {
  columns: { photo: Photo; index: number }[][];
  onOpen: (index: number) => void;
}) {
  const tracks = useRef<(HTMLDivElement | null)[]>([]);

  // Pace each column by its own length, so all drift at the same speed.
  useEffect(() => {
    const pace = () => {
      for (const track of tracks.current) {
        if (track) track.style.setProperty("--drift-duration", `${track.scrollHeight / 2 / DRIFT_SPEED}s`);
      }
    };
    pace();
    const observer = new ResizeObserver(pace);
    for (const track of tracks.current) if (track) observer.observe(track);
    return () => observer.disconnect();
  }, [columns]);

  return (
    <div className="gallery-drift grid h-[min(44rem,78dvh)] grid-cols-2 gap-3 overflow-hidden">
      {columns.map((column, c) => (
        <div
          key={c}
          ref={(el) => {
            tracks.current[c] = el;
          }}
          className={cn("gallery-drift-track", c % 2 === 1 && "gallery-drift-track-down")}
        >
          {[0, 1].map((copy) => (
            <ul
              key={copy}
              aria-hidden={copy === 1 || undefined}
              className={copy === 1 ? "gallery-drift-copy" : undefined}
            >
              {column.map(({ photo, index }) => (
                <li key={photo.src} className="pb-3">
                  <Tile photo={photo} hidden={copy === 1} onOpen={() => onOpen(index)} />
                </li>
              ))}
            </ul>
          ))}
        </div>
      ))}
    </div>
  );
}

function LightboxButton({
  label,
  onClick,
  className,
  children,
}: {
  label: string;
  onClick: () => void;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className={cn(
        "pointer-events-auto grid size-10 place-items-center rounded-full bg-white/15 text-white ring-1 ring-white/25 backdrop-blur-md transition-[background-color,scale] duration-150 ease-[var(--ease-out-soft)] hover:bg-white/25 focus-visible:outline-2 focus-visible:outline-white active:scale-[0.92]",
        className,
      )}
    >
      {children}
    </button>
  );
}
