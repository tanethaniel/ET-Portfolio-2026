import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { Project } from "@/types/portfolio";
import { ProjectThumb } from "./project-thumb";

export function ProjectList({ projects }: { projects: Project[] }) {
  return (
    <ul className="-mx-3 space-y-1">
      {projects.map((project) => (
        <li key={project.slug}>
          <Link
            href={`/projects/${project.slug}`}
            className="group flex items-start gap-4 rounded-[var(--radius)] p-3 transition-colors duration-200 hover:bg-card/80 focus-visible:outline-2 focus-visible:outline-ring"
          >
            <ProjectThumb
              project={project}
              sizes="96px"
              className="aspect-[4/3] w-20 shrink-0 rounded-md ring-1 ring-border/70 sm:w-24"
            />
            <div className="min-w-0 flex-1">
              <div className="flex items-baseline justify-between gap-3">
                <h3 className="flex items-center gap-1 font-medium text-foreground">
                  {project.title}
                  <ArrowUpRight
                    className="size-3.5 -translate-x-1 text-primary opacity-0 transition-all duration-200 group-hover:translate-x-0 group-hover:opacity-100"
                    aria-hidden="true"
                  />
                </h3>
                <span className="shrink-0 font-mono text-xs text-faint tabular-nums">{project.date}</span>
              </div>
              <p className="mt-0.5 text-xs text-primary">{project.type}</p>
              <p className="mt-1.5 line-clamp-2 text-[0.92rem] leading-relaxed text-muted-foreground">
                {project.description}
              </p>
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
}
