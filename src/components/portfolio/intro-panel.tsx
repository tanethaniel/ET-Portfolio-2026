import { profile } from "@/content/site";
import { ContactList } from "./contact-list";
import { Typewriter } from "./typewriter";

/** Name, title, beliefs and contact. The sticky left column in split view. */
export function IntroPanel() {
  return (
    <div className="reveal flex flex-col pt-16 split:h-full split:pt-0">
      <h1 className="text-[2rem] leading-[1.1] font-semibold tracking-[-0.02em] text-foreground split:text-[2.2rem]">
        {profile.name}
      </h1>
      <p className="mt-2 text-[1.05rem] text-muted-foreground">
        {profile.title}
      </p>

      <p className="mt-8 text-[1.15rem] font-medium tracking-tight text-foreground">
        Dreaming about <Typewriter words={profile.dreamingAbout} />
      </p>

      <ul className="mt-6 space-y-2 text-[1rem] leading-relaxed font-medium tracking-tight text-foreground">
        {profile.beliefs.map((belief) => (
          <li key={belief}>{belief}</li>
        ))}
      </ul>

      <div className="mt-10 split:mt-auto split:pt-10">
        <ContactList />
      </div>

      {/* In split view the footer line sits here, under the links; stacked, it stays at the page's end. */}
      <p className="mt-6 hidden text-[0.82rem] text-faint split:block">© 2026 {profile.name}. Built with intention.</p>
    </div>
  );
}

/** The two intro paragraphs, shown at the top of the About tab. */
export function IntroParagraphs({ className }: { className?: string }) {
  return (
    <div className={className}>
      {profile.intro.map((paragraph) => (
        <p key={paragraph}>{emphasize(paragraph)}</p>
      ))}
    </div>
  );
}

/** Sets the "AHA" in the intro in italics, as on the original site. */
function emphasize(text: string) {
  const [before, after] = text.split("AHA");
  if (after === undefined) return text;
  return (
    <>
      {before}
      <em className="text-foreground">AHA</em>
      {after}
    </>
  );
}
