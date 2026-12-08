import { ChipList } from "@/components/portfolio/chip-list";
import { GalleryGrid } from "@/components/portfolio/gallery-grid";
import { HomeTabs } from "@/components/portfolio/home-tabs";
import { IntroPanel, IntroParagraphs } from "@/components/portfolio/intro-panel";
import { LayoutToggle } from "@/components/portfolio/layout-toggle";
import { PhotoStrip } from "@/components/portfolio/photo-strip";
import { ProjectShowcase } from "@/components/portfolio/project-showcase";
import { Section } from "@/components/portfolio/section";
import { TextLink } from "@/components/portfolio/text-link";
import { TravelGlobe } from "@/components/portfolio/travel-globe";
import { WritingList } from "@/components/portfolio/writing-list";
import { projects } from "@/content/projects";
import { gallery, photos, principles, profile, writing } from "@/content/site";


const tabs = [
  {
    id: "about",
    label: "About",
    content: (
      <>
        {/* split:mt sets this line's baseline level with "Dreaming about" in the left column. */}
        <p className="mb-6 text-[1.1rem] font-medium tracking-tight text-foreground split:mt-[2.2rem]">
          Currently building <TextLink href={profile.building.url}>@{profile.building.company}</TextLink>
        </p>
        <IntroParagraphs className="space-y-4 leading-[1.75] text-muted-foreground" />
        <Section id="principles" title="Principles" className="pt-12">
          <ChipList items={principles} label="Principles" />
        </Section>
        <Section id="off-the-clock" title="Off the clock" className="pt-12">
          <PhotoStrip photos={photos} />
          <div className="mt-10">
            <TravelGlobe />
          </div>
        </Section>
      </>
    ),
  },
  { id: "work", label: "Work", content: <ProjectShowcase projects={projects} /> },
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
  { id: "gallery", label: "Gallery", content: <GalleryGrid photos={gallery} /> },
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
            className="reveal pt-12 pb-24 split:pt-0 split:pb-16"
            style={{ "--reveal-delay": "150ms" } as React.CSSProperties}
          >
            <HomeTabs tabs={tabs} />
          </main>
        </div>
      </div>
    </>
  );
}
