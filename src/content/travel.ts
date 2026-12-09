import type { Photo } from "@/types/portfolio";

/**
 * Where I've been, from my Flighty flight log (106 flights, 31 airports).
 * Cities are pins on the map under "Off the clock"; countries are shaded.
 *
 * To add photos of a city, put them in public/images/places/ and list them in
 * that city's photos, e.g.
 *   photos: [{ src: "/images/places/tokyo-1.webp", alt: "…", caption: "Shibuya", width: 1800, height: 1200 }],
 */
export interface City {
  id: string;
  name: string;
  country: string;
  /** Degrees. Taken from the city's main airport. */
  lat: number;
  lon: number;
  photos: Photo[];
}

export const cities: City[] = [
  { id: "vancouver", name: "Vancouver", country: "Canada", lat: 49.19, lon: -123.18, photos: [
      { src: "/images/places/vancouver-stanley-park.webp", alt: "Stanley Park's trees and the North Shore mountains across calm water under a mackerel sky", caption: "Stanley Park", width: 1000, height: 1000 },
      { src: "/images/places/vancouver-coal-harbour.webp", alt: "The convention centre lit up beside the harbour, mountains dark against a gold sunset", caption: "Coal Harbour at dusk", width: 1000, height: 1000 },
      { src: "/images/places/vancouver-grad-day.webp", alt: "Two graduates smiling in front of purple and orange rhododendrons on campus", caption: "Grad day at UBC", width: 1000, height: 1000 },
    ] },
  { id: "toronto", name: "Toronto", country: "Canada", lat: 43.68, lon: -79.63, photos: [
      { src: "/images/places/toronto-st-andrews.webp", alt: "Three friends with suitcases reflected in a mirrored facade, St. Andrew's Church behind them", caption: "Mirror on King St", width: 1000, height: 1000 },
      { src: "/images/places/toronto-raptors.webp", alt: "The Raptors playing Detroit at Scotiabank Arena, seen from the upper deck", caption: "Raptors game", width: 1000, height: 1000 },
    ] },
  { id: "calgary", name: "Calgary", country: "Canada", lat: 51.13, lon: -114.01, photos: [] },
  { id: "edmonton", name: "Edmonton", country: "Canada", lat: 53.31, lon: -113.58, photos: [] },
  { id: "montreal", name: "Montréal", country: "Canada", lat: 45.47, lon: -73.74, photos: [
      { src: "/images/places/montreal-case-comp.webp", alt: "The UBC team on stage with their trophies under a Winner screen", caption: "Case comp win", width: 1000, height: 1000 },
      { src: "/images/places/montreal-waterfront.webp", alt: "A selfie of two friends on the waterfront promenade at sunset", caption: "Waterfront sunset", width: 1000, height: 1000 },
    ] },
  { id: "saskatoon", name: "Saskatoon", country: "Canada", lat: 52.17, lon: -106.7, photos: [] },
  { id: "san-francisco", name: "San Francisco", country: "United States", lat: 37.62, lon: -122.38, photos: [
      { src: "/images/places/san-francisco-ferry-building.webp", alt: "Inside the Ferry Building's long hall under its arched glass roof, busy with shoppers", caption: "Ferry Building", width: 1000, height: 1000 },
      { src: "/images/places/san-francisco-coit-tower.webp", alt: "Coit Tower on Telegraph Hill above a street of pastel houses, framed by trees", caption: "Coit Tower", width: 1000, height: 1000 },
      { src: "/images/places/san-francisco-golden-gate.webp", alt: "The Golden Gate Bridge and Fort Point at golden hour", caption: "Golden Gate", width: 1000, height: 1000 },
    ] },
  { id: "seattle", name: "Seattle", country: "United States", lat: 47.45, lon: -122.31, photos: [] },
  { id: "portland", name: "Portland", country: "United States", lat: 45.59, lon: -122.6, photos: [] },
  { id: "los-angeles", name: "Los Angeles", country: "United States", lat: 33.94, lon: -118.41, photos: [] },
  { id: "new-york", name: "New York", country: "United States", lat: 40.64, lon: -73.78, photos: [
      { src: "/images/places/new-york-fire-escapes.webp", alt: "Red brick walk-ups with green fire escapes in late afternoon light", caption: "Fire escapes", width: 1000, height: 1000 },
      { src: "/images/places/new-york-times-square.webp", alt: "Looking up between towers and billboards in Times Square", caption: "Times Square", width: 1000, height: 1000 },
      { src: "/images/places/new-york-little-island.webp", alt: "Little Island's tulip-shaped piers with the downtown skyline at sunset", caption: "Little Island at dusk", width: 1000, height: 1000 },
    ] },
  { id: "miami", name: "Miami", country: "United States", lat: 25.79, lon: -80.29, photos: [] },
  { id: "honolulu", name: "Honolulu", country: "United States", lat: 21.32, lon: -157.92, photos: [] },
  { id: "maui", name: "Maui", country: "United States", lat: 20.9, lon: -156.43, photos: [] },
  { id: "mexico-city", name: "Mexico City", country: "Mexico", lat: 19.44, lon: -99.07, photos: [
      { src: "/images/places/mexico-city-condesa.webp", alt: "A Mexican flag hung on a cream building, under tangled power lines in warm evening light", caption: "Flag at golden hour", width: 1000, height: 1000 },
      { src: "/images/places/mexico-city-catrina.webp", alt: "A giant Catrina skeleton in a purple dress in front of the Metropolitan Cathedral", caption: "Catrina at the Zócalo", width: 1000, height: 1000 },
      { src: "/images/places/mexico-city-sun-stone.webp", alt: "The carved Aztec Sun Stone, lit from above in a dark museum hall", caption: "Sun Stone", width: 1000, height: 1000 },
      { src: "/images/places/mexico-city-tacos.webp", alt: "Tacos with guacamole and chicharrón on patterned plates, with a beer", caption: "Taco night", width: 1000, height: 1000 },
    ] },
  { id: "tokyo", name: "Tokyo", country: "Japan", lat: 35.77, lon: 140.39, photos: [
      { src: "/images/places/tokyo-senso-ji.webp", alt: "Sensō-ji's five-storey pagoda and the eaves of its gate, red against a pink and violet dusk sky", caption: "Sensō-ji at dusk", width: 1000, height: 1000 },
      { src: "/images/places/tokyo-skytree.webp", alt: "The Skytree rising between buildings at the end of a street, framed by the Kappabashi street signs and karaoke lights", caption: "Skytree from Kappabashi", width: 1000, height: 1000 },
      { src: "/images/places/tokyo-kamakura-buddha.webp", alt: "The bronze Great Buddha of Kamakura seated under a blue sky, an incense burner in front", caption: "Kamakura's Great Buddha", width: 1000, height: 1000 },
      { src: "/images/places/tokyo-shibuya-yokocho.webp", alt: "The lit entrance of Shibuya Yokochō at night, a row of red lanterns under its big sign and colourful stall banners", caption: "Shibuya Yokochō", width: 1000, height: 1000 },
    ] },
  { id: "osaka", name: "Osaka", country: "Japan", lat: 34.43, lon: 135.23, photos: [] },
  { id: "seoul", name: "Seoul", country: "South Korea", lat: 37.46, lon: 126.44, photos: [] },
  { id: "taipei", name: "Taipei", country: "Taiwan", lat: 25.08, lon: 121.23, photos: [] },
  { id: "hong-kong", name: "Hong Kong", country: "Hong Kong", lat: 22.31, lon: 113.92, photos: [] },
  { id: "manila", name: "Manila", country: "Philippines", lat: 14.51, lon: 121.02, photos: [] },
  { id: "cebu", name: "Cebu", country: "Philippines", lat: 10.31, lon: 123.98, photos: [] },
  { id: "siargao", name: "Siargao", country: "Philippines", lat: 9.86, lon: 126.01, photos: [] },
  { id: "hanoi", name: "Hanoi", country: "Vietnam", lat: 21.22, lon: 105.81, photos: [] },
  { id: "bangkok", name: "Bangkok", country: "Thailand", lat: 13.91, lon: 100.61, photos: [] },
  { id: "phuket", name: "Phuket", country: "Thailand", lat: 8.11, lon: 98.32, photos: [] },
  { id: "kuala-lumpur", name: "Kuala Lumpur", country: "Malaysia", lat: 2.75, lon: 101.71, photos: [] },
  { id: "singapore", name: "Singapore", country: "Singapore", lat: 1.36, lon: 103.99, photos: [] },
  { id: "medan", name: "Medan", country: "Indonesia", lat: 3.64, lon: 98.88, photos: [] },
  { id: "jakarta", name: "Jakarta", country: "Indonesia", lat: -6.13, lon: 106.66, photos: [] },
  { id: "auckland", name: "Auckland", country: "New Zealand", lat: -37.01, lon: 174.79, photos: [] },
];

/**
 * Countries shaded on the map, by ISO 3166 numeric code (the ids in the
 * world-atlas map). Hong Kong and Singapore are too small for the map's
 * scale, so they show as pins only. Add a code here to shade a country you
 * reached some other way than flying.
 */
export const visitedCountries = [
  "124", // Canada
  "840", // United States
  "484", // Mexico
  "392", // Japan
  "410", // South Korea
  "158", // Taiwan
  "608", // Philippines
  "704", // Vietnam
  "764", // Thailand
  "458", // Malaysia
  "360", // Indonesia
  "554", // New Zealand
];

/** Routes flown, as pairs of city ids. Drawn as faint arcs behind the pins. */
export const routes: [string, string][] = [
  ["auckland", "vancouver"],
  ["bangkok", "hanoi"],
  ["bangkok", "phuket"],
  ["calgary", "montreal"],
  ["calgary", "san-francisco"],
  ["calgary", "toronto"],
  ["calgary", "vancouver"],
  ["cebu", "manila"],
  ["cebu", "siargao"],
  ["edmonton", "vancouver"],
  ["miami", "toronto"],
  ["hanoi", "manila"],
  ["hong-kong", "jakarta"],
  ["hong-kong", "vancouver"],
  ["honolulu", "vancouver"],
  ["jakarta", "manila"],
  ["jakarta", "medan"],
  ["jakarta", "singapore"],
  ["jakarta", "taipei"],
  ["kuala-lumpur", "medan"],
  ["kuala-lumpur", "phuket"],
  ["los-angeles", "vancouver"],
  ["manila", "taipei"],
  ["manila", "tokyo"],
  ["maui", "vancouver"],
  ["mexico-city", "san-francisco"],
  ["montreal", "toronto"],
  ["montreal", "vancouver"],
  ["new-york", "portland"],
  ["new-york", "seattle"],
  ["osaka", "tokyo"],
  ["portland", "san-francisco"],
  ["san-francisco", "seattle"],
  ["san-francisco", "toronto"],
  ["san-francisco", "vancouver"],
  ["saskatoon", "vancouver"],
  ["seattle", "vancouver"],
  ["seoul", "taipei"],
  ["seoul", "tokyo"],
  ["taipei", "vancouver"],
  ["tokyo", "vancouver"],
  ["toronto", "vancouver"],
];
