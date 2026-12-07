import Image from "next/image";
import { cn } from "@/lib/utils";
import type { Project } from "@/types/portfolio";

interface ProjectThumbProps {
  project: Project;
  sizes: string;
  className?: string;
  priority?: boolean;
}

/** The project's first image, or its initial on a soft tile when it has none. */
export function ProjectThumb({ project, sizes, className, priority }: ProjectThumbProps) {
  const src = project.images[0];
  return (
    <div className={cn("relative overflow-hidden bg-secondary", className)}>
      {src ? (
        <Image src={src} alt="" fill sizes={sizes} priority={priority} className="object-cover" />
      ) : (
        <span
          aria-hidden="true"
          className="absolute inset-0 grid place-items-center font-heading text-lg font-semibold text-primary/80"
        >
          {project.title.charAt(0)}
        </span>
      )}
    </div>
  );
}
