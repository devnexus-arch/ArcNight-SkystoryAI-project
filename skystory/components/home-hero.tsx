"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { UserLocation } from "@/types/space-data";
import LocationInput from "@/components/location-input";
import { Loader2, Stars } from "lucide-react";

const containerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.25,
      delayChildren: 0.1,
    },
  },
};

const textVariants = {
  hidden: { opacity: 0, y: 25 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.8, ease: "easeOut" as const },
  },
};

/**
 * Client-side hero section wrapper. Manages the geolocation inputs, transition screens,
 * staggered fade-ins of headers, and navigation queries to /story.
 */
export default function HomeHero() {
  const router = useRouter();
  const [isTransitioning, setIsTransitioning] = useState(false);

  const handleLocationSet = (location: UserLocation) => {
    setIsTransitioning(true);

    const queryParams = new URLSearchParams({
      lat: location.latitude.toString(),
      lng: location.longitude.toString(),
      city: location.city,
      country: location.country,
    }).toString();

    // Navigate to /story with the location query params
    router.push(`/story?${queryParams}`);
  };

  return (
    <div className="w-full flex flex-col items-center justify-center min-h-[85vh] text-center px-4 relative">
      <AnimatePresence mode="wait">
        {!isTransitioning ? (
          <motion.div
            key="input-view"
            variants={containerVariants}
            initial="hidden"
            animate="show"
            exit={{ opacity: 0, scale: 0.96 }}
            className="flex flex-col items-center max-w-3xl space-y-8"
          >
            {/* Staggered Headers */}
            <motion.div variants={textVariants} className="flex items-center space-x-2 text-space-glow bg-space-blue/20 border border-space-glow/20 px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider">
              <Stars className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Stargazer Dashboard</span>
            </motion.div>

            <motion.h1
              variants={textVariants}
              className="text-4xl sm:text-5xl md:text-6xl font-extrabold font-heading text-space-text tracking-tight leading-[1.1] max-w-2xl animate-text-glow"
            >
              The universe has a story for you tonight.
            </motion.h1>

            <motion.p
              variants={textVariants}
              className="text-lg md:text-xl font-body font-light text-space-muted leading-relaxed max-w-lg"
            >
              Live space data. Personalized to where you are. Right now.
            </motion.p>

            <motion.div variants={textVariants} className="w-full flex justify-center pt-2">
              <LocationInput onLocationSet={handleLocationSet} isLoading={false} />
            </motion.div>
          </motion.div>
        ) : (
          <motion.div
            key="transition-view"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex flex-col items-center justify-center space-y-6"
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
                className="absolute w-16 h-16 rounded-full bg-space-glow/10 border border-space-glow/30"
              />
              <Loader2 className="h-10 w-10 text-space-glow animate-spin" aria-hidden="true" />
            </div>
            <p className="text-xl font-heading text-space-glow font-medium animate-pulse">
              Generating your sky story...
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
