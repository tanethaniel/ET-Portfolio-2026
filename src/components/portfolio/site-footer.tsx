import { profile } from "@/content/site";
import { SocialLinks } from "./social-links";

export function SiteFooter() {
  return (
    <footer className="mt-24 flex flex-col-reverse items-start justify-between gap-4 border-t border-border/70 py-8 text-[0.82rem] text-faint sm:flex-row sm:items-center">
      <p>© 2026 {profile.name}. Built with intention.</p>
      <SocialLinks className="-mx-2" />
    </footer>
  );
}
