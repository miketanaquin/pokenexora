import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { Header, Footer } from "@/components/layout/header";
import { Providers } from "@/components/layout/providers";
const origin = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
const inter = localFont({
  src: "../../node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2",
  weight: "100 900",
  variable: "--font-inter",
  display: "swap",
});
const space = localFont({
  src: "../../node_modules/@fontsource-variable/space-grotesk/files/space-grotesk-latin-wght-normal.woff2",
  weight: "300 700",
  variable: "--font-space",
  display: "swap",
});
const mono = localFont({
  src: "../../node_modules/@fontsource-variable/jetbrains-mono/files/jetbrains-mono-latin-wght-normal.woff2",
  weight: "100 800",
  variable: "--font-mono",
  display: "swap",
  preload: false,
});
export const metadata: Metadata = {
  metadataBase: new URL(origin),
  title: {
    default: "PokéNexora — Discover. Explore. Evolve.",
    template: "%s | PokéNexora",
  },
  description:
    "Your gateway to the extraordinary world of Pokémon. Explore the Pokédex, compare stats, and build your team.",
  openGraph: {
    type: "website",
    siteName: "PokéNexora",
    title: "PokéNexora — Discover. Explore. Evolve.",
    description: "Explore Pokémon, compare stats, and build your team.",
  },
  twitter: { card: "summary_large_image" },
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={[inter.variable, space.variable, mono.variable].join(" ")}
    >
      <body>
        <Providers>
          <a className="skip" href="#content">
            Skip to content
          </a>
          <Header />
          <main id="content" tabIndex={-1}>
            {children}
          </main>
          <Footer />
        </Providers>
      </body>
    </html>
  );
}
