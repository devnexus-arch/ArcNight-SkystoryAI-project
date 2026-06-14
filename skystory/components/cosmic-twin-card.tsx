"use client";

import React, { useEffect, useState } from "react";
import { UserLocation } from "@/types/space-data";
import { findCosmicTwin, WorldCity } from "@/lib/cosmic-twin";
import { Globe2 } from "lucide-react";
import { motion } from "framer-motion";
import { useMotionPreference } from "@/lib/motion-context";

interface CosmicTwinCardProps {
  userLocation: UserLocation;
  localHour: number;
}

export default function CosmicTwinCard({ userLocation, localHour }: CosmicTwinCardProps) {
  const { reduceMotion } = useMotionPreference();
  const [twin, setTwin] = useState<WorldCity | null>(null);

  useEffect(() => {
    const matchedTwin = findCosmicTwin(userLocation.longitude, localHour);
    setTwin(matchedTwin);
  }, [userLocation.longitude, localHour]);

  if (!twin) {
    return null;
  }

  // Nighttime is defined as roughly 7 PM (19) to 6 AM (6)
  const isNight = localHour >= 19 || localHour < 6;
  const timeOfDayStr = isNight ? "nighttime" : "daytime";

  return (
    <motion.div
      initial={{ opacity: 0, y: reduceMotion ? 0 : 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={reduceMotion ? { duration: 0.1 } : { duration: 0.5, delay: 0.4, ease: "easeOut" }}
      className="w-full max-w-2xl bg-space-navy/40 border border-space-blue/30 rounded-xl p-4 backdrop-blur-sm shadow-[0_0_15px_rgba(79,195,247,0.05)] flex items-center gap-3 transition-colors duration-300 hover:border-space-blue/50"
    >
      <Globe2 className={`h-5 w-5 text-space-glow shrink-0 ${reduceMotion ? "" : "animate-pulse"}`} aria-hidden="true" />
      <p className="text-xs text-space-muted font-body font-light leading-relaxed">
        Right now, it&apos;s also <span className="text-space-text font-normal">{timeOfDayStr}</span> in{" "}
        <span className="text-space-glow font-normal">{twin.city}, {twin.country}</span> — someone there might be looking up at the same kind of sky.
      </p>
    </motion.div>
  );
}
