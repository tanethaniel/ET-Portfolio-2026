import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { Project } from "@/types/portfolio";
import { ProjectThumb } from "./project-thumb";

export function ProjectCards({ projects }: { projects: Project[] }) {
  return (
    <ul className="space-y-12">
      {projects.map((project, i) => (
        <li key={project.slug}>
          <Link href={`/projects/${project.slug}`} className="group block focus-visible:outline-none">
            <ProjectThumb
              project={project}
              sizes="(min-width: 1024px) 680px, 100vw"
              priority={i === 0}
              className="aspect-[16/10] w-full rounded-[1rem] ring-1 ring-border/70 transition-[box-shadow,transform] duration-300 ease-[var(--ease-out-soft)] group-hover:-translate-y-0.5 group-hover:shadow-[0_18px_40px_-24px_rgb(20_24_31/0.35)] group-focus-visible:outline-2 group-focus-visible:outline-offset-4 group-focus-visible:outline-ring [&_img]:transition-transform [&_img]:duration-500 group-hover:[&_img]:scale-[1.02]"
            />
            <div className="mt-4 flex items-baseline justify-between gap-4 px-1">
              <h3 className="flex items-center gap-1.5 text-[1.1rem] font-medium text-foreground">
                {project.title}
                <ArrowUpRight
                  className="size-4 -translate-x-1 text-primary opacity-0 transition-[opacity,translate] duration-200 ease-[var(--ease-out-soft)] group-hover:translate-x-0 group-hover:opacity-100"
                  aria-hidden="true"
                />
              </h3>
              <span className="shrink-0 text-xs text-faint">
                <span className="text-primary">{project.type}</span> · <span className="tabular-nums">{project.date}</span>
              </span>
            </div>
            <p className="mt-1.5 px-1 leading-relaxed text-muted-foreground">{project.description}</p>
          </Link>
        </li>
      ))}
    </ul>
  );
}
