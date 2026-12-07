import type { Role } from "@/types/portfolio";

export function ExperienceList({ roles }: { roles: Role[] }) {
  return (
    <ol className="relative space-y-5 border-l border-border pl-6">
      {roles.map((role, i) => (
        <li key={`${role.company}-${role.year}`} className="relative">
          <span
            aria-hidden="true"
            className={
              i === 0
                ? "absolute top-[0.45rem] -left-[1.72rem] size-2.5 rounded-full bg-primary ring-4 ring-primary/15"
                : "absolute top-[0.5rem] -left-[1.65rem] size-2 rounded-full border border-border bg-background"
            }
          />
          <div className="flex items-baseline justify-between gap-4">
            <h3 className="font-medium text-foreground">{role.company}</h3>
            <span className="font-mono text-xs text-faint tabular-nums">{role.year}</span>
          </div>
          <p className="text-[0.92rem] text-muted-foreground">
            {role.title}
            {role.team ? <span className="text-faint"> · {role.team}</span> : null}
          </p>
        </li>
      ))}
    </ol>
  );
}
