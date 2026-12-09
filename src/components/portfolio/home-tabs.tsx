"use client";

import { SegmentedControl } from "glisse";
import { useEffect, useRef, useState } from "react";

export interface Tab {
  id: string;
  label: string;
  content: React.ReactNode;
}

/**
 * Sections switched with a Liquid Glass segmented control. The open one is kept
 * in the URL hash, so a link to #writing opens straight to it.
 */
export function HomeTabs({ tabs }: { tabs: Tab[] }) {
  const [active, setActive] = useState(tabs[0].id);
  // The tab being left fades out over the incoming one, so the swap never shows a blank frame.
  const [leaving, setLeaving] = useState<string | null>(null);

  const activeRef = useRef(active);

  const show = (id: string) => {
    if (id === activeRef.current) return;
    setLeaving(activeRef.current);
    activeRef.current = id;
    setActive(id);
  };

  useEffect(() => {
    const fromHash = () => {
      const id = window.location.hash.slice(1);
      if (tabs.some((tab) => tab.id === id)) show(id);
    };
    fromHash();
    window.addEventListener("hashchange", fromHash);
    return () => window.removeEventListener("hashchange", fromHash);
  }, [tabs]);

  const select = (id: string) => {
    show(id);
    history.replaceState(null, "", id === tabs[0].id ? window.location.pathname : `#${id}`);
  };

  return (
    <div>
      <div className="sticky top-0 z-20 -mx-6 bg-[linear-gradient(to_bottom,var(--background)_15%,transparent_55%)] px-6 pt-3 pb-5 split:mx-0 split:bg-[linear-gradient(to_bottom,var(--background)_50%,transparent_85%)] split:px-0 split:pt-[3.85rem]">
        <SegmentedControl
          aria-label="Sections"
          items={tabs.map((tab) => ({ value: tab.id, label: tab.label }))}
          value={active}
          onValueChange={select}
          size="lg"
        />
      </div>

      {/* split:mt sets each tab's first line level with "Dreaming about" in the left column. */}
      <div className="relative split:mt-[2.2rem]">
        {tabs.map((tab) => {
          const isLeaving = tab.id === leaving && tab.id !== active;
          return (
            <section
              key={tab.id}
              id={`panel-${tab.id}`}
              aria-label={tab.label}
              hidden={tab.id !== active && !isLeaving}
              inert={isLeaving || undefined}
              aria-hidden={isLeaving || undefined}
              onAnimationEnd={isLeaving ? (event) => event.target === event.currentTarget && setLeaving(null) : undefined}
              className={isLeaving ? "tab-panel tab-panel-leaving pointer-events-none absolute inset-x-0 top-0" : "tab-panel pt-3"}
            >
              {tab.content}
            </section>
          );
        })}
      </div>
    </div>
  );
}
