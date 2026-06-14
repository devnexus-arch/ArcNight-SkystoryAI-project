"use client";

import React from "react";
import { SkyStory, UserLocation, SpaceData } from "@/types/space-data";
import { motion } from "framer-motion";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Compass } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { getSkyMood } from "@/lib/sky-mood";
import { useMotionPreference } from "@/lib/motion-context";

interface SkyStoryCardProps {
  story?: SkyStory;
  location?: UserLocation;
  spaceData?: SpaceData | null;
  isLoading?: boolean;
}

/**
 * Renders the primary AI narrative SkyStory in a card.
 * Uses Framer Motion to animate entry when the component mounts.
 */
export default function SkyStoryCard({ story, location, spaceData, isLoading }: SkyStoryCardProps) {
  const { reduceMotion } = useMotionPreference();

  if (isLoading || !story || !location) {
    return (
      <div className="w-full max-w-2xl">
        <Card className="bg-space-navy/90 border border-space-blue/50 shadow-[0_0_30px_rgba(79,195,247,0.15),inset_0_0_20px_rgba(30,58,95,0.3)] rounded-2xl backdrop-blur-md overflow-hidden">
          <CardHeader className="border-b border-space-blue/30 p-4 md:p-6 pb-4 md:pb-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3 w-1/2">
                <Skeleton className="h-3 w-3 rounded-full bg-space-blue/50" />
                <Skeleton className="h-6 w-32 bg-space-blue/50" />
              </div>
              <Skeleton className="h-5 w-5 rounded-full bg-space-blue/50 animate-pulse" />
            </div>
            <Skeleton className="h-4 w-48 mt-2 bg-space-blue/50" />
          </CardHeader>
          
          <CardContent className="p-4 md:p-6 pt-6 space-y-3">
            <Skeleton className="h-4 w-full bg-space-blue/50" />
            <Skeleton className="h-4 w-[96%] bg-space-blue/50" />
            <Skeleton className="h-4 w-[98%] bg-space-blue/50" />
            <Skeleton className="h-4 w-[93%] bg-space-blue/50" />
            <Skeleton className="h-4 w-[95%] bg-space-blue/50" />
            <Skeleton className="h-4 w-[75%] bg-space-blue/50" />
          </CardContent>
        </Card>
      </div>
    );
  }

  // Format the generation date/time nicely for display
  const formattedDateTime = new Date(story.generatedAt).toLocaleString(undefined, {
    dateStyle: "long",
    timeStyle: "short",
  });

  // Calculate sky mood if spaceData is available
  const mood = spaceData ? getSkyMood(spaceData) : null;

  return (
    <motion.div
      initial={{ opacity: 0, y: reduceMotion ? 0 : 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={reduceMotion ? { duration: 0.1 } : { duration: 0.6, ease: "easeOut" }}
      whileHover={reduceMotion ? {} : { scale: 1.005 }}
      className="w-full max-w-2xl group"
    >
      <Card className="bg-space-navy/90 border border-space-blue/50 shadow-[0_0_30px_rgba(79,195,247,0.15),inset_0_0_20px_rgba(30,58,95,0.3)] rounded-2xl backdrop-blur-md overflow-hidden transition-all duration-300 group-hover:shadow-[0_0_35px_rgba(79,195,247,0.25),inset_0_0_20px_rgba(30,58,95,0.35)] group-hover:border-space-glow/40">
        <CardHeader className="border-b border-space-blue/30 p-4 md:p-6 pb-4 md:pb-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3 flex-wrap gap-2">
              {/* Pulse glowing indicator dot */}
              <span className="relative flex h-3 w-3 shrink-0" aria-hidden="true">
                {!reduceMotion && (
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-space-glow opacity-75"></span>
                )}
                <span className="relative inline-flex rounded-full h-3 w-3 bg-space-glow"></span>
              </span>
              <CardTitle className="text-2xl font-bold tracking-tight text-space-text font-heading">
                Your Sky Story
              </CardTitle>
              {mood && (
                <motion.div
                  initial={reduceMotion ? { opacity: 0 } : { scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={reduceMotion ? { duration: 0.1 } : { type: "spring", stiffness: 300, damping: 15 }}
                  className="inline-flex items-center gap-1 px-3 py-1 bg-space-blue rounded-full text-space-glow text-[12px] font-semibold font-body shadow-[0_0_10px_rgba(79,195,247,0.15)]"
                >
                  <span>{mood.emoji}</span>
                  <span>{mood.label}</span>
                </motion.div>
              )}
            </div>
            <Compass className={`h-5 w-5 text-space-glow ${reduceMotion ? "" : "animate-spin-slow"}`} aria-hidden="true" />
          </div>
          <CardDescription className="text-space-muted font-body text-sm mt-1">
            {location.city || "Unknown City"}
            {location.country ? `, ${location.country}` : ""} &middot; {formattedDateTime}
          </CardDescription>
        </CardHeader>
        
        <CardContent className="p-4 md:p-6 pt-6">
          <p 
            className="font-body text-space-text/95 font-light"
            style={{ fontSize: "1.1rem", lineHeight: "1.8" }}
          >
            {story.skyStory}
          </p>
        </CardContent>
      </Card>
    </motion.div>
  );
}
