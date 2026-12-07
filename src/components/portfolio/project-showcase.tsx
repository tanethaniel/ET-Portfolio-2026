"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { ArrowRight, ArrowUpRight, FileText, Hash } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Project } from "@/types/portfolio";
import { ProjectCards } from "./project-cards";
import { ProjectThumb } from "./project-thumb";

type View = "list" | "grid";

const INITIAL_COUNT = 4;

/** Three lines. On hover they slide out to uneven lengths, like ragged text. */
function ListIcon() {
  return (
    <svg viewBox="0 0 18 18" className="view-icon size-[1.1rem]" aria-hidden="true">
      {[4.5, 9, 13.5].map((y) => (
        <line key={y} x1="3" x2="15" y1={y} y2={y} stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
      ))}
    </svg>
  );
}

/** Four tiles. On hover each turns a quarter, passing through a diamond. */
function GridIcon() {
  return (
    <svg viewBox="0 0 18 18" className="view-icon size-[1.1rem]" aria-hidden="true">
      {[
        [2.5, 2.5],
        [10, 2.5],
        [2.5, 10],
        [10, 10],
      ].map(([x, y]) => (
        <rect key={`${x}-${y}`} x={x} y={y} width="5.5" height="5.5" rx="1.4" fill="currentColor" />
      ))}
    </svg>
  );
}

const views: { value: View; label: string; Icon: () => React.JSX.Element }[] = [
  { value: "list", label: "List view", Icon: ListIcon },
  { value: "grid", label: "Grid view", Icon: GridIcon },
];

/**
 * Projects as a compact list that opens a fan of detail cards on hover, or as
 * large image cards. A toggle switches between the two.
 */
export function ProjectShowcase({ projects }: { projects: Project[] }) {
  const [view, setView] = useState<View>("list");
  const [expanded, setExpanded] = useState(false);
  const shown = expanded ? projects : projects.slice(0, INITIAL_COUNT);

  return (
    <div>
      <div className="mb-4 flex items-center justify-between gap-4">
        <h2 className="flex items-center gap-1.5 text-[0.95rem] font-semibold tracking-tight text-foreground">
          <FileText className="size-4 text-faint" aria-hidden="true" />
          Projects
        </h2>
        <div role="radiogroup" aria-label="Project layout" className="flex items-center gap-0.5">
          {views.map(({ value, label, Icon }) => (
            <button
              key={value}
              type="button"
              role="radio"
              aria-checked={view === value}
              aria-label={label}
              onClick={() => setView(value)}
              className={cn(
                "view-toggle grid size-8 place-items-center rounded-lg transition-[color,scale] duration-200 ease-[var(--ease-out-soft)] focus-visible:outline-2 focus-visible:outline-ring active:scale-[0.92]",
                view === value ? "text-foreground" : "text-faint hover:text-muted-foreground",
              )}
            >
              <Icon />
            </button>
          ))}
        </div>
      </div>

      <div key={view} className="view-swap">
        {view === "list" ? <ProjectRows projects={shown} /> : <ProjectCards projects={shown} />}
      </div>

      {projects.length > INITIAL_COUNT && !expanded ? (
        <div className="mt-6 flex justify-center">
          <button
            type="button"
            onClick={() => setExpanded(true)}
            className="inline-flex items-center gap-1 rounded-full border border-border bg-card px-3.5 py-1.5 text-[0.8rem] font-medium text-foreground shadow-[0_1px_2px_rgb(20_24_31/0.05)] transition-[background-color,scale] duration-150 ease-[var(--ease-out-soft)] hover:bg-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring active:scale-[0.97]"
          >
            See more
            <ArrowRight className="size-3.5" aria-hidden="true" />
          </button>
        </div>
      ) : null}
    </div>
  );
}

function ProjectRows({ projects }: { projects: Project[] }) {
  return (
    <ul className="-mx-3 space-y-1">
      {projects.map((project, i) => (
        <li key={project.slug} className={i >= INITIAL_COUNT ? "view-swap" : undefined}>
          <ProjectRow project={project} />
        </li>
      ))}
    </ul>
  );
}

function ProjectRow({ project }: { project: Project }) {
  return (
    <Link
      href={`/projects/${project.slug}`}
      className="group block rounded-2xl px-3 py-2.5 transition-colors duration-200 hover:bg-secondary/80 focus-visible:bg-secondary/80 focus-visible:outline-2 focus-visible:outline-ring"
    >
      <div className="flex items-start gap-3.5">
        <ProjectThumb
          project={project}
          sizes="40px"
          className="mt-0.5 size-10 shrink-0 rounded-[0.7rem] ring-1 ring-border/70 shadow-[0_1px_2px_rgb(20_24_31/0.08)]"
        />
        <div className="min-w-0 flex-1">
          <div className="flex items-baseline justify-between gap-3">
            <h3 className="truncate text-[0.95rem] font-medium text-foreground">{project.title}</h3>
            <span className="flex shrink-0 items-center gap-1.5 text-xs text-faint">
              <span className="text-primary">{project.type}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">{project.date}</span>
              <ArrowUpRight
                aria-hidden="true"
                className="size-3.5 -translate-x-0.5 text-foreground opacity-0 transition-[opacity,translate] duration-200 ease-[var(--ease-out-soft)] group-hover:translate-x-0 group-hover:opacity-100 group-focus-visible:translate-x-0 group-focus-visible:opacity-100"
              />
            </span>
          </div>
          <p className="mt-0.5 line-clamp-2 text-[0.85rem] leading-relaxed text-muted-foreground sm:line-clamp-1">
            {project.description}
          </p>
        </div>
      </div>

      {/* Peek: the row opens and a fan of detail cards rises into view. */}
      <div
        aria-hidden="true"
        className="grid grid-rows-[0fr] transition-[grid-template-rows] duration-300 ease-[var(--ease-out-soft)] group-hover:grid-rows-[1fr] group-focus-visible:grid-rows-[1fr] motion-reduce:transition-none"
      >
        <div className="min-h-0 overflow-hidden">
          <PeekCards project={project} />
        </div>
      </div>
    </Link>
  );
}

/** Rotation and offset of each card in the fan, left to right. */
const fan = [
  "-translate-x-[170%] rotate-[-7deg] delay-0",
  "-translate-x-[90%] rotate-[-2deg] delay-[35ms]",
  "-translate-x-[10%] rotate-[3deg] delay-[70ms]",
  "translate-x-[70%] rotate-[8deg] delay-[105ms]",
];

function PeekCards({ project }: { project: Project }) {
  const shot = project.images[1] ?? project.images[0];
  const tools = project.tools.split(",").map((tool) => tool.trim()).filter(Boolean).slice(0, 3);
  const cards = [
    <div key="shot" className="relative size-full bg-secondary">
      {shot ? (
        <Image src={shot} alt="" fill sizes="144px" className="object-cover object-top" />
      ) : (
        <span className="grid size-full place-items-center text-lg font-semibold text-primary/70">
          {project.title.charAt(0)}
        </span>
      )}
    </div>,
    <ul key="tools" className="space-y-0.5 p-3 text-[0.72rem] leading-snug">
      {tools.map((tool, i) => (
        <li key={tool} className={cn("truncate", i === tools.length - 1 ? "text-faint" : "text-muted-foreground")}>
          {tool}
        </li>
      ))}
    </ul>,
    <div key="meta" className="p-3 text-[0.72rem] leading-snug">
      <p className="font-semibold text-foreground">{project.link ? "Live" : project.type}</p>
      <p className="tabular-nums text-muted-foreground">{project.timeline}</p>
      <p className="truncate text-faint">{project.role}</p>
    </div>,
    <div key="topic" className="p-3 text-[0.72rem] text-muted-foreground">
      <span className="flex items-center gap-1">
        <Hash className="size-3 text-primary" />
        {project.topics[0] ?? project.type}
      </span>
    </div>,
  ];

  return (
    <div className="relative mx-auto h-[4.5rem] max-w-[22rem]">
      {cards.map((card, i) => (
        <div
          key={card.key}
          className={cn(
            "absolute top-3 left-1/2 h-24 w-[7.5rem] overflow-hidden rounded-xl bg-card ring-1 ring-border/70 shadow-[0_6px_18px_-10px_rgb(20_24_31/0.35)]",
            "translate-y-10 opacity-0 transition-[translate,opacity] duration-300 ease-[var(--ease-out-soft)] group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100 motion-reduce:translate-y-0 motion-reduce:transition-[opacity]",
            fan[i],
          )}
        >
          {card}
        </div>
      ))}
    </div>
  );
}
