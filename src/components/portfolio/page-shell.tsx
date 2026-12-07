import Link from "next/link";
import { profile } from "@/content/site";
import { SiteFooter } from "./site-footer";

/** Single column for inner pages, above the dot grid. */
export function PageShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative z-10 px-6">
      <div data-dot-exclude className="mx-auto w-full max-w-[42rem]">
        <header className="flex h-16 items-center">
          <Link
            href="/"
            className="flex items-center gap-2 font-heading text-[0.95rem] font-semibold tracking-tight text-foreground"
          >
            <span aria-hidden="true" className="size-2 rounded-full bg-primary" />
            {profile.name}
          </Link>
        </header>
        <main id="main">{children}</main>
        <SiteFooter />
      </div>
    </div>
  );
}
