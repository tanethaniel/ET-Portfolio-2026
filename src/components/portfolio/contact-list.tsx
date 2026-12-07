import { profile, socials } from "@/content/site";
import { SocialIcon } from "./social-icon";

/** Email first, then the other links as a single row of icons. */
export function ContactList() {
  const links = socials.filter((link) => link.icon !== "mail");
  return (
    <div className="text-[0.95rem]">
      <a
        href={`mailto:${profile.email}`}
        className="text-muted-foreground underline decoration-border underline-offset-[5px] transition-colors hover:text-primary hover:decoration-primary"
      >
        {profile.email}
      </a>
      <ul className="-ml-2 mt-3 flex items-center gap-1 split:mt-4">
        {links.map((link) => (
          <li key={link.label}>
            <a
              href={link.href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={link.label}
              title={link.label}
              className="grid size-10 place-items-center rounded-full text-muted-foreground transition-[color,scale] duration-200 ease-[var(--ease-out-soft)] hover:text-primary focus-visible:text-primary focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring active:scale-[0.96]"
            >
              <SocialIcon icon={link.icon} className="size-5" />
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
