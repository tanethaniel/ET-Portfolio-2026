import type { Photo, Place, Post, Role, SocialLink } from "@/types/portfolio";

export const profile = {
  name: "Ethaniel Tan",
  title: "Product Builder & Storyteller",
  description:
    "Ethaniel Tan is a product builder and storyteller designing AI-powered products that help people work smarter and live better.",
  email: "contact.ethanieltan@gmail.com",
  dreamingAbout: [
    "Entrepreneurship",
    "Product Management",
    "Cinematography",
    "Food",
    "Design",
    "Strategy",
    "Consumer Technology",
    "Travel",
  ],
  intro: [
    "I'm a product builder and storyteller exploring how AI can shape the future of consumer technology.",
    "My love for building products comes from a genuine love for connecting people to solutions, in ways that unlock AHA moments.",
    "Over the years, I've sharpened my passion for building solutions by building a deep understanding of human problems, strategic thinking, and an affinity for data.",
    "That love for building, paired with a healthy dose of storytelling, led me into Product Management and fuels my journey toward founding something of my own.",
  ],
  about: [
    "I began in growth and brand marketing, where I learned how people think, decide, and emotionally connect with products. Eventually, I realized I didn't just want to market products — I wanted to build them.",
    "Today, I navigate complex projects and design products that enhance people's day-to-day lives and solve real problems. I'm passionate about bridging the gap between ambiguity, strategy, and execution.",
    "When I'm not building, you'll find me scouring for the newest speakeasy and resto, planning my next trip, or spending time with loved ones.",
  ],
  beliefs: [
    "I love creating things that challenge traditional perspectives.",
    "I believe that putting people at the heart of everything you do will always win.",
  ],
  building: { company: "Datacurve", role: "Product Manager", url: "https://datacurve.ai" },
  learning: ["Vibe Coding", "Product Frameworks", "Strategic Design"],
  contactBlurb:
    "If you're hiring, collaborating, building, or simply want to chat about product, startups, or strategy, feel free to reach out :)",
};

export const places: Place[] = [
  { name: "USA", flag: "/images/flag-usa.webp" },
  { name: "Japan", flag: "/images/flag-japan.webp" },
  { name: "South Korea", flag: "/images/flag-south-korea.webp" },
  { name: "Taiwan", flag: "/images/flag-taiwan.webp" },
  { name: "Philippines", flag: "/images/flag-philippines.webp" },
];

export const experience: Role[] = [
  { year: "2026", company: "Datacurve", title: "Product Manager" },
  { year: "2025", company: "lululemon", title: "Product Manager", team: "Visualization Team" },
  { year: "2024", company: "General Mills", title: "Associate Brand Manager", team: "Cereal and Brand Experience" },
  { year: "2023", company: "Amazon", title: "Marketing Specialist", team: "AbeBooks; Growth Team" },
  { year: "2022", company: "Caesar Squeezer", title: "Marketing & Strategy Intern" },
];

export const principles = [
  "Be Ambitious",
  "Work Ethic",
  "People-First",
  "Never Settle",
  "Leadership",
  "Analyze and Execute",
  "Innovation",
  "Ownership",
];

const substack = "https://etsworld.substack.com/";

export const writing = {
  blurb:
    "Peek into my thought process as I document and comment on Product, AI, Startups, Humans, and more.",
  href: substack,
  posts: [
    {
      title: "Hello World",
      excerpt: "How I went from marketing products to building them.",
      category: "Personal",
      date: "Dec 2026",
      slug: "hello-world",
      href: "/writing/hello-world",
      body: [
        "Over the years, I've sharpened my passion for building solutions by building a deep understanding of human problems, strategic thinking, and an affinity for data.",
        "That love for building, paired with a healthy dose of storytelling, led me into Product Management and fuels my journey toward founding something of my own.",
        "I began in growth and brand marketing, where I learned how people think, decide, and emotionally connect with products. Eventually, I realized I didn't just want to market products — I wanted to build them.",
        "Today, I navigate complex projects and design products that enhance people's day-to-day lives and solve real problems. I'm passionate about bridging the gap between ambiguity, strategy, and execution.",
        "When I'm not building, you'll find me scouring for the newest speakeasy and resto, planning my next trip, or spending time with loved ones.",
      ],
    },
    {
      title: "The Product Sense Framework I Use Every Day",
      excerpt:
        "How to develop intuition for what users actually need — not what they say they want. A practical guide to building product sense.",
      category: "Product",
      date: "Nov 2024",
      href: substack,
    },
    {
      title: "Why AI Tools Won't Replace PMs (But Will Change Everything)",
      excerpt:
        "The real impact of AI on product management isn't automation — it's augmentation. Here's how I'm adapting my workflow.",
      category: "AI",
      date: "Oct 2024",
      href: substack,
    },
    { title: "Tear-Down: How Notion Wins Enterprise Without Trying", category: "Strategy", date: "Sep 2024", href: substack },
    { title: "What Winning a Case Competition Taught Me About Product", category: "Learning", date: "Aug 2024", href: substack },
    { title: "Building for Scale: Lessons from My First 10K Users", category: "Growth", date: "Jul 2024", href: substack },
  ] satisfies Post[],
};

export const photos: Photo[] = [
  { src: "/images/about-1.webp", alt: "Case competition team climbing a tree in Auckland", caption: "Case Comp. in Auckland" },
  { src: "/images/about-2.webp", alt: "Family group photo at night in Medan", caption: "Family time in Medan" },
  { src: "/images/about-3.webp", alt: "Ethaniel and a friend at sunset in Siargao", caption: "Siargao Sunsets" },
  { src: "/images/about-4.webp", alt: "Ethaniel receiving the Top Male Grad award at UBC Sauder", caption: "Top Male Grad" },
];

/** The Gallery tab. Add a photo by putting it in public/images/gallery and listing it here. */
const landscape = { width: 1800, height: 1200 };
const film = { width: 1545, height: 1024 };
export const gallery: Photo[] = [
  { src: "/images/gallery/garibaldi-lake.webp", ...film, caption: "Garibaldi Lake", alt: "A turquoise alpine lake below glaciated peaks, seen from a rocky ridge under an overcast sky" },
  { src: "/images/gallery/this-must-be-the-place.webp", ...landscape, caption: "This must be the place", alt: "A mirror selfie of Ethaniel with a camera and a friend, behind red script lettering that reads This must be the Place, on a New York street" },
  { src: "/images/gallery/bridge.webp", width: 1350, height: 1800, caption: "Bridge at golden hour", alt: "A green steel truss bridge spanning a forested valley at sunset, with haze over the trees" },
  { src: "/images/gallery/islands.webp", ...film, caption: "Islands from above", alt: "Forested islands in a calm blue sound seen from a summit, with a ferry crossing between them" },
  { src: "/images/gallery/fire-escapes.webp", ...landscape, caption: "Fire escapes", alt: "Red brick apartment buildings with green and red fire escapes, lit by low sun under a blue sky" },
  { src: "/images/gallery/library.webp", ...landscape, caption: "Among the stacks", alt: "Ethaniel photographing from a walkway among towering suspended bookshelves in a library" },
  { src: "/images/gallery/seaplanes.webp", ...film, caption: "Seaplanes", alt: "A row of white seaplanes docked on calm water in warm light, with a city and mountains behind" },
  { src: "/images/gallery/bell-tower.webp", width: 1200, height: 1800, caption: "Bell tower", alt: "A white church bell tower rising above dark trees against grey storm clouds" },
  { src: "/images/gallery/times-square.webp", ...landscape, caption: "Times Square", alt: "Skyscrapers and bright billboards in Times Square against a clear blue sky" },
  { src: "/images/gallery/snowy-peak.webp", ...film, caption: "Snowy peak", alt: "A jagged snow-streaked mountain peak above hazy forested ridges" },
  { src: "/images/gallery/little-island.webp", ...landscape, caption: "Little Island at dusk", alt: "Little Island's tulip-shaped pillars on the river at dusk, with the Lower Manhattan skyline glowing behind" },
];

export const socials: SocialLink[] = [
  { label: "LinkedIn", href: "https://linkedin.com/in/ethanieltan", icon: "linkedin" },
  { label: "X", href: "https://x.com/ethanielet", icon: "x" },
  { label: "YouTube", href: "https://www.youtube.com/@etan7906", icon: "youtube" },
  { label: "Substack", href: substack, icon: "substack" },
  { label: "Email", href: "mailto:contact.ethanieltan@gmail.com", icon: "mail" },
  {
    label: "Resume",
    href: "https://docs.google.com/document/d/1plIloRmKvyFXcPlqlg5_pi9uVG2aNy7VX74qQS5AdyI/edit?usp=sharing",
    icon: "resume",
  },
];
