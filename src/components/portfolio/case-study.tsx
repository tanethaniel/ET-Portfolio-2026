import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight, ArrowUpToLine } from "lucide-react";
import type { Project } from "@/types/portfolio";
import { SiteHeader } from "./page-shell";
import { ProjectThumb } from "./project-thumb";
import { SectionIndex } from "./section-index";

interface CaseStudyProps {
  project: Project;
  next: Project;
}

interface Section {
  id: string;
  title: string;
  content: React.ReactNode;
}

/**
 * A case study in one wide centred column: hero panel, title, a row of details,
 * then the text sections, with an index of those sections fixed at the left.
 */
export function CaseStudy({ project, next }: CaseStudyProps) {
  const details = [
    { label: "Timeline", lines: [project.timeline] },
    { label: "Role", lines: [project.role] },
    { label: "Team", lines: project.team.split(", ") },
    { label: "Tools", lines: project.tools.split(", ") },
  ];
  const deepDives = project.deepDives ?? [];
  // Optional sections without text are left out, so the page and its index never show an empty heading.
  const candidates: (Section | null)[] = [
    { id: "overview", title: "Overview", content: project.overview },
    { id: "brief", title: "The Brief", content: project.brief },
    { id: "opportunity", title: "The Opportunity", content: <Points items={project.opportunity} /> },
    project.process ? { id: "process", title: "The Process", content: project.process } : null,
    {
      id: "solution",
      title: "The Solution",
      content: (
        <>
          <p>{project.solution}</p>
          <Gallery project={project} />
        </>
      ),
    },
    project.userJourney ? { id: "user-journey", title: "User Journey", content: project.userJourney } : null,
    deepDives.length > 0
      ? {
          id: "deep-dives",
          title: "Deep Dives",
          content: (
            <div className="space-y-6">
              {deepDives.map((dive) => (
                <div key={dive.question}>
                  <h3 className="font-medium text-foreground">{dive.question}</h3>
                  <p className="mt-1">{dive.answer}</p>
                </div>
              ))}
            </div>
          ),
        }
      : null,
    { id: "reflections", title: "Reflections", content: project.reflections },
  ];
  const sections = candidates.filter((section): section is Section => section !== null);

  return (
    <div className="relative z-10 px-6">
      <SectionIndex sections={sections.map(({ id, title }) => ({ id, label: title }))} />

      <a
        href="#top"
        className="fixed bottom-6 left-6 z-20 hidden items-center gap-1.5 text-[0.85rem] text-muted-foreground transition-colors hover:text-foreground xl:inline-flex"
      >
        <ArrowUpToLine className="size-3.5" aria-hidden="true" />
        Back to top
      </a>

      <div data-dot-exclude className="mx-auto w-full max-w-[54.625rem]">
        <SiteHeader />
        <main id="main" className="pt-10 pb-24">
          <Link
            href="/#work"
            className="reveal inline-flex items-center gap-1.5 text-[0.85rem] text-muted-foreground transition-colors hover:text-foreground"
          >
            <ArrowLeft className="size-3.5" aria-hidden="true" />
            All work
          </Link>

          <div className="reveal mt-8" style={{ "--reveal-delay": "60ms" } as React.CSSProperties}>
            {project.images.length > 0 ? (
              <ProjectThumb
                project={project}
                sizes="(min-width: 874px) 874px, 100vw"
                priority
                className="mb-9 aspect-[874/477] w-full rounded-[var(--radius)] ring-1 ring-border/70"
              />
            ) : null}
            <h1 className="text-[2rem] leading-[1.15] font-semibold tracking-[-0.02em] text-foreground sm:text-[2.4rem]">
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

            <dl className="mt-10 grid grid-cols-2 gap-x-6 gap-y-5 border-y border-border/70 py-6 text-[0.9rem] sm:grid-cols-4">
              {details.map((item) => (
                <div key={item.label}>
                  <dt className="text-xs text-faint">{item.label}</dt>
                  <dd className="mt-1 text-foreground">
                    {item.lines.map((line) => (
                      <span key={line} className="block">
                        {line}
                      </span>
                    ))}
                  </dd>
                </div>
              ))}
              {project.stats.map((stat) => (
                <div key={stat.label}>
                  <dt className="text-xs text-faint">{stat.label}</dt>
                  <dd className="mt-1 text-xl font-semibold text-primary">{stat.value}</dd>
                </div>
              ))}
            </dl>
          </div>

          {sections.map((section) => (
            <section key={section.id} id={section.id} aria-labelledby={`${section.id}-title`} className="mt-10 scroll-mt-6">
              <h2 id={`${section.id}-title`} className="mb-2 text-[0.95rem] font-semibold tracking-tight text-foreground">
                {section.title}
              </h2>
              <div className="leading-body text-muted-foreground">
                {typeof section.content === "string" ? <p>{section.content}</p> : section.content}
              </div>
            </section>
          ))}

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
        </main>
      </div>
    </div>
  );
}

/** Several points as a dotted list; a single one as a paragraph. */
function Points({ items }: { items: string[] }) {
  if (items.length === 1) return <p>{items[0]}</p>;
  return (
    <ul className="space-y-2">
      {items.map((item) => (
        <li key={item} className="relative pl-5">
          <span aria-hidden="true" className="absolute top-[0.7em] left-0 size-1.5 rounded-full bg-primary" />
          {item}
        </li>
      ))}
    </ul>
  );
}

/** The project's images after the thumbnail, each inset on a tinted panel. */
function Gallery({ project }: { project: Project }) {
  const images = project.images.slice(1);
  if (images.length === 0) return null;
  const tall = project.slug === "spire";
  return (
    <ul className={`mt-6 ${tall ? "grid grid-cols-2 gap-3 sm:grid-cols-3" : "grid gap-3"}`}>
      {images.map((src, i) => (
        <li key={src} className="rounded-[var(--radius)] bg-secondary p-[8%]">
          <div
            className={`relative overflow-hidden rounded-[calc(var(--radius)/2)] shadow-[0_12px_28px_-16px_rgb(20_24_31/0.35)] ${tall ? "aspect-[885/1920]" : "aspect-[3/2]"}`}
          >
            <Image
              src={src}
              alt={`${project.title} image ${i + 2}`}
              fill
              sizes={tall ? "(min-width: 874px) 230px, 40vw" : "(min-width: 874px) 734px, 84vw"}
              className="object-cover"
            />
          </div>
        </li>
      ))}
    </ul>
  );
}
