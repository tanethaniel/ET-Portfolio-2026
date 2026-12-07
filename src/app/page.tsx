import { ChipList } from "@/components/portfolio/chip-list";
import { ExperienceList } from "@/components/portfolio/experience-list";
import { Hero } from "@/components/portfolio/hero";
import { NowList } from "@/components/portfolio/now-list";
import { PageShell } from "@/components/portfolio/page-shell";
import { PhotoStrip } from "@/components/portfolio/photo-strip";
import { ProjectList } from "@/components/portfolio/project-list";
import { Section } from "@/components/portfolio/section";
import { SocialLinks } from "@/components/portfolio/social-links";
import { TextLink } from "@/components/portfolio/text-link";
import { WritingList } from "@/components/portfolio/writing-list";
import { projects } from "@/content/projects";
import { experience, photos, principles, profile, writing } from "@/content/site";

export default function Home() {
  return (
    <PageShell>
      <Hero />

      <Section id="now" title="Now" index={1}>
        <NowList />
      </Section>

      <Section id="work" title="Selected work" aside={`${projects.length} projects`} index={2}>
        <ProjectList projects={projects} />
      </Section>

      <Section id="experience" title="Experience" index={3}>
        <ExperienceList roles={experience} />
      </Section>

      <Section id="about" title="Off the clock" index={4}>
        <PhotoStrip photos={photos} />
        <div className="mt-6 space-y-4 leading-[1.75] text-muted-foreground">
          {profile.about.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>
        <ul className="mt-6 space-y-2 border-l-2 border-primary/50 pl-4 font-heading text-[1.02rem] font-medium tracking-tight text-foreground">
          {profile.beliefs.map((belief) => (
            <li key={belief}>{belief}</li>
          ))}
        </ul>
      </Section>

      <Section id="principles" title="Principles" index={5}>
        <ChipList items={principles} label="Principles" />
      </Section>

      <Section id="writing" title="Writing" aside={<TextLink href={writing.href}>Substack</TextLink>} index={6}>
        <p className="mb-4 leading-[1.75] text-muted-foreground">{writing.blurb}</p>
        <WritingList posts={writing.posts} />
      </Section>

      <Section id="contact" title="Get in touch" index={7}>
        <p className="leading-[1.75] text-muted-foreground">
          {profile.contactBlurb} Email me at <TextLink href={`mailto:${profile.email}`}>{profile.email}</TextLink>.
        </p>
        <SocialLinks labels className="mt-5 gap-2" />
      </Section>
    </PageShell>
  );
}
