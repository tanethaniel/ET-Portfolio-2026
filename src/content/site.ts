import type { Photo, Place, Post, Role, SocialLink } from "@/types/portfolio";

export const profile = {
  name: "Ethaniel Tan",
  title: "Product Manager & Founder",
  description:
    "Ethaniel Tan is a Product Manager and aspiring founder designing AI-powered products that help people work smarter and live better.",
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
    "I'm a Product Manager and aspiring Founder exploring how AI can shape the future of consumer technology.",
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

/** The Gallery tab. Add a photo by putting it in public/images and listing it here. */
export const gallery: Photo[] = [
  ...photos,
  { src: "/images/sauder-icc-2.webp", alt: "The UBC team on stage holding trophies under a University of British Columbia banner", caption: "On stage for UBC" },
  { src: "/images/sauder-icc-3.webp", alt: "Four team members in suits beside a Sauder Summit Global Case Competition banner", caption: "Sauder Summit" },
  { src: "/images/sauder-icc-4.webp", alt: "A team presenting a case for The Warehouse Group in a lecture hall", caption: "Presenting the case" },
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
