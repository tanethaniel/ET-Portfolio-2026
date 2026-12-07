import { profile, socials } from "@/content/site";
import { SocialIcon } from "./social-icon";

/** Email first, then the other links. A row when stacked, a column in the split sidebar. */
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
      <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-2 split:mt-4 split:flex-col split:gap-3">
        {links.map((link) => (
          <li key={link.label}>
            <a
              href={link.href}
              target="_blank"
              rel="noopener noreferrer"
              className="group inline-flex items-center gap-2 text-foreground transition-colors hover:text-primary"
            >
              <SocialIcon icon={link.icon} className="size-4 text-faint transition-colors group-hover:text-primary" />
              {link.label}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
