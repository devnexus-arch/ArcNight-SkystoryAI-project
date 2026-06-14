import type { Metadata } from "next";
import { Inter, Space_Grotesk } from "next/font/google";
import SolarSystemBackground from "@/components/solar-system-background";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
});

export const viewport = {
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  title: "SkyStory AI — The universe has a story for you tonight",
  description:
    "Real-time astronomical data converted into personalized stories about what's happening above you right now.",
  openGraph: {
    title: "SkyStory AI — The universe has a story for you tonight",
    description:
      "Real-time astronomical data converted into personalized stories about what's happening above you right now.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} ${spaceGrotesk.variable}`}>
      <body className="bg-space-dark text-space-text font-sans min-h-screen antialiased">
        <SolarSystemBackground />
        <div className="relative z-10">{children}</div>
      </body>
    </html>
  );
}
