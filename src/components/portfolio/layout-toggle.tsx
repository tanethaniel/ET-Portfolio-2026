"use client";

import { useSyncExternalStore } from "react";

// The layout lives on <html data-layout>, set before paint from the saved choice.
function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-layout"] });
  return () => observer.disconnect();
}
const isSplit = () => document.documentElement.dataset.layout !== "stacked";
const isSplitOnServer = () => true;

/** One button that flips between the two-column and stacked views. Desktop only. */
export function LayoutToggle() {
  const split = useSyncExternalStore(subscribe, isSplit, isSplitOnServer);

  const toggle = () => {
    const next = !split;
    const root = document.documentElement;
    if (next) delete root.dataset.layout;
    else root.dataset.layout = "stacked";
    try {
      localStorage.setItem("layout", next ? "split" : "stacked");
    } catch {
      // Storage can be unavailable in private modes; the button still works for this visit.
    }
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={split}
      aria-label="Split view"
      title={split ? "Switch to stacked view" : "Switch to split view"}
      data-split={split}
      className="layout-button fixed top-4 right-4 z-30 hidden size-9 place-items-center rounded-full bg-background/80 text-muted-foreground ring-1 ring-border/80 backdrop-blur-sm transition-[color,scale] duration-200 ease-[var(--ease-out-soft)] hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring active:scale-[0.92] lg:grid"
    >
      {/* A panel with a divider: upright for split, lying down for stacked. */}
      <svg viewBox="0 0 18 18" className="size-[1.05rem]" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.5">
        <rect x="2.25" y="3" width="13.5" height="12" rx="2.5" />
        <line className="divider-v" x1="7.25" x2="7.25" y1="3" y2="15" />
        <line className="divider-h" x1="2.25" x2="15.75" y1="7.5" y2="7.5" />
      </svg>
    </button>
  );
}
