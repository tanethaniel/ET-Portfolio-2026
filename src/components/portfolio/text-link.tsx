import Link from "next/link";
import { cn } from "@/lib/utils";

interface TextLinkProps {
  href: string;
  children: React.ReactNode;
  className?: string;
}

/** Inline link with a quiet underline that warms to the accent on hover. */
export function TextLink({ href, children, className }: TextLinkProps) {
  const classes = cn(
    "text-foreground underline decoration-border decoration-1 underline-offset-[5px] transition-colors duration-200 hover:decoration-primary hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring rounded-[2px]",
    className,
  );
  if (href.startsWith("/") || href.startsWith("#")) {
    return (
      <Link href={href} className={classes}>
        {children}
      </Link>
    );
  }
  const external = href.startsWith("http");
  return (
    <a href={href} className={classes} {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
      {children}
    </a>
  );
}
