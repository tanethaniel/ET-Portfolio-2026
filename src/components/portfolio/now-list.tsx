import Image from "next/image";
import { places, profile } from "@/content/site";

export function NowList() {
  return (
    <dl className="divide-y divide-border/70 rounded-[var(--radius)] border border-border/70 bg-card/60 backdrop-blur-sm">
      <Row term="Building at">
        <span className="text-foreground">{profile.building.company}</span>
        <span className="text-faint"> · </span>
        {profile.building.role}
      </Row>
      <Row term="Learning">{profile.learning.join(", ")}</Row>
      <Row term="Recently in">
        <ul className="flex flex-wrap items-center gap-2">
          {places.map((place) => (
            <li key={place.name} className="group relative">
              <Image
                src={place.flag}
                alt={`${place.name} flag`}
                title={place.name}
                width={22}
                height={22}
                className="size-[22px] rounded-full object-cover ring-1 ring-border transition-transform duration-200 group-hover:-translate-y-0.5"
              />
            </li>
          ))}
        </ul>
      </Row>
    </dl>
  );
}

function Row({ term, children }: { term: string; children: React.ReactNode }) {
  return (
    <div className="grid grid-cols-[7rem_1fr] items-center gap-4 px-4 py-3 text-[0.92rem] sm:grid-cols-[8rem_1fr]">
      <dt className="text-faint">{term}</dt>
      <dd className="text-muted-foreground">{children}</dd>
    </div>
  );
}
