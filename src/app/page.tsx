import { ChipList } from "@/components/portfolio/chip-list";
import { GalleryGrid } from "@/components/portfolio/gallery-grid";
import { HomeTabs } from "@/components/portfolio/home-tabs";
import { IntroPanel } from "@/components/portfolio/intro-panel";
import { LayoutToggle } from "@/components/portfolio/layout-toggle";
import { NowList } from "@/components/portfolio/now-list";
import { PhotoStrip } from "@/components/portfolio/photo-strip";
import { ProjectShowcase } from "@/components/portfolio/project-showcase";
import { Section } from "@/components/portfolio/section";
import { SiteFooter } from "@/components/portfolio/site-footer";
import { TextLink } from "@/components/portfolio/text-link";
import { WritingList } from "@/components/portfolio/writing-list";
import { projects } from "@/content/projects";
import { gallery, photos, principles, profile, writing } from "@/content/site";

const prose = "space-y-4 leading-[1.75] text-muted-foreground";

const tabs = [
  {
    id: "about",
    label: "About",
    content: (
      <>
        <p className="mb-6 text-[1.1rem] font-medium tracking-tight text-foreground">
          Currently building <TextLink href={profile.building.url}>@{profile.building.company}</TextLink>
        </p>
        <div className={prose}>
          {[...profile.intro.slice(2), ...profile.about].map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>
        <ul className="mt-6 space-y-2 border-l-2 border-primary/50 pl-4 text-[1.02rem] font-medium tracking-tight text-foreground">
          {profile.beliefs.map((belief) => (
            <li key={belief}>{belief}</li>
          ))}
        </ul>
        <Section id="now" title="Now" className="pt-12">
          <NowList />
        </Section>
        <Section id="off-the-clock" title="Off the clock" className="pt-12">
          <PhotoStrip photos={photos} />
        </Section>
        <Section id="principles" title="Principles" className="pt-12">
          <ChipList items={principles} label="Principles" />
        </Section>
      </>
    ),
  },
  { id: "work", label: "Work", content: <ProjectShowcase projects={projects} /> },
  { id: "gallery", label: "Gallery", content: <GalleryGrid photos={gallery} /> },
  {
    id: "writing",
    label: "Writing",
    content: (
      <>
        <p className="mb-4 leading-[1.75] text-muted-foreground">
          {writing.blurb} Browse more on my <TextLink href={writing.href}>Substack</TextLink>.
        </p>
        <WritingList posts={writing.posts} />
      </>
    ),
  },
];

export default function Home() {
  return (
    <>
      <LayoutToggle />
      <div className="relative z-10 px-6 split:px-10">
        <div
          data-dot-exclude
          className="mx-auto w-full max-w-[40rem] split:grid split:max-w-[66rem] split:grid-cols-[minmax(0,22rem)_minmax(0,1fr)] split:gap-x-16"
        >
          <aside className="split:sticky split:top-0 split:h-dvh split:overflow-y-auto split:py-16">
            <IntroPanel />
          </aside>
          <main
            id="main"
            className="reveal pt-12 split:pt-[3.1rem]"
            style={{ "--reveal-delay": "150ms" } as React.CSSProperties}
          >
            <HomeTabs tabs={tabs} />
            <SiteFooter />
          </main>
        </div>
      </div>
    </>
  );
}
