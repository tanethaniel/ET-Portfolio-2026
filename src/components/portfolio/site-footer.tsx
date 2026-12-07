import { profile } from "@/content/site";
import { cn } from "@/lib/utils";

export function SiteFooter({ className }: { className?: string }) {
  return (
    <footer className={cn("mt-24 border-t border-border/70 py-8 text-[0.82rem] text-faint", className)}>
      <p>© 2026 {profile.name}. Built with intention.</p>
    </footer>
  );
}
