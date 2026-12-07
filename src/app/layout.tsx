import type { Metadata, Viewport } from "next";
import { Inter, Syne } from "next/font/google";
import { BinaryFieldBackground } from "@/components/portfolio/binary-field-background";
import { profile } from "@/content/site";
import "./globals.css";

const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });
const syne = Syne({ variable: "--font-syne", subsets: ["latin"], weight: ["500", "600", "700"] });

export const metadata: Metadata = {
  title: { default: `${profile.name} — ${profile.title}`, template: `%s — ${profile.name}` },
  description: profile.description,
  authors: [{ name: profile.name }],
  icons: { icon: "/favicon.png" },
  openGraph: {
    title: `${profile.name} — ${profile.title}`,
    description: "Product Manager and aspiring founder designing AI-powered products.",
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
    <html lang="en" data-theme="light" className={`${inter.variable} ${syne.variable} antialiased`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: layoutScript }} />
      </head>
      <body className="min-h-dvh bg-background text-foreground">
        <BinaryFieldBackground />
        {children}
      </body>
    </html>
  );
}
