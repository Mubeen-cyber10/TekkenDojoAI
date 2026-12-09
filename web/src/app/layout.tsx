import type { Metadata, Viewport } from "next";
import { Anton, Barlow, Barlow_Condensed } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import CustomCursor from "@/components/CustomCursor";
import Providers from "@/components/Providers";

const anton = Anton({ weight: "400", subsets: ["latin"], variable: "--font-anton", display: "swap" });
const barlow = Barlow({ weight: ["400", "500", "600", "700"], subsets: ["latin"], variable: "--font-barlow", display: "swap" });
const barlowCond = Barlow_Condensed({ weight: ["500", "600", "700"], subsets: ["latin"], variable: "--font-barlow-cond", display: "swap" });

export const metadata: Metadata = {
  title: { default: "Tekken Dojo AI | Esports Analytics & Coaching", template: "%s | Tekken Dojo AI" },
  description: "Tekken esports analytics and coaching from professional match footage: patterns, counter-strategy, game plans and character recommendations.",
  robots: { index: true, follow: true },
};
export const viewport: Viewport = { themeColor: "#0b0a0a", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${anton.variable} ${barlow.variable} ${barlowCond.variable}`}>
      <body>
        <a href="#main" className="skip-link btn btn-primary">Skip to content</a>
        <Providers>
          <Navbar />
          <main id="main" className="min-h-[70vh]">{children}</main>
          <Footer />
        </Providers>
        <CustomCursor />
      </body>
    </html>
  );
}
