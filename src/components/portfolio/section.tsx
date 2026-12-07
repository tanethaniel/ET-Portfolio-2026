import { cn } from "@/lib/utils";

interface SectionProps {
  id: string;
  title: string;
  /** Small element shown at the right of the heading, such as a count or link. */
  aside?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
  /** Position in the page, used to stagger the entrance animation. */
  index?: number;
}

export function Section({ id, title, aside, children, className, index = 0 }: SectionProps) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-heading`}
      className={cn("reveal scroll-mt-24 pt-16", className)}
      style={{ "--reveal-delay": `${120 + index * 70}ms` } as React.CSSProperties}
    >
      <div className="mb-5 flex items-baseline justify-between gap-4">
        <h2 id={`${id}-heading`} className="font-heading text-[0.95rem] font-semibold tracking-tight text-foreground">
          {title}
        </h2>
        {aside ? <div className="text-xs text-faint">{aside}</div> : null}
      </div>
      {children}
    </section>
  );
}
