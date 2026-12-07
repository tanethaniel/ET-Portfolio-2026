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

export interface LayoutMorph {
  x: number;
  y: number;
  radius: number;
  duration: number;
}

const MORPH_MS = 1000;
/** easeOutCubic: starts at once from the button. The background uses the same curve to keep its ripple on the edge. */
const MORPH_EASING = "cubic-bezier(0.33, 1, 0.68, 1)";

/** One button that flips between the two-column and stacked views. Desktop only. */
export function LayoutToggle() {
  const split = useSyncExternalStore(subscribe, isSplit, isSplitOnServer);

  const toggle = (event: React.MouseEvent<HTMLButtonElement>) => {
    const next = !split;
    const apply = () => {
      const root = document.documentElement;
      if (next) delete root.dataset.layout;
      else root.dataset.layout = "stacked";
      try {
        localStorage.setItem("layout", next ? "split" : "stacked");
      } catch {
        // Storage can be unavailable in private modes; the button still works for this visit.
      }
    };

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!document.startViewTransition || reduced) {
      apply();
      return;
    }

    // The new layout spreads out of the button in a circle, and the background's
    // bits ripple along its edge (BinaryFieldBackground listens for "layout-morph").
    const rect = event.currentTarget.getBoundingClientRect();
    const x = rect.left + rect.width / 2;
    const y = rect.top + rect.height / 2;
    const radius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
    const transition = document.startViewTransition(apply);
    transition.ready
      .then(() => {
        window.dispatchEvent(new CustomEvent<LayoutMorph>("layout-morph", { detail: { x, y, radius, duration: MORPH_MS } }));
        document.documentElement.animate(
          { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
          { duration: MORPH_MS, easing: MORPH_EASING, pseudoElement: "::view-transition-new(root)" },
        );
      })
      .catch(() => {
        // A skipped transition still applies the layout.
      });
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
