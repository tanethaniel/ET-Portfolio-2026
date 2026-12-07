import { FileText, Mail } from "lucide-react";
import type { SocialLink } from "@/types/portfolio";

const stroke = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.75,
  strokeLinecap: "round",
  strokeLinejoin: "round",
} as const;

/** Simple outline marks drawn to match the Lucide icon weight. */
export function SocialIcon({ icon, className }: { icon: SocialLink["icon"]; className?: string }) {
  switch (icon) {
    case "mail":
      return <Mail className={className} strokeWidth={1.75} aria-hidden="true" />;
    case "resume":
      return <FileText className={className} strokeWidth={1.75} aria-hidden="true" />;
    case "linkedin":
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true" {...stroke}>
          <rect x="3" y="3" width="18" height="18" rx="3.5" />
          <path d="M8 10.5V17M8 7.5v.01M12 17v-6.5M12 13.5a2.5 2.5 0 0 1 5 0V17" />
        </svg>
      );
    case "x":
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true" {...stroke}>
          <path d="M4.5 4h4.2l10.8 16h-4.2z" />
          <path d="M19.5 4 13.3 11M4.5 20l6.2-7" />
        </svg>
      );
    case "youtube":
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true" {...stroke}>
          <rect x="2.5" y="5.5" width="19" height="13" rx="4" />
          <path d="M10.25 9.5v5l4.25-2.5z" />
        </svg>
      );
    case "substack":
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true" {...stroke}>
          <path d="M5 4.5h14M5 8.25h14M5 12h14v8l-7-3.75L5 20z" />
        </svg>
      );
  }
}
