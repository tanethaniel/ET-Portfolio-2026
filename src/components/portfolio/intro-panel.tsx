import { profile } from "@/content/site";
import { ContactList } from "./contact-list";
import { Typewriter } from "./typewriter";

/** Name, title, intro and contact. The sticky left column in split view. */
export function IntroPanel() {
  return (
    <div className="reveal flex flex-col pt-16 split:h-full split:pt-0">
      <h1 className="font-heading text-[2rem] leading-[1.1] font-semibold tracking-[-0.02em] text-foreground split:text-[2.2rem]">
        {profile.name}
      </h1>
      <p className="mt-2 text-[1.05rem] text-muted-foreground">
        {profile.title}
      </p>

      <p className="mt-8 font-heading text-[1.15rem] font-medium tracking-tight text-foreground">
        Dreaming about <Typewriter words={profile.dreamingAbout} />
      </p>

      <div className="mt-6 space-y-4 text-[1rem] leading-[1.75] text-muted-foreground">
        {profile.intro.slice(0, 2).map((paragraph) => (
          <p key={paragraph}>{emphasize(paragraph)}</p>
        ))}
      </div>

      <div className="mt-10 split:mt-auto split:pt-10">
        <ContactList />
      </div>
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
