import Image from "next/image";
import { cn } from "@/lib/utils";
import type { Photo } from "@/types/portfolio";

const tilts = ["-rotate-2", "rotate-1", "-rotate-1", "rotate-2"];

/** Polaroid-style prints that straighten up on hover. */
export function PhotoStrip({ photos }: { photos: Photo[] }) {
  return (
    <ul className="-mx-6 flex snap-x snap-mandatory gap-4 overflow-x-auto px-6 pt-2 pb-4 sm:mx-0 sm:grid sm:grid-cols-4 sm:overflow-visible sm:px-0">
      {photos.map((photo, i) => (
        <li key={photo.src} className="w-44 shrink-0 snap-center sm:w-auto">
          <figure
            className={cn(
              "rounded-sm bg-card p-2 pb-1 shadow-[0_1px_2px_rgb(0_0_0/0.06),0_8px_24px_-12px_rgb(0_0_0/0.25)] ring-1 ring-border/60 transition-transform duration-300 ease-[var(--ease-out-soft)] hover:rotate-0 hover:scale-[1.04]",
              tilts[i % tilts.length],
            )}
          >
            <div className="relative aspect-square overflow-hidden rounded-[2px] bg-secondary">
              <Image src={photo.src} alt={photo.alt} fill sizes="(min-width: 640px) 150px, 176px" className="object-cover" />
            </div>
            <figcaption className="truncate py-1.5 text-center text-[0.72rem] text-muted-foreground">
              {photo.caption}
            </figcaption>
          </figure>
        </li>
      ))}
    </ul>
  );
}
