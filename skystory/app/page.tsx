import React from "react";
import HomeHero from "@/components/home-hero";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { MapPin, Telescope, BookOpen, Orbit, Moon, Compass } from "lucide-react";

/**
 * Main landing page for SkyStory AI. Renders the interactive Hero client component
 * alongside static information sections.
 */
export default function Home() {
  return (
    <div className="w-full min-h-screen bg-space-dark/70 text-space-text flex flex-col items-center overflow-x-hidden relative">
      {/* Background glow graphics */}
      <div className="absolute top-0 left-1/4 w-[60vw] h-[60vw] rounded-full bg-space-blue/5 blur-[150px] pointer-events-none z-0" />
      <div className="absolute top-[80vh] right-1/4 w-[50vw] h-[50vw] rounded-full bg-space-glow/5 blur-[150px] pointer-events-none z-0" />

      {/* SECTION 1: HERO */}
      <section className="w-full min-h-screen flex items-center justify-center relative z-10">
        <HomeHero />
      </section>

      {/* GRADIENT SEPARATOR */}
      <div className="w-full max-w-5xl h-[1.5px] bg-gradient-to-r from-transparent via-space-blue to-transparent opacity-80 relative z-10" aria-hidden="true" />

      {/* SECTION 2: LIVE TEASE */}
      <section className="w-full max-w-5xl px-6 py-24 relative z-10">
        <div className="text-center space-y-3 mb-16">
          <h2 className="text-3xl font-bold font-heading text-space-text">
            Celestial Telemetry
          </h2>
          <p className="text-space-muted font-body font-light max-w-md mx-auto">
            Stargazing metrics that govern the orbital dance of our solar system tonight.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Card 1: ISS Speed */}
          <Card className="bg-space-navy/55 border border-space-blue/40 shadow-lg rounded-2xl backdrop-blur-sm relative group overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-transparent via-space-glow/20 to-transparent" />
            <CardHeader className="pb-2">
              <div className="flex justify-between items-center">
                <span className="text-xs font-semibold uppercase tracking-wider text-space-muted font-heading">
                  Velocity
                </span>
                <span className="relative flex h-2 w-2" aria-hidden="true">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-blue-400"></span>
                </span>
              </div>
              <CardTitle className="text-2xl font-bold font-heading text-space-glow mt-2 flex items-center gap-2">
                <Orbit className="h-5 w-5 text-blue-400/80 animate-spin-slow" aria-hidden="true" />
                27,600 km/h
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm font-body text-space-muted leading-relaxed font-light">
                Average cruising speed of the ISS as it orbits 400km above Earth every 90 minutes.
              </p>
            </CardContent>
          </Card>

          {/* Card 2: Distance to Moon */}
          <Card className="bg-space-navy/55 border border-space-blue/40 shadow-lg rounded-2xl backdrop-blur-sm relative group overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-transparent via-space-glow/20 to-transparent" />
            <CardHeader className="pb-2">
              <div className="flex justify-between items-center">
                <span className="text-xs font-semibold uppercase tracking-wider text-space-muted font-heading">
                  Distance
                </span>
                <span className="relative flex h-2 w-2" aria-hidden="true">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-yellow-300 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-yellow-300"></span>
                </span>
              </div>
              <CardTitle className="text-2xl font-bold font-heading text-space-glow mt-2 flex items-center gap-2">
                <Moon className="h-5 w-5 text-yellow-300/80 animate-pulse" aria-hidden="true" />
                384,400 km
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm font-body text-space-muted leading-relaxed font-light">
                The average spatial void between Earth and our tidal companion, the Moon.
              </p>
            </CardContent>
          </Card>

          {/* Card 3: Stars in the Milky Way */}
          <Card className="bg-space-navy/55 border border-space-blue/40 shadow-lg rounded-2xl backdrop-blur-sm relative group overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-transparent via-space-glow/20 to-transparent" />
            <CardHeader className="pb-2">
              <div className="flex justify-between items-center">
                <span className="text-xs font-semibold uppercase tracking-wider text-space-muted font-heading">
                  Universe Scale
                </span>
                <span className="relative flex h-2 w-2" aria-hidden="true">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-space-glow opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-space-glow"></span>
                </span>
              </div>
              <CardTitle className="text-2xl font-bold font-heading text-space-glow mt-2 flex items-center gap-2">
                <Compass className="h-5 w-5 text-space-glow/85" aria-hidden="true" />
                ~200 billion
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm font-body text-space-muted leading-relaxed font-light">
                Total count of glowing solar furnaces clustered within our local barred spiral galaxy.
              </p>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* SECTION 3: HOW IT WORKS */}
      <section className="w-full max-w-5xl px-6 py-24 border-t border-space-blue/20 relative z-10">
        <div className="text-center space-y-3 mb-16">
          <h2 className="text-3xl font-bold font-heading text-space-text">
            How It Works
          </h2>
          <p className="text-space-muted font-body font-light max-w-md mx-auto">
            Translating mathematical cosmos patterns into human-readable night stories.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-12 text-center">
          {/* Step 1: Share location */}
          <div className="space-y-4 flex flex-col items-center">
            <div className="w-16 h-16 rounded-full bg-space-blue/20 border border-space-glow/20 flex items-center justify-center text-space-glow shadow-md shadow-space-blue/10">
              <MapPin className="h-6 w-6" aria-hidden="true" />
            </div>
            <h3 className="text-xl font-bold font-heading text-space-text">
              1. Share your location
            </h3>
            <p className="text-sm font-body text-space-muted leading-relaxed font-light max-w-xs">
              Allow browser geolocating or type in your city manually to locate your direct view field of the sky.
            </p>
          </div>

          {/* Step 2: We read the sky */}
          <div className="space-y-4 flex flex-col items-center">
            <div className="w-16 h-16 rounded-full bg-space-blue/20 border border-space-glow/20 flex items-center justify-center text-space-glow shadow-md shadow-space-blue/10">
              <Telescope className="h-6 w-6" aria-hidden="true" />
            </div>
            <h3 className="text-xl font-bold font-heading text-space-text">
              2. We read the sky
            </h3>
            <p className="text-sm font-body text-space-muted leading-relaxed font-light max-w-xs">
              Our scripts query NASA orbital files, moon calendars, solar storms, and the ISS flight tracker.
            </p>
          </div>

          {/* Step 3: You get your story */}
          <div className="space-y-4 flex flex-col items-center">
            <div className="w-16 h-16 rounded-full bg-space-blue/20 border border-space-glow/20 flex items-center justify-center text-space-glow shadow-md shadow-space-blue/10">
              <BookOpen className="h-6 w-6" aria-hidden="true" />
            </div>
            <h3 className="text-xl font-bold font-heading text-space-text">
              3. You get your story
            </h3>
            <p className="text-sm font-body text-space-muted leading-relaxed font-light max-w-xs">
              Our Gemini translation layers turn numeric variables into an emotional, educational chronicle of your sky.
            </p>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="w-full border-t border-space-blue/25 py-8 text-center text-xs text-space-muted font-body font-light mt-auto">
        SkyStory AI &middot; ArcNight 2026 &middot; Built with &hearts; and data from NASA, NOAA &amp; OpenStreetMap
      </footer>
    </div>
  );
}
