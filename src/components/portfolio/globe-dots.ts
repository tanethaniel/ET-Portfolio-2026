/**
 * The travel globe's dot grid, shared by the server, which works out what each
 * dot covers, and the globe, which draws them. Rows run south to north, one
 * DOT_STEP apart; each row holds as many dots as fit around it at that
 * spacing, every other row shifted half a dot so the grid packs evenly.
 */

/** Degrees between neighbouring dots: fine enough to trace Taiwan's and Vietnam's shapes, about 73,000 dots in all. */
export const DOT_STEP = 0.75;

const ROWS = Math.round(180 / DOT_STEP);
const rowLat = (row: number) => -90 + (row + 0.5) * DOT_STEP;
const rowCount = (row: number) => Math.max(1, Math.round((360 * Math.cos((rowLat(row) * Math.PI) / 180)) / DOT_STEP));
const rowShift = (row: number) => (row % 2) / 2;

/**
 * Which country each dot lies in, from the server. `runs` repeats
 * [country, neighbour, count] in grid order: `count` dots in a row lie in
 * `country` (-1 for ocean), and `neighbour` is the other country across a
 * border when those dots sit on one (-1 otherwise). `visited` lists the
 * countries, by the same index, that are shaded.
 */
export interface GlobeLand {
  runs: number[];
  visited: number[];
}

/** Every dot's [longitude, latitude], in grid order. */
export function dotGrid(): [number, number][] {
  const dots: [number, number][] = [];
  for (let row = 0; row < ROWS; row++) {
    const count = rowCount(row);
    for (let i = 0; i < count; i++) dots.push([-180 + ((i + rowShift(row)) * 360) / count, rowLat(row)]);
  }
  return dots;
}

/** Finds the index of the dot nearest a point, without searching the grid. */
export function dotIndexer(): (lon: number, lat: number) => number {
  const starts: number[] = [];
  for (let row = 0, total = 0; row < ROWS; row++) {
    starts.push(total);
    total += rowCount(row);
  }
  return (lon, lat) => {
    const row = Math.min(ROWS - 1, Math.max(0, Math.round((lat + 90) / DOT_STEP - 0.5)));
    const count = rowCount(row);
    const i = Math.round(((lon + 180) / 360) * count - rowShift(row));
    return starts[row] + (((i % count) + count) % count);
  };
}
