"use client";

import React from "react";
import { SpaceData, UserLocation } from "@/types/space-data";
import { motion } from "framer-motion";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Clock } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { useMotionPreference } from "@/lib/motion-context";

interface CosmicRewindProps {
  spaceData?: SpaceData;
  location?: UserLocation;
  isLoading?: boolean;
}

interface TimelineItem {
  id: string;
  title: string;
  description: string;
  dotColor: string; // Tailwind dot background color
  glowColor: string; // Tailwind glow shadow color
}

/**
 * Renders a vertical, color-coded timeline representing cosmic telemetry readings
 * relative to the user's stargazing position.
 */
export default function CosmicRewind({ spaceData, location, isLoading }: CosmicRewindProps) {
  const { reduceMotion } = useMotionPreference();

  if (isLoading || !spaceData || !location) {
    return (
      <div className="w-full max-w-2xl">
        <Card className="bg-space-navy/80 border border-space-blue/50 shadow-[0_0_30px_rgba(79,195,247,0.15),inset_0_0_20px_rgba(30,58,95,0.3)] rounded-2xl backdrop-blur-md overflow-hidden">
          <CardHeader className="border-b border-space-blue/30 p-4 md:p-6">
            <div className="flex items-center space-x-3">
              <Skeleton className="h-5 w-5 rounded-full bg-space-blue/50" />
              <Skeleton className="h-6 w-40 bg-space-blue/50" />
            </div>
          </CardHeader>
          
          <CardContent className="p-4 md:p-6 pl-6 pr-6">
            <div className="relative border-l border-space-blue/30 ml-4 pl-8 space-y-8 py-2">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="relative space-y-2">
                  <span className="absolute -left-[39px] top-1.5 w-3.5 h-3.5 rounded-full bg-space-blue border border-space-navy z-10 animate-pulse" />
                  <Skeleton className="h-5 w-36 bg-space-blue/50" />
                  <Skeleton className="h-4 w-[90%] bg-space-blue/50" />
                  <Skeleton className="h-4 w-[75%] bg-space-blue/50" />
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  const isMemory = spaceData.mode === "memory";
  const timelineItems: TimelineItem[] = [];

  // 1. ISS Tracking Item (Omitted entirely in memory mode)
  if (spaceData.iss && !isMemory) {
    timelineItems.push({
      id: "iss",
      title: "ISS Crossing",
      description: `The ISS crossed above ${location.city || "your location"} at ${Math.round(
        spaceData.iss.velocity
      ).toLocaleString()} km/h, hovering ${Math.round(spaceData.iss.altitude)} km overhead.`,
      dotColor: "bg-blue-400",
      glowColor: "shadow-[0_0_8px_rgba(96,165,250,0.8)]",
    });
  }

  // 2. Moon Phase Item
  if (spaceData.moon) {
    timelineItems.push({
      id: "moon",
      title: "Lunar Status",
      description: isMemory
        ? `On that night, the ${spaceData.moon.phase} moon was ${spaceData.moon.illumination}% illuminated and ${spaceData.moon.age} days old.`
        : `Tonight's ${spaceData.moon.phase} moon is ${spaceData.moon.illumination}% illuminated and ${spaceData.moon.age} days old.`,
      dotColor: "bg-yellow-300",
      glowColor: "shadow-[0_0_8px_rgba(253,224,71,0.8)]",
    });
  }

  // 3. Near-Earth Objects Items
  if (Array.isArray(spaceData.nearEarthObjects)) {
    spaceData.nearEarthObjects.forEach((neo, index) => {
      timelineItems.push({
        id: `neo-${index}`,
        title: `Near-Earth Object: ${neo.name}`,
        description: isMemory
          ? `${neo.name} passed Earth at a safe miss distance of ${neo.missDistanceKm.toLocaleString()} km, estimating ${neo.diameterMaxKm} km in max diameter.`
          : `${neo.name} passes Earth at a safe miss distance of ${neo.missDistanceKm.toLocaleString()} km, estimating ${neo.diameterMaxKm} km in max diameter.`,
        dotColor: "bg-red-500",
        glowColor: "shadow-[0_0_8px_rgba(239,68,68,0.8)]",
      });
    });
  }

  // 4. Solar Activity Item (Omitted if solar activity is null/memory mode skips it)
  if (spaceData.solar) {
    timelineItems.push({
      id: "solar",
      title: "Solar Activity",
      description: isMemory
        ? `Solar activity was ${spaceData.solar.activity} on that day, with planetary Kp-index readings stabilizing at ${spaceData.solar.kpIndex}.`
        : `Solar activity is ${spaceData.solar.activity} tonight, with planetary Kp-index readings stabilizing at ${spaceData.solar.kpIndex}.`,
      dotColor: "bg-orange-500",
      glowColor: "shadow-[0_0_8px_rgba(249,115,22,0.8)]",
    });
  }

  // 5. Sunrise Forecast Item
  if (spaceData.sunriseUtc) {
    let formattedSunrise = spaceData.sunriseUtc;
    try {
      if (spaceData.sunriseUtc !== "Unknown") {
        formattedSunrise = new Date(spaceData.sunriseUtc).toLocaleTimeString(undefined, {
          hour: "2-digit",
          minute: "2-digit",
          timeZone: "UTC",
        }) + " UTC";
      }
    } catch {
      formattedSunrise = spaceData.sunriseUtc;
    }

    timelineItems.push({
      id: "sunrise",
      title: isMemory ? "Sunrise Next Morning" : "Sunrise Tomorrow",
      description: isMemory
        ? `The sun rose at ${formattedSunrise}.`
        : `The sun rises at ${formattedSunrise}.`,
      dotColor: "bg-white",
      glowColor: "shadow-[0_0_8px_rgba(255,255,255,0.8)]",
    });
  }

  // Container animation variants for staggered timeline rendering
  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: reduceMotion ? 0 : 0.12,
        delayChildren: reduceMotion ? 0 : 0.2,
      },
    },
  };

  // Item animation variants for individual event reveal
  const itemVariants = reduceMotion
    ? {
        hidden: { opacity: 0 },
        show: { opacity: 1, transition: { duration: 0.1 } },
      }
    : {
        hidden: { y: 15, opacity: 0 },
        show: {
          y: 0,
          opacity: 1,
          transition: {
            type: "spring" as const,
            stiffness: 90,
            damping: 14,
          },
        },
      };

  return (
    <motion.div
      initial={{ opacity: 0, y: reduceMotion ? 0 : 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={reduceMotion ? { duration: 0.2 } : { duration: 0.6, delay: 0.3, ease: "easeOut" }}
      whileHover={reduceMotion ? {} : { scale: 1.005 }}
      className="w-full max-w-2xl group"
    >
      <Card className="bg-space-navy/80 border border-space-blue/50 shadow-[0_0_30px_rgba(79,195,247,0.15),inset_0_0_20px_rgba(30,58,95,0.3)] rounded-2xl backdrop-blur-md overflow-hidden transition-all duration-300 group-hover:shadow-[0_0_35px_rgba(79,195,247,0.25),inset_0_0_20px_rgba(30,58,95,0.35)] group-hover:border-space-glow/40">
        <CardHeader className="border-b border-space-blue/30 p-4 md:p-6">
          <div className="flex items-center space-x-3">
            <Clock className="h-5 w-5 text-space-glow" aria-hidden="true" />
            <CardTitle className="text-2xl font-bold tracking-tight text-space-text font-heading">
              Cosmic Rewind
            </CardTitle>
          </div>
        </CardHeader>
        
        <CardContent className="p-4 md:p-6 pl-6 pr-6">
          {timelineItems.length > 0 ? (
            <motion.div
              variants={containerVariants}
              initial="hidden"
              animate="show"
              className="relative border-l border-space-blue/30 ml-4 pl-8 space-y-8 py-2"
            >
              {timelineItems.map((item) => (
                <motion.div key={item.id} variants={itemVariants} className="relative">
                  {/* Timeline dot alignment on the border-l line */}
                  <span
                    className={`absolute -left-[39px] top-1.5 w-3.5 h-3.5 rounded-full ${item.dotColor} ${item.glowColor} border border-space-navy z-10 ${reduceMotion ? "" : "animate-pulse-dot"}`}
                    aria-hidden="true"
                  />
                  
                  {/* Event Details */}
                  <div className="space-y-1">
                    <h4 className="text-base font-semibold text-space-glow font-heading">
                      {item.title}
                    </h4>
                    <p className="text-base font-body text-space-text/80 leading-relaxed font-light">
                      {item.description}
                    </p>
                  </div>
                </motion.div>
              ))}
            </motion.div>
          ) : (
            <div className="text-center py-6 text-space-muted font-body">
              No astronomical events compiled for this location today.
            </div>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
}
