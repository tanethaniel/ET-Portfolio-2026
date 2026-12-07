"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Photo } from "@/types/portfolio";

/**
 * Photos in a grid, the first one large. A photo opens in a lightbox, where the
 * arrow keys step through the rest and Escape closes it.
 */
export function GalleryGrid({ photos }: { photos: Photo[] }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState<number | null>(null);

  const show = (index: number) => {
    setOpen(index);
    dialogRef.current?.showModal();
  };
  const close = () => dialogRef.current?.close();
  const step = useCallback(
    (by: number) => setOpen((i) => (i === null ? i : (i + by + photos.length) % photos.length)),
    [photos.length],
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

  const current = open === null ? null : photos[open];

  return (
    <>
      <ul className="grid grid-cols-2 gap-3">
        {photos.map((photo, i) => (
          <li key={photo.src} className={cn(i === 0 && "col-span-2")}>
            <button
              type="button"
              onClick={() => show(i)}
              aria-label={`Open photo: ${photo.caption}`}
              className="group relative block w-full overflow-hidden rounded-[0.9rem] bg-secondary ring-1 ring-border/70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              <div className={cn("relative w-full", i === 0 ? "aspect-[16/9]" : "aspect-[4/3]")}>
                <Image
                  src={photo.src}
                  alt={photo.alt}
                  fill
                  sizes={i === 0 ? "(min-width: 1024px) 640px, 100vw" : "(min-width: 1024px) 320px, 50vw"}
                  className="object-cover transition-[scale] duration-500 ease-[var(--ease-out-soft)] group-hover:scale-[1.03]"
                />
              </div>
              {/* Caption: fades up over a soft shade on hover and focus. */}
              <span className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/45 to-transparent px-3 pt-8 pb-2.5 text-left text-[0.8rem] font-medium text-white opacity-0 translate-y-1 transition-[opacity,translate] duration-200 ease-[var(--ease-out-soft)] group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100">
                {photo.caption}
              </span>
            </button>
          </li>
        ))}
      </ul>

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
          <figure key={current.src} className="gallery-photo">
            <div className="relative overflow-hidden rounded-[1rem] bg-secondary shadow-[0_30px_80px_-30px_rgb(0_0_0/0.6)]">
              <Image
                src={current.src}
                alt={current.alt}
                width={1600}
                height={1067}
                sizes="(min-width: 1024px) 1024px, 92vw"
                className="h-auto max-h-[80dvh] w-full object-contain"
              />
            </div>
            <figcaption className="mt-3 flex items-center justify-between gap-4 text-[0.9rem] text-white/90">
              <span>{current.caption}</span>
              <span className="tabular-nums text-white/60">
                {(open ?? 0) + 1} / {photos.length}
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
