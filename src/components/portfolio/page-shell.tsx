import Link from "next/link";
import { profile } from "@/content/site";

/** The name, linking home, at the top of every inner page. */
export function SiteHeader() {
  return (
    <header className="flex h-16 items-center">
      <Link
        href="/"
        className="flex items-center gap-2 text-[0.95rem] font-semibold tracking-tight text-foreground"
      >
        <span aria-hidden="true" className="size-2 rounded-full bg-primary" />
        {profile.name}
      </Link>
    </header>
  );
}

/** Single column for inner pages, above the dot grid. */
export function PageShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative z-10 px-6">
      <div data-dot-exclude className="mx-auto w-full max-w-[42rem]">
        <SiteHeader />
        <main id="main" className="pb-24">{children}</main>
      </div>
    </div>
  );
}
