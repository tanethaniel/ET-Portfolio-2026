export interface Stat {
  label: string;
  value: string;
}

export interface Project {
  slug: string;
  title: string;
  description: string;
  type: string;
  topics: string[];
  /** Month and year as MM.YY */
  date: string;
  timeline: string;
  role: string;
  team: string;
  tools: string;
  association: string | null;
  link: string | null;
  /** Shown in the project list: a logo image if there is one, else this icon. */
  icon?: "mic" | "plane" | "trophy" | "feather" | "handshake" | "sparkles";
  /** Path to the project's logo, e.g. /images/spire-logo.svg. Wins over the icon. */
  logo?: string;
  /** The first image is the thumbnail. */
  images: string[];
  stats: Stat[];
  /** Case study sections, in page order. An optional one is left off the page until it has text. */
  overview: string;
  /** The Brief: the problem. */
  brief: string;
  /** The Opportunity: one paragraph, or several points shown as a list. */
  opportunity: string[];
  process?: string;
  solution: string;
  userJourney?: string;
  /** Interesting questions about the project, at most three. */
  deepDives?: [] | [DeepDive] | [DeepDive, DeepDive] | [DeepDive, DeepDive, DeepDive];
  reflections: string;
}

export interface DeepDive {
  question: string;
  answer: string;
}

export interface Role {
  year: string;
  company: string;
  title: string;
  team?: string;
}

export interface Post {
  title: string;
  excerpt?: string;
  category: string;
  date: string;
  /** An outside link (Substack), or /writing/<slug> for a post on this site. */
  href: string;
  /** For a post on this site: its address and its paragraphs. */
  slug?: string;
  body?: string[];
}

export interface Photo {
  src: string;
  alt: string;
  caption: string;
  /** Pixel size, so the gallery can keep each photo's shape. */
  width?: number;
  height?: number;
  /** Where it was taken, for the gallery's location filter. */
  location?: string;
  /** What it was shot on, for the gallery's medium filter. */
  medium?: PhotoMedium;
}

export type PhotoMedium = "film" | "video" | "digital";

export interface Place {
  name: string;
  flag: string;
}

export interface SocialLink {
  label: string;
  href: string;
  icon: "linkedin" | "x" | "youtube" | "mail" | "resume" | "substack";
}
