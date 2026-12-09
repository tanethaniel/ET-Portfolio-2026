/**
 * The travel globe's dot grid, shared by the server, which works out what each
 * dot covers, and the globe, which draws them. Rows run south to north, one
 * DOT_STEP apart; each row holds as many dots as fit around it at that
 * spacing, every other row shifted half a dot so the grid packs evenly.
 */

/** Degrees between neighbouring dots: fine enough to trace Taiwan's and Vietnam's shapes, about 73,000 dots in all. */
export const DOT_STEP = 0.75;

/** What a dot covers, one character per dot in grid order. */
export const DotKind = {
  ocean: "0",
  land: "1",
  visited: "2",
  /** Land along a border with another country, drawn small and in sage. */
  border: "3",
} as const;

/** Every dot's [longitude, latitude], in grid order. */
export function dotGrid(): [number, number][] {
  const dots: [number, number][] = [];
  for (let row = 0; row < 180 / DOT_STEP; row++) {
    const lat = -90 + (row + 0.5) * DOT_STEP;
    const count = Math.max(1, Math.round((360 * Math.cos((lat * Math.PI) / 180)) / DOT_STEP));
    for (let i = 0; i < count; i++) dots.push([-180 + ((i + (row % 2) / 2) * 360) / count, lat]);
  }
  return dots;
}
