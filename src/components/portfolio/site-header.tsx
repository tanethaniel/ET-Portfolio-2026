import Link from "next/link";
import { profile } from "@/content/site";
import { ThemeToggle } from "./theme-toggle";

const nav = [
  { href: "/#work", label: "Work" },
  { href: "/#experience", label: "Experience" },
  { href: "/#writing", label: "Writing" },
  { href: "/#contact", label: "Contact" },
];

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-20 -mx-6 bg-background/75 px-6 backdrop-blur-md supports-[backdrop-filter]:bg-background/55">
      <div className="flex h-16 items-center justify-between gap-4">
        <Link
          href="/"
          className="flex items-center gap-2 font-heading text-[0.95rem] font-semibold tracking-tight text-foreground"
        >
          <span aria-hidden="true" className="size-2 rounded-full bg-primary" />
          {profile.name}
        </Link>
        <nav aria-label="Sections" className="flex items-center gap-1">
          <ul className="hidden items-center gap-1 sm:flex">
            {nav.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="rounded-full px-2.5 py-1 text-[0.85rem] text-muted-foreground transition-colors duration-200 hover:bg-secondary hover:text-foreground"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
          <ThemeToggle />
        </nav>
      </div>
    </header>
  );
}
