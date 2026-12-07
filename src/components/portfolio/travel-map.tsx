import { geoNaturalEarth1, geoPath } from "d3-geo";
import { feature } from "topojson-client";
import type { Feature, FeatureCollection, Geometry } from "geojson";
import type { GeometryCollection, Topology } from "topojson-specification";
import world from "world-atlas/countries-110m.json";
import { cities, routes, visitedCountries } from "@/content/travel";
import { TravelPins, type Pin } from "./travel-pins";

const WIDTH = 960;

/**
 * The places I've been: visited countries shaded, the routes I've flown as
 * faint arcs, and a pin per city that opens its photos. Drawn once when the
 * site is built; only the pins run in the browser.
 */
export function TravelMap() {
  const topology = world as unknown as Topology<{ countries: GeometryCollection }>;
  const countries = (feature(topology, topology.objects.countries) as FeatureCollection<Geometry>).features.filter(
    (country) => country.id !== "010", // Antarctica
  );

  // Centered on the Pacific, which most of the routes cross.
  const projection = geoNaturalEarth1().rotate([165, 0]);
  projection.fitWidth(WIDTH, { type: "FeatureCollection", features: countries });
  const path = geoPath(projection);
  const [[, top], [, bottom]] = path.bounds({ type: "FeatureCollection", features: countries });
  const height = Math.ceil(bottom - top);
  projection.translate([projection.translate()[0], projection.translate()[1] - top]);

  const visited = new Set(visitedCountries);
  const byId = new Map(cities.map((city) => [city.id, city]));

  const pins: Pin[] = cities.map((city) => {
    const [x, y] = projection([city.lon, city.lat]) ?? [0, 0];
    return { ...city, x: (x / WIDTH) * 100, y: (y / height) * 100 };
  });

  const countryCount = new Set(cities.map((city) => city.country)).size;

  return (
    <figure>
      <TravelPins pins={pins}>
        <svg
          viewBox={`0 0 ${WIDTH} ${height}`}
          className="block h-auto w-full"
          role="img"
          aria-label={`World map with ${visited.size} countries shaded and pins on ${cities.length} cities I've been to`}
        >
          <g>
            {countries.map((country: Feature<Geometry>) => (
              <path
                key={String(country.id ?? country.properties?.name)}
                d={path(country) ?? undefined}
                className={visited.has(String(country.id)) ? "fill-primary/45 stroke-primary/60" : "fill-[hsl(36_18%_88%)] stroke-background"}
                strokeWidth={0.6}
              />
            ))}
          </g>
          <g fill="none" className="stroke-primary/35" strokeWidth={0.9} strokeLinecap="round">
            {routes.map(([from, to]) => {
              const a = byId.get(from);
              const b = byId.get(to);
              if (!a || !b) return null;
              return (
                <path
                  key={`${from}-${to}`}
                  d={path({ type: "LineString", coordinates: [[a.lon, a.lat], [b.lon, b.lat]] }) ?? undefined}
                />
              );
            })}
          </g>
        </svg>
      </TravelPins>
      <figcaption className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-xs text-faint">
        <span>
          <span className="tabular-nums text-foreground">{countryCount}</span> countries
        </span>
        <span>
          <span className="tabular-nums text-foreground">{cities.length}</span> cities
        </span>
        <span>Tap a pin or a city to see photos</span>
      </figcaption>
    </figure>
  );
}
