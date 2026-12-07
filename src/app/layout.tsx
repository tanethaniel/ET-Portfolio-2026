import type { Metadata, Viewport } from "next";
import { Be_Vietnam_Pro } from "next/font/google";
import { BinaryFieldBackground } from "@/components/portfolio/binary-field-background";
import { LayoutMorphOverlay } from "@/components/portfolio/layout-morph-overlay";
import { profile } from "@/content/site";
import "./globals.css";

const inter = Be_Vietnam_Pro({ variable: "--font-inter", subsets: ["latin"], weight: ["400", "500", "600", "700"] });

export const metadata: Metadata = {
  title: { default: `${profile.name} — ${profile.title}`, template: `%s — ${profile.name}` },
  description: profile.description,
  authors: [{ name: profile.name }],
  icons: { icon: "/favicon.png" },
  openGraph: {
    title: `${profile.name} — ${profile.title}`,
    description: "Product builder and storyteller designing AI-powered products.",
    type: "website",
  },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = {
  themeColor: "#f9f8f6",
  colorScheme: "light",
};

// Restores the visitor's split or stacked choice before paint, so the layout doesn't jump.
const layoutScript = `try{if(localStorage.getItem("layout")==="stacked")document.documentElement.dataset.layout="stacked"}catch(e){}`;

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" data-theme="light" className={`${inter.variable} antialiased`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: layoutScript }} />
      </head>
      <body className="min-h-dvh bg-background text-foreground">
        <BinaryFieldBackground />
        <LayoutMorphOverlay />
        {children}
      </body>
    </html>
  );
}
