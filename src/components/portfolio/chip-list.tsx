import { cn } from "@/lib/utils";

interface ChipListProps {
  items: string[];
  label: string;
  className?: string;
}

export function ChipList({ items, label, className }: ChipListProps) {
  return (
    <ul aria-label={label} className={cn("flex flex-wrap gap-2", className)}>
      {items.map((item) => (
        <li
          key={item}
          className="rounded-full border border-border bg-card/70 px-3 py-1 text-[0.8rem] text-muted-foreground backdrop-blur-sm"
        >
          {item}
        </li>
      ))}
    </ul>
  );
}
