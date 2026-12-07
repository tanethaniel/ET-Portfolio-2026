import Image from "next/image";
import { Feather, Handshake, Mic, Plane, Sparkles, Trophy, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Project } from "@/types/portfolio";

const icons: Record<NonNullable<Project["icon"]>, LucideIcon> = {
  mic: Mic,
  plane: Plane,
  trophy: Trophy,
  feather: Feather,
  handshake: Handshake,
  sparkles: Sparkles,
};

/** The project's logo, or its icon on a soft sage tile, for the compact list. */
export function ProjectIcon({ project, className }: { project: Project; className?: string }) {
  if (project.logo) {
    return (
      <div className={cn("relative overflow-hidden bg-card", className)}>
        <Image src={project.logo} alt="" fill sizes="40px" className="object-contain p-1.5" />
      </div>
    );
  }
  const Icon = icons[project.icon ?? "sparkles"];
  return (
    <div className={cn("grid place-items-center bg-[color-mix(in_oklab,var(--primary)_10%,var(--card))] text-primary", className)}>
      <Icon className="size-[1.1rem]" strokeWidth={1.8} aria-hidden="true" />
    </div>
  );
}
