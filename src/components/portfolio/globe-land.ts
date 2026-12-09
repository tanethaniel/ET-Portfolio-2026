import { geoBounds, geoContains } from "d3-geo";
import { feature } from "topojson-client";
import type { Feature } from "geojson";
import type { GeometryCollection, Topology } from "topojson-specification";
import world from "world-atlas/countries-110m.json";
import { visitedCountries } from "@/content/travel";
import { DOT_STEP, DotKind, dotGrid } from "./globe-dots";

/**
 * What each globe dot covers, as one DotKind character per dot. It takes about
 * a second, so it runs once on the server while the page is built, and the
 * browser never loads the map.
 */
export function globeLand(): string {
  const topology = world as unknown as Topology<{ countries: GeometryCollection }>;
  const countries = topology.objects.countries.geometries.map((geometry, index) => {
    const shape = feature(topology, geometry) as Feature;
    const [[west, south], [east, north]] = geoBounds(shape);
    // A country crossing the antimeridian has west > east; check it everywhere.
    const box = west > east ? [-180, south, 180, north] : [west, south, east, north];
    return { index, shape, box, visited: visitedCountries.includes(String(geometry.id)) };
  });
  const countryAt = (lon: number, lat: number) =>
    countries.find(
      ({ shape, box }) => lon >= box[0] && lon <= box[2] && lat >= box[1] && lat <= box[3] && geoContains(shape, [lon, lat]),
    );

  // A dot is on a border when a point just past halfway to the next dot lies in
  // another country. Only the country earlier in the list marks it, so each
  // border is one row of dots, not two.
  const reach = DOT_STEP * 0.6;
  return dotGrid()
    .map(([lon, lat]) => {
      const country = countryAt(lon, lat);
      if (!country) return DotKind.ocean;
      const across = reach / Math.max(Math.cos((lat * Math.PI) / 180), 0.2);
      const neighbours = [[lon + across, lat], [lon - across, lat], [lon, lat + reach], [lon, lat - reach]];
      const onBorder = neighbours.some(([x, y]) => {
        const other = countryAt(x, y);
        return other && other.index > country.index;
      });
      if (onBorder) return DotKind.border;
      return country.visited ? DotKind.visited : DotKind.land;
    })
    .join("");
}
