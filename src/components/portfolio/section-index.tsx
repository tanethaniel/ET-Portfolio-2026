"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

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
 * The case study's section list, fixed at the left beside a hairline that
 * fills in sage through the current section. The current section is the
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

  const currentIndex = sections.findIndex((section) => section.id === current);

  return (
    <nav aria-label="Sections" className="fixed top-[6.5rem] left-6 z-20 hidden text-[0.85rem] xl:block">
      <ul>
        {sections.map(({ id, label }, i) => (
          <li key={id}>
            <a
              href={`#${id}`}
              aria-current={i === currentIndex ? "location" : undefined}
              className={cn(
                "block border-l-2 py-1.5 pl-4 transition-colors duration-200 hover:text-foreground",
                i <= currentIndex ? "border-primary" : "border-border",
                i === currentIndex ? "text-foreground" : i < currentIndex ? "text-muted-foreground" : "text-faint",
              )}
            >
              {label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
