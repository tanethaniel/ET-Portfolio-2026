"use client";

import { Columns2, Rows2 } from "lucide-react";

/** Switches the home page between the two-column and stacked views. Desktop only. */
export function LayoutToggle() {
  const toggle = () => {
    const root = document.documentElement;
    const stacked = root.dataset.layout !== "stacked";
    if (stacked) root.dataset.layout = "stacked";
    else delete root.dataset.layout;
    try {
      localStorage.setItem("layout", stacked ? "stacked" : "split");
    } catch {
      // Storage can be unavailable in private modes; the toggle still works for this visit.
    }
  };

  return (
    <button
      type="button"
      onClick={toggle}
      className="fixed top-5 right-5 z-30 hidden size-9 place-items-center rounded-full bg-background text-muted-foreground shadow-[0_0_0_6px_var(--background)] transition-colors duration-200 hover:bg-secondary hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring lg:grid"
    >
      {/* The icon shows the view you'll get. */}
      <span className="split:hidden flex items-center">
        <Columns2 className="size-[1.1rem]" strokeWidth={1.75} aria-hidden="true" />
        <span className="sr-only">Switch to two-column layout</span>
      </span>
      <span className="hidden items-center split:flex">
        <Rows2 className="size-[1.1rem]" strokeWidth={1.75} aria-hidden="true" />
        <span className="sr-only">Switch to stacked layout</span>
      </span>
    </button>
  );
}
