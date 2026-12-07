"use client";

import { Glass, Switch } from "glisse";
import { useSyncExternalStore } from "react";

// The layout lives on <html data-layout>, set before paint from the saved choice.
function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-layout"] });
  return () => observer.disconnect();
}
const isSplit = () => document.documentElement.dataset.layout !== "stacked";
const isSplitOnServer = () => true;

/** A Liquid Glass switch between the two-column and stacked views. Desktop only. */
export function LayoutToggle() {
  const split = useSyncExternalStore(subscribe, isSplit, isSplitOnServer);

  const change = (next: boolean) => {
    const root = document.documentElement;
    if (next) delete root.dataset.layout;
    else root.dataset.layout = "stacked";
    try {
      localStorage.setItem("layout", next ? "split" : "stacked");
    } catch {
      // Storage can be unavailable in private modes; the switch still works for this visit.
    }
  };

  return (
    // Glisse's own CSS sits outside Tailwind's layers and wins over utilities on its
    // elements, so the positioning lives on a plain wrapper.
    <div className="fixed top-4 right-4 z-30 hidden lg:block">
      <Glass style={{ borderRadius: 999 }}>
        <div className="flex items-center gap-2.5 py-1.5 pr-1.5 pl-3.5">
          <span id="layout-switch-label" className="text-[0.8rem] text-muted-foreground">
            Split view
          </span>
          <Switch aria-labelledby="layout-switch-label" checked={split} onCheckedChange={change} />
        </div>
      </Glass>
    </div>
  );
}
