/** `[•]` when active, `[ ]` otherwise, so a row's text never shifts as the dot comes and goes. */
export function BracketMarker({ active }: { active: boolean }) {
  return (
    <span aria-hidden="true" className="whitespace-pre">
      [<span className={active ? "text-primary" : "invisible"}>•</span>]
    </span>
  );
}
