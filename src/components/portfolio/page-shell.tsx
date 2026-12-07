import { SiteFooter } from "./site-footer";
import { SiteHeader } from "./site-header";

/** The single centred column every page sits in, above the dot grid. */
export function PageShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative z-10 mx-auto w-full max-w-[40rem] px-6">
      <SiteHeader />
      <main id="main">{children}</main>
      <SiteFooter />
    </div>
  );
}
