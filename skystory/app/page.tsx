"use client";

import React, { useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { UserLocation } from "@/types/space-data";
import LocationPicker from "@/components/location-picker";
import DateModeToggle from "@/components/date-mode-toggle";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { MapPin, Telescope, BookOpen, Orbit, Moon, Compass, Loader2, Stars } from "lucide-react";

const textVariants = {
  hidden: { opacity: 0, y: 20 },
  show: (delay: number) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.8, delay, ease: "easeOut" as const },
  }),
};

export default function Home() {
  const router = useRouter();
  const [isTransitioning, setIsTransitioning] = useState(false);

  // Local state for configuration
  const [location, setLocation] = useState<UserLocation | null>(null);
  const [mode, setMode] = useState<"live" | "memory">("live");
  const [date, setDate] = useState<Date | null>(null);

  const handleLocationSet = useCallback((loc: UserLocation) => {
    setLocation(prev => {
      if (
        !prev ||
        prev.latitude !== loc.latitude ||
        prev.longitude !== loc.longitude ||
        prev.city !== loc.city ||
        prev.country !== loc.country
      ) {
        return loc;
      }
      return prev;
    });
  }, []);

  const handleGenerate = () => {
    if (!location) return;
    setIsTransitioning(true);

    const params: Record<string, string> = {
      lat: location.latitude.toString(),
      lng: location.longitude.toString(),
      city: location.city,
      country: location.country,
      mode,
    };

    if (mode === "memory" && date) {
      params.date = date.toISOString().split("T")[0];
    }

    const queryParams = new URLSearchParams(params).toString();
    router.push(`/story?${queryParams}`);
  };

  return (
    <div className="w-full min-h-screen bg-[#0a0f1e]/70 text-[#e8eaf6] flex flex-col items-center overflow-x-hidden relative">
      {/* Background glow graphics */}
      <div className="absolute top-0 left-1/4 w-[60vw] h-[60vw] rounded-full bg-[#1e3a5f]/5 blur-[150px] pointer-events-none z-0" />
      <div className="absolute top-[80vh] right-1/4 w-[50vw] h-[50vw] rounded-full bg-[#4fc3f7]/5 blur-[150px] pointer-events-none z-0" />

      {/* SECTION 1: HERO */}
      <section className="w-full min-h-[95vh] flex items-center justify-center py-12 md:py-20 relative z-10">
        <div className="w-full flex flex-col items-center justify-center text-center px-4 relative">
          <AnimatePresence mode="wait">
            {!isTransitioning ? (
              <div className="flex flex-col items-center w-full max-w-5xl space-y-8">
                {/* Staggered Headers */}
                <motion.div
                  variants={textVariants}
                  initial="hidden"
                  animate="show"
                  custom={0.1}
                  className="flex items-center space-x-2 text-[#4fc3f7] bg-[#1e3a5f]/20 border border-[#4fc3f7]/20 px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider"
                >
                  <Stars className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Stargazer Dashboard</span>
                </motion.div>

                <motion.h1
                  variants={textVariants}
                  initial="hidden"
                  animate="show"
                  custom={0.25}
                  className="text-4xl sm:text-5xl md:text-6xl font-extrabold font-heading text-[#e8eaf6] tracking-tight leading-[1.1] max-w-3xl animate-text-glow"
                >
                  The universe has a story for you tonight.
                </motion.h1>

                <motion.p
                  variants={textVariants}
                  initial="hidden"
                  animate="show"
                  custom={0.4}
                  className="text-lg md:text-xl font-body font-light text-[#7986a3] leading-relaxed max-w-lg"
                >
                  Live space data. Personalized to where you are. Right now.
                </motion.p>

                {/* Interactive 3D Location Picker with smooth fade + scale animation */}
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.8, delay: 0.6, ease: "easeOut" }}
                  className="w-full pt-4"
                >
                  <LocationPicker onLocationSet={handleLocationSet} />
                </motion.div>

                {/* Date & Mode Toggle Selector */}
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: 0.7 }}
                  className="w-full max-w-md pt-2"
                >
                  <DateModeToggle
                    mode={mode}
                    date={date}
                    onModeChange={setMode}
                    onDateChange={setDate}
                  />
                </motion.div>

                {/* Action button to generate narrative story */}
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: 0.8 }}
                  className="w-full max-w-md pt-2"
                >
                  <div className="relative group">
                    <Button
                      onClick={handleGenerate}
                      disabled={!location || (mode === "memory" && !date)}
                      title={mode === "memory" && !date ? "Pick a date first" : undefined}
                      className="w-full h-12 bg-[#4fc3f7] text-[#0a0f1e] hover:bg-[#4fc3f7]/80 disabled:bg-[#1e3a5f]/40 disabled:text-[#7986a3] font-bold text-base shadow-[0_0_15px_rgba(79,195,247,0.3)] hover:shadow-[0_0_25px_rgba(79,195,247,0.5)] transition-all duration-300 flex items-center justify-center gap-2 cursor-pointer active:scale-[0.98]"
                    >
                      <Compass className="h-5 w-5" />
                      Generate My Sky Story
                    </Button>
                    
                    {/* Premium visual tooltip helper when disabled */}
                    {mode === "memory" && !date && (
                      <span className="absolute left-1/2 -translate-x-1/2 -top-10 scale-0 transition-all rounded-lg bg-red-950/95 border border-red-500/35 px-3 py-1.5 text-xs text-red-400 group-hover:scale-100 whitespace-nowrap shadow-xl">
                        Pick a date first
                      </span>
                    )}
                  </div>
                </motion.div>
              </div>
            ) : (
              <motion.div
                key="transition-view"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="flex flex-col items-center justify-center space-y-6 py-20"
                aria-live="polite"
              >
                <div className="relative flex items-center justify-center w-20 h-20">
                  <motion.div
                    animate={{
                      scale: [1, 1.3, 1],
                      opacity: [0.3, 0.7, 0.3],
                    }}
                    transition={{
                      duration: 2,
                      repeat: Infinity,
                      ease: "easeInOut",
                    }}
                    className="absolute w-16 h-16 rounded-full bg-[#4fc3f7]/10 border border-[#4fc3f7]/30"
                  />
                  <Loader2 className="h-10 w-10 text-[#4fc3f7] animate-spin" aria-hidden="true" />
                </div>
                <p className="text-xl font-heading text-[#4fc3f7] font-medium animate-pulse">
                  Generating your sky story...
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </section>

      {/* GRADIENT SEPARATOR */}
      <div className="w-full max-w-5xl h-[1.5px] bg-gradient-to-r from-transparent via-[#1e3a5f] to-transparent opacity-80 relative z-10" aria-hidden="true" />

      {/* SECTION 2: LIVE TEASE */}
      <section className="w-full max-w-5xl px-6 py-24 relative z-10">
        <div className="text-center space-y-3 mb-16">
          <h2 className="text-3xl font-bold font-heading text-[#e8eaf6]">
            Celestial Telemetry
          </h2>
          <p className="text-[#7986a3] font-body font-light max-w-md mx-auto">
            Stargazing metrics that govern the orbital dance of our solar system tonight.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Card 1: ISS Speed */}
          <Card className="bg-[#0d1b2a]/55 border border-[#1e3a5f]/40 shadow-lg rounded-2xl backdrop-blur-sm relative group overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-transparent via-[#4fc3f7]/20 to-transparent" />
            <CardHeader className="pb-2">
              <div className="flex justify-between items-center">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#7986a3] font-heading">
                  Velocity
                </span>
                <span className="relative flex h-2 w-2" aria-hidden="true">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-blue-400"></span>
                </span>
              </div>
              <CardTitle className="text-2xl font-bold font-heading text-[#4fc3f7] mt-2 flex items-center gap-2">
                <Orbit className="h-5 w-5 text-blue-400/80 animate-spin-slow" aria-hidden="true" />
                27,600 km/h
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm font-body text-[#7986a3] leading-relaxed font-light">
                Average cruising speed of the ISS as it orbits 400km above Earth every 90 minutes.
              </p>
            </CardContent>
          </Card>

          {/* Card 2: Distance to Moon */}
          <Card className="bg-[#0d1b2a]/55 border border-[#1e3a5f]/40 shadow-lg rounded-2xl backdrop-blur-sm relative group overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-transparent via-[#4fc3f7]/20 to-transparent" />
            <CardHeader className="pb-2">
              <div className="flex justify-between items-center">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#7986a3] font-heading">
                  Distance
                </span>
                <span className="relative flex h-2 w-2" aria-hidden="true">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-yellow-300 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-yellow-300"></span>
                </span>
              </div>
              <CardTitle className="text-2xl font-bold font-heading text-[#4fc3f7] mt-2 flex items-center gap-2">
                <Moon className="h-5 w-5 text-yellow-300/80 animate-pulse" aria-hidden="true" />
                384,400 km
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm font-body text-[#7986a3] leading-relaxed font-light">
                The average spatial void between Earth and our tidal companion, the Moon.
              </p>
            </CardContent>
          </Card>

          {/* Card 3: Stars in the Milky Way */}
          <Card className="bg-[#0d1b2a]/55 border border-[#1e3a5f]/40 shadow-lg rounded-2xl backdrop-blur-sm relative group overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-transparent via-[#4fc3f7]/20 to-transparent" />
            <CardHeader className="pb-2">
              <div className="flex justify-between items-center">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#7986a3] font-heading">
                  Universe Scale
                </span>
                <span className="relative flex h-2 w-2" aria-hidden="true">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#4fc3f7] opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-[#4fc3f7]"></span>
                </span>
              </div>
              <CardTitle className="text-2xl font-bold font-heading text-[#4fc3f7] mt-2 flex items-center gap-2">
                <Compass className="h-5 w-5 text-[#4fc3f7]/85" aria-hidden="true" />
                ~200 billion
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm font-body text-[#7986a3] leading-relaxed font-light">
                Total count of glowing solar furnaces clustered within our local barred spiral galaxy.
              </p>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* SECTION 3: HOW IT WORKS */}
      <section className="w-full max-w-5xl px-6 py-24 border-t border-[#1e3a5f]/20 relative z-10">
        <div className="text-center space-y-3 mb-16">
          <h2 className="text-3xl font-bold font-heading text-[#e8eaf6]">
            How It Works
          </h2>
          <p className="text-[#7986a3] font-body font-light max-w-md mx-auto">
            Translating mathematical cosmos patterns into human-readable night stories.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-12 text-center">
          {/* Step 1: Share location */}
          <div className="space-y-4 flex flex-col items-center">
            <div className="w-16 h-16 rounded-full bg-[#1e3a5f]/20 border border-[#4fc3f7]/20 flex items-center justify-center text-[#4fc3f7] shadow-md shadow-[#1e3a5f]/10">
              <MapPin className="h-6 w-6" aria-hidden="true" />
            </div>
            <h3 className="text-xl font-bold font-heading text-[#e8eaf6]">
              1. Share your location
            </h3>
            <p className="text-sm font-body text-[#7986a3] leading-relaxed font-light max-w-xs">
              Allow browser geolocating or type in your city manually to locate your direct view field of the sky.
            </p>
          </div>

          {/* Step 2: We read the sky */}
          <div className="space-y-4 flex flex-col items-center">
            <div className="w-16 h-16 rounded-full bg-[#1e3a5f]/20 border border-[#4fc3f7]/20 flex items-center justify-center text-[#4fc3f7] shadow-md shadow-[#1e3a5f]/10">
              <Telescope className="h-6 w-6" aria-hidden="true" />
            </div>
            <h3 className="text-xl font-bold font-heading text-[#e8eaf6]">
              2. We read the sky
            </h3>
            <p className="text-sm font-body text-[#7986a3] leading-relaxed font-light max-w-xs">
              Our scripts query NASA orbital files, moon calendars, solar storms, and the ISS flight tracker.
            </p>
          </div>

          {/* Step 3: You get your story */}
          <div className="space-y-4 flex flex-col items-center">
            <div className="w-16 h-16 rounded-full bg-[#1e3a5f]/20 border border-[#4fc3f7]/20 flex items-center justify-center text-[#4fc3f7] shadow-md shadow-[#1e3a5f]/10">
              <BookOpen className="h-6 w-6" aria-hidden="true" />
            </div>
            <h3 className="text-xl font-bold font-heading text-[#e8eaf6]">
              3. You get your story
            </h3>
            <p className="text-sm font-body text-[#7986a3] leading-relaxed font-light max-w-xs">
              Our Gemini translation layers turn numeric variables into an emotional, educational chronicle of your sky.
            </p>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="w-full border-t border-[#1e3a5f]/25 py-8 text-center text-xs text-[#7986a3] font-body font-light mt-auto">
        SkyStory AI &middot; ArcNight 2026 &middot; Built with &hearts; and data from NASA, NOAA &amp; OpenStreetMap
      </footer>
    </div>
  );
}
