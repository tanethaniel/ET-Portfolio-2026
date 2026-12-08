import { socials } from "@/content/site";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { SocialIcon } from "./social-icon";

/** Contact links as a single row of icons, each named by a tooltip on hover. */
export function ContactList() {
  return (
    <TooltipProvider>
      <ul className="-ml-2 flex items-center gap-1">
        {socials.map((link) => {
          const external = !link.href.startsWith("mailto:");
          return (
            <li key={link.label}>
              <Tooltip>
                <TooltipTrigger
                  render={
                    <a
                      href={link.href}
                      target={external ? "_blank" : undefined}
                      rel={external ? "noopener noreferrer" : undefined}
                      aria-label={link.label}
                      className="grid size-10 place-items-center rounded-full text-muted-foreground transition-[color,scale] duration-200 ease-[var(--ease-out-soft)] hover:text-primary focus-visible:text-primary focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring active:scale-[0.96]"
                    />
                  }
                >
                  <SocialIcon icon={link.icon} className="size-5" />
                </TooltipTrigger>
                <TooltipContent>{link.label}</TooltipContent>
              </Tooltip>
            </li>
          );
        })}
      </ul>
    </TooltipProvider>
  );
}
