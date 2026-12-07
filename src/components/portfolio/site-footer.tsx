import { profile } from "@/content/site";

export function SiteFooter() {
  return (
    <footer className="mt-24 border-t border-border/70 py-8 text-[0.82rem] text-faint">
      <p>© 2026 {profile.name}. Built with intention.</p>
    </footer>
  );
}
