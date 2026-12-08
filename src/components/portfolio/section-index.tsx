"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import { BracketMarker } from "./bracket-marker";

export interface IndexedSection {
  id: string;
  label: string;
}

/**
 * Pixels from the viewport top. A section linked from the index lands 24px down
 * (its scroll-mt-6), so it counts as current; the next section, at least one
 * heading, a line of text and a 40px gap further down, does not.
 */
const LINE = 96;

/**
 * The case study's section list, fixed at the left. The current section is the
 * last one whose top is above LINE, or the last section once the page is
 * scrolled to its end (a short final section never reaches that line).
 */
export function SectionIndex({ sections }: { sections: IndexedSection[] }) {
  const [current, setCurrent] = useState(sections[0].id);

  useEffect(() => {
    const update = () => {
      const atEnd = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 1;
      let id = sections[0].id;
      for (const section of sections) {
        const top = document.getElementById(section.id)?.getBoundingClientRect().top;
        if (top !== undefined && top <= LINE) id = section.id;
      }
      setCurrent(atEnd ? sections[sections.length - 1].id : id);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [sections]);

  return (
    <nav aria-label="Sections" className="fixed top-[6.5rem] left-6 z-20 hidden text-[0.85rem] xl:block">
      <ul className="space-y-2">
        {sections.map(({ id, label }) => (
          <li key={id}>
            <a
              href={`#${id}`}
              aria-current={id === current ? "location" : undefined}
              className={cn(
                "flex gap-2 transition-colors hover:text-foreground",
                id === current ? "text-foreground" : "text-faint",
              )}
            >
              <BracketMarker active={id === current} />
              {label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
