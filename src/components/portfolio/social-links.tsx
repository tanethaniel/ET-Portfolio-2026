import { socials } from "@/content/site";
import { cn } from "@/lib/utils";
import { SocialIcon } from "./social-icon";

export function SocialLinks({ className, labels = false }: { className?: string; labels?: boolean }) {
  return (
    <ul className={cn("flex flex-wrap items-center gap-1", className)}>
      {socials.map((link) => {
        const external = link.href.startsWith("http");
        return (
          <li key={link.label}>
            <a
              href={link.href}
              aria-label={labels ? undefined : link.label}
              title={link.label}
              {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
              className={cn(
                "flex items-center gap-2 rounded-full text-muted-foreground transition-colors duration-200 hover:bg-secondary hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring",
                labels ? "border border-border bg-card/60 px-3 py-1.5 text-[0.85rem] backdrop-blur-sm" : "size-8 justify-center",
              )}
            >
              <SocialIcon icon={link.icon} className="size-[1.05rem]" />
              {labels ? link.label : null}
            </a>
          </li>
        );
      })}
    </ul>
  );
}
