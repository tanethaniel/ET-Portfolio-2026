import { profile } from "@/content/site";
import { Typewriter } from "./typewriter";

export function Hero() {
  return (
    <div className="reveal pt-14 sm:pt-20">
      <h1 className="font-heading text-[2.1rem] leading-[1.1] font-semibold tracking-[-0.02em] text-foreground sm:text-[2.6rem]">
        {profile.name}
      </h1>
      <p className="mt-2 text-[1.05rem] text-muted-foreground">{profile.title}</p>

      <p className="mt-8 font-heading text-[1.15rem] font-medium tracking-tight text-foreground sm:text-[1.3rem]">
        Dreaming about <Typewriter words={profile.dreamingAbout} />
      </p>

      <div className="mt-8 space-y-4 text-[1rem] leading-[1.75] text-muted-foreground">
        {profile.intro.map((paragraph) => (
          <p key={paragraph}>{emphasize(paragraph)}</p>
        ))}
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
