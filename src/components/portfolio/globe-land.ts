import { geoBounds, geoContains } from "d3-geo";
import { feature } from "topojson-client";
import type { Feature } from "geojson";
import type { GeometryCollection, Topology } from "topojson-specification";
import world from "world-atlas/countries-110m.json";
import { visitedCountries } from "@/content/travel";
import { DOT_STEP, dotGrid, type GlobeLand } from "./globe-dots";

/**
 * Which country each globe dot lies in, and which dots sit on a border. It
 * takes a couple of seconds, so it runs once on the server while the page is
 * built, and the browser never loads the map.
 */
export function globeLand(): GlobeLand {
  const topology = world as unknown as Topology<{ countries: GeometryCollection }>;
  const geometries = topology.objects.countries.geometries;
  const countries = geometries.map((geometry, index) => {
    const shape = feature(topology, geometry) as Feature;
    const [[west, south], [east, north]] = geoBounds(shape);
    // A country crossing the antimeridian has west > east; check it everywhere.
    const box = west > east ? [-180, south, 180, north] : [west, south, east, north];
    return { index, shape, box };
  });
  const countryAt = (lon: number, lat: number) =>
    countries.find(
      ({ shape, box }) => lon >= box[0] && lon <= box[2] && lat >= box[1] && lat <= box[3] && geoContains(shape, [lon, lat]),
    );

  // A dot is on a border when a point just past halfway to the next dot lies in
  // another country. Only the country earlier in the list marks it, so each
  // border is one row of dots, not two.
  const reach = DOT_STEP * 0.6;
  const runs: number[] = [];
  for (const [lon, lat] of dotGrid()) {
    const country = countryAt(lon, lat);
    let neighbour = -1;
    if (country) {
      const across = reach / Math.max(Math.cos((lat * Math.PI) / 180), 0.2);
      for (const [x, y] of [[lon + across, lat], [lon - across, lat], [lon, lat + reach], [lon, lat - reach]]) {
        const other = countryAt(x, y);
        if (other && other.index > country.index) {
          neighbour = other.index;
          break;
        }
      }
    }
    const index = country?.index ?? -1;
    const at = runs.length - 3;
    if (at >= 0 && runs[at] === index && runs[at + 1] === neighbour) runs[at + 2]++;
    else runs.push(index, neighbour, 1);
  }

  const visited = geometries.flatMap((geometry, index) => (visitedCountries.includes(String(geometry.id)) ? [index] : []));
  return { runs, visited };
}
