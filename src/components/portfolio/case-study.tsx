import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import type { Project } from "@/types/portfolio";
import { ChipList } from "./chip-list";
import { ProjectThumb } from "./project-thumb";

interface CaseStudyProps {
  project: Project;
  next: Project;
}

export function CaseStudy({ project, next }: CaseStudyProps) {
  const gallery = project.images.slice(1);
  const tallGallery = project.slug === "spire";
  const meta = [
    { label: "Role", value: project.role },
    { label: "Team", value: project.team },
    { label: "Timeline", value: project.timeline },
    { label: "Tools", value: project.tools },
  ];

  return (
    <article className="pt-10">
      <Link
        href="/#work"
        className="reveal inline-flex items-center gap-1.5 text-[0.85rem] text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="size-3.5" aria-hidden="true" />
        All work
      </Link>

      <header className="reveal mt-8" style={{ "--reveal-delay": "60ms" } as React.CSSProperties}>
        <p className="text-xs text-primary">
          {project.type}
          <span className="text-faint"> · {project.date}</span>
        </p>
        <h1 className="mt-2 font-heading text-[2rem] leading-[1.15] font-semibold tracking-[-0.02em] text-foreground sm:text-[2.4rem]">
          {project.title}
        </h1>
        <p className="mt-3 text-[1.05rem] leading-relaxed text-muted-foreground">{project.description}</p>
        {project.link ? (
          <a
            href={project.link}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-5 inline-flex items-center gap-1.5 rounded-full bg-primary px-4 py-2 text-[0.85rem] font-medium text-primary-foreground transition-opacity hover:opacity-90"
          >
            Visit project
            <ArrowUpRight className="size-3.5" aria-hidden="true" />
          </a>
        ) : null}
      </header>

      <div className="reveal mt-10" style={{ "--reveal-delay": "120ms" } as React.CSSProperties}>
        <ProjectThumb
          project={project}
          sizes="(min-width: 640px) 592px, 100vw"
          priority
          className="aspect-[16/9] w-full rounded-[var(--radius)] ring-1 ring-border/70"
        />
      </div>

      <dl className="reveal mt-10 grid grid-cols-2 gap-x-6 gap-y-5 border-y border-border/70 py-6 text-[0.9rem]" style={{ "--reveal-delay": "180ms" } as React.CSSProperties}>
        {meta.map((item) => (
          <div key={item.label} className={item.label === "Tools" ? "col-span-2" : undefined}>
            <dt className="text-xs text-faint">{item.label}</dt>
            <dd className="mt-1 text-foreground">{item.value}</dd>
          </div>
        ))}
        {project.stats.map((stat) => (
          <div key={stat.label}>
            <dt className="text-xs text-faint">{stat.label}</dt>
            <dd className="mt-1 font-heading text-xl font-semibold text-primary">{stat.value}</dd>
          </div>
        ))}
      </dl>

      <ChipList items={project.topics} label="Topics" className="mt-6" />

      <div className="mt-12 space-y-10 text-[1rem] leading-[1.75] text-muted-foreground">
        <Block title="Context">{project.context}</Block>
        <Block title="Problem">{project.problem}</Block>
        <Block title="Key insights">
          {project.insights.length > 1 ? (
            <ul className="space-y-2">
              {project.insights.map((insight) => (
                <li key={insight} className="relative pl-5">
                  <span aria-hidden="true" className="absolute top-[0.7em] left-0 size-1.5 rounded-full bg-primary" />
                  {insight}
                </li>
              ))}
            </ul>
          ) : (
            project.insights[0]
          )}
        </Block>
        <Block title="Solution">{project.solution}</Block>
        <Block title="Outcome">{project.conclusion}</Block>
      </div>

      {gallery.length > 0 ? (
        <section aria-label="Gallery" className="mt-14">
          <ul className={tallGallery ? "grid grid-cols-2 gap-3 sm:grid-cols-3" : "grid gap-3"}>
            {gallery.map((src, i) => (
              <li
                key={src}
                className={`relative overflow-hidden rounded-[var(--radius)] bg-secondary ring-1 ring-border/70 ${tallGallery ? "aspect-[885/1920]" : "aspect-[3/2]"}`}
              >
                <Image
                  src={src}
                  alt={`${project.title} image ${i + 2}`}
                  fill
                  sizes={tallGallery ? "(min-width: 640px) 190px, 45vw" : "(min-width: 640px) 592px, 100vw"}
                  className="object-cover"
                />
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <Link
        href={`/projects/${next.slug}`}
        className="group mt-16 flex items-center justify-between gap-4 rounded-[var(--radius)] border border-border/70 bg-card/60 p-4 backdrop-blur-sm transition-colors hover:border-primary/40"
      >
        <div>
          <p className="text-xs text-faint">Next project</p>
          <p className="mt-0.5 font-medium text-foreground">{next.title}</p>
        </div>
        <ArrowUpRight
          className="size-4 text-muted-foreground transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-primary"
          aria-hidden="true"
        />
      </Link>
    </article>
  );
}

function Block({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section>
      <h2 className="mb-2 font-heading text-[0.95rem] font-semibold tracking-tight text-foreground">{title}</h2>
      {typeof children === "string" ? <p>{children}</p> : children}
    </section>
  );
}
