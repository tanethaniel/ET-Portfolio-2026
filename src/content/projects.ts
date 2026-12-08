import type { Project } from "@/types/portfolio";

// First imported from the projects table that powers ethaniel.space; edited here since.
export const projects: Project[] = [
  {
    "slug": "spire",
    "title": "Spire",
    "description": "A voice-first daily-reflection app that turns short spoken check-ins, grounded in your calendar, into transcripts, themes, and patterns over time.",
    "type": "App",
    "icon": "mic",
    "topics": [
      "AI",
      "Consumer",
      "Voice",
      "Wellness"
    ],
    "date": "07.26",
    "timeline": "2026",
    "role": "Founder & Product Builder",
    "team": "Solo",
    "tools": "React, Vite PWA, Supabase, OpenAI Whisper, Anthropic Claude, Google Calendar",
    "association": "Solo",
    "link": "https://spire-two.vercel.app",
    "images": [
      "/images/spire-thumb.webp",
      "/images/spire-1.webp",
      "/images/spire-2.webp",
      "/images/spire-3.webp",
      "/images/spire-4.webp",
      "/images/spire-5.webp",
      "/images/spire-6.webp"
    ],
    "stats": [],
    "overview": "Spire is a reflection-based journaling app built on the bet that journaling drop-off is a product problem, not a motivation problem. Instead of a blank page, users open the app, see today's calendar events, tap one, and speak for 30–120 seconds. Spire transcribes the entry, extracts themes, asks one AI-generated follow-up, and tracks patterns (mood, activity tags, streaks) across time.",
    "brief": "About 75% of people who try journaling quit. Three barriers consistently kill the habit: friction (typing feels like work), the blank page (not knowing what to write), and delayed gratification (benefits take weeks to feel).",
    "opportunity": [
      "Voice removes the typing tax and matches how people actually narrate their day.",
      "Calendar context turns \"what should I journal about?\" into a one-tap decision.",
      "Showing themes and one follow-up question immediately makes the habit feel rewarding from day one.",
      "Privacy posture (transcripts stored per-user with RLS, audio discarded after transcription, no model training on entries) is a feature, not fine print."
    ],
    "solution": "A 3-screen PWA: Home (calendar events + prompts), Session (hold-to-record 6-question guided flow with IndexedDB crash recovery), and Result (progressive reveal of transcript, themes, and AI follow-up). A bottom nav adds History and Insights — a streak heatmap plus correlational tips (e.g. \"better moods on gym days\") that unlock after 7 days of entries. An Interpreted vs Log toggle lets users opt out of AI analysis entirely, enforced server-side.",
    "reflections": "Spire reframes journaling as a low-friction, high-feedback daily ritual — under 90 seconds in, themes and patterns out — helping people notice who they're becoming instead of just recording it."
  },
  {
    "slug": "trav",
    "title": "Trav",
    "description": "A taste-driven trip planner that turns the places you save across Instagram, TikTok, and Google Maps into route-optimized, ready-to-go itineraries — discovery the way it actually happens.",
    "type": "App",
    "icon": "plane",
    "topics": [
      "Travel",
      "AI",
      "Consumer"
    ],
    "date": "01.26",
    "timeline": "2026",
    "role": "Product Manager & Builder",
    "team": "Ethaniel Tan, Tamara Nammao",
    "tools": "Claude (planning), Figma Make, Claude Code, Supabase, Vercel, TestFlight",
    "association": null,
    "link": null,
    "images": [
      "/images/trav-collections.webp",
      "/images/trav-itinerary.webp",
      "/images/trav-discovery.webp"
    ],
    "stats": [],
    "overview": "Trav is a trip-planning app built on a single bet: the reason younger travelers abandon trip planning isn't laziness — it's that discovery and planning live in two different worlds. People find places on TikTok and Instagram, save them somewhere, and then never look at them again, defaulting to the same SEO-ranked tourist spots when the trip actually happens. Trav closes that gap. It ingests saves across platforms, scrapes and enriches each spot into a clean, browsable card, and generates a route-optimized itinerary that respects driving times, open hours, and how you actually like to travel.",
    "brief": "Trip planning is still slow, manual, and forces a trade-off. Manual note-based planning gives you personalization but no flexibility — change one stop and you're re-checking every route and opening time by hand. App-assisted planning gives you structure but kills discovery and feels generic. Meanwhile, over 64% of social media users say platforms like Instagram and TikTok inspired their trips — yet none of the tools they plan with bridge how that discovery actually happens. The places you fell in love with on your feed die in a saved folder you never reopen.",
    "opportunity": [
      "Discovery and planning are broken into two disconnected halves. Inspiration lives in social feeds; planning lives in apps that ignore them entirely. Two personas feel this most sharply: the Trip Planner, who takes the lead and burns energy re-optimizing logistics every time the plan shifts, and the Perpetual Saver, who hoards a backlog of places they're too overwhelmed to ever act on — and ends up defaulting to generic recommendations anyway. The opportunity isn't better search. It's making the places you already chose the center of the trip."
    ],
    "solution": "Trav rebuilds planning around your own saves. Save Integration pulls in spots from Google Maps, Instagram, and TikTok. An AI scraper enriches each one — location, category, reviews, hours — and condenses it into a glanceable chip. A bucket-based browsing system organizes saves by intent (hikes, food, views) with fresh recommendations layered beneath. Then AI Trip Generation assembles it all into a list-and-map itinerary that optimizes for transport mode, distance, route, and open/close times — and Trip Export ships it out as a shareable link or native Maps directions. Built solo-and-lean, validated as a prototype before bringing in engineering.",
    "reflections": "Trav reframes trip planning as a product problem, not an effort problem. By treating the saves people already make as the raw material for a trip — rather than starting from a blank search bar — it collapses discovery and planning into one loop. The result is a faster, more personal, more flexible way to turn \"I want to go there someday\" into an itinerary you'll actually follow."
  },
  {
    "slug": "sauder-icc",
    "title": "Sauder International Case Competitions",
    "description": "Competed in 3 International Case Competitions and Spearheading Sauder's ICC Team.",
    "type": "Programs",
    "icon": "trophy",
    "topics": [
      "Strategy",
      "Analysis",
      "Teamwork"
    ],
    "date": "01.25",
    "timeline": "2023 - Present",
    "role": "Team Lead & Competitor",
    "team": "Sauder ICC Team",
    "tools": "PowerPoint, Excel, Figma",
    "association": "Sauder",
    "link": "https://mybcom.sauder.ubc.ca/case-competitions",
    "images": [
      "/images/sauder-icc-thumb.webp",
      "/images/sauder-icc-2.webp",
      "/images/sauder-icc-3.webp",
      "/images/sauder-icc-4.webp"
    ],
    "stats": [
      {
        "label": "Teams",
        "value": "50+"
      },
      {
        "label": "Countries",
        "value": "20+"
      }
    ],
    "overview": "Represented UBC Sauder at international case competitions across New Zealand, Montreal, and Vancouver. Now leading recruitment and training for the next generation of case competitors.",
    "brief": "UBC Sauder lacked a structured program to prepare students for high-stakes international case competitions, resulting in inconsistent performance and missed opportunities for talent development.",
    "opportunity": [
      "Top-performing schools invest heavily in case competition infrastructure.",
      "Students need both technical frameworks and soft skills like presentation delivery.",
      "Cross-functional team dynamics are as important as individual brilliance."
    ],
    "solution": "Built a comprehensive training program including weekly workshops, mock competitions, and mentorship from alumni. Created a talent pipeline through structured recruitment and tiered team development.",
    "reflections": "Established Sauder as a consistent contender at international competitions, with improved placement rates and stronger student engagement in strategic problem-solving."
  },
  {
    "slug": "storytelling-studio",
    "title": "CCBS Storytelling Studio",
    "description": "Climate narrative incubator helping climate founders tell compelling stories that lead to growth.",
    "type": "Case Study",
    "icon": "feather",
    "topics": [
      "Climate",
      "Content",
      "Nonprofit"
    ],
    "date": "04.24",
    "timeline": "Spring 2024",
    "role": "Strategy Lead",
    "team": "CCBS Team",
    "tools": "Figma, Notion",
    "association": "CCBS",
    "link": "https://www.sauder.ubc.ca/climate-centre/storytelling-studio",
    "images": [],
    "stats": [
      {
        "label": "Stories",
        "value": "25+"
      },
      {
        "label": "Reach",
        "value": "10K+"
      }
    ],
    "overview": "Developed narrative frameworks and storytelling workshops for climate founders to communicate their impact more effectively and attract funding.",
    "brief": "Climate startups often struggle to communicate their impact in compelling ways, limiting their ability to attract funding and build audiences.",
    "opportunity": [
      "Technical founders need storytelling frameworks, not just content advice.",
      "Emotional narratives drive engagement better than data alone.",
      "Consistent brand voice builds trust over time."
    ],
    "solution": "Created a storytelling incubator with workshops, 1-on-1 coaching, and narrative templates specifically designed for climate founders.",
    "reflections": "Helped 25+ climate founders craft compelling narratives, resulting in increased media coverage and improved fundraising outcomes."
  },
  {
    "slug": "ubcma-studios",
    "title": "UBCMA Studios",
    "description": "UBCMA Studios is a connector between local brands and high-potential students.",
    "type": "Programs",
    "icon": "handshake",
    "topics": [
      "Marketplace",
      "Sustainability",
      "Supply Chain"
    ],
    "date": "01.23",
    "timeline": "2023 - 2024",
    "role": "Program Director",
    "team": "UBCMA Executive Team",
    "tools": "Notion, Slack, Figma",
    "association": "UBCMA",
    "link": "https://www.ubcma.ca/studios",
    "images": [
      "/images/ubcma-studios-thumb.webp"
    ],
    "stats": [
      {
        "label": "Brands",
        "value": "15+"
      },
      {
        "label": "Students",
        "value": "100+"
      }
    ],
    "overview": "Created a marketplace connecting local Vancouver brands with talented marketing students for real-world project experience and portfolio building.",
    "brief": "Local brands lacked affordable access to marketing talent, while students struggled to gain real-world experience before graduation.",
    "opportunity": [
      "Students learn best through hands-on projects with real stakes.",
      "Small businesses benefit from fresh perspectives and digital-native approaches.",
      "Structured programs reduce friction for both sides."
    ],
    "solution": "Built a two-sided marketplace matching brands with student teams, complete with project scoping, milestone tracking, and quality assurance processes.",
    "reflections": "Connected 15+ local brands with 100+ students, creating a sustainable pipeline of talent development and community impact."
  }
];

