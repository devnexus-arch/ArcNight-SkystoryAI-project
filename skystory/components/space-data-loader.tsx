"use client";

import React, { useState, useEffect } from "react";
import { UserLocation, SpaceData, SkyStory } from "@/types/space-data";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { RefreshCw, AlertCircle } from "lucide-react";

interface SpaceDataLoaderProps {
  location: UserLocation;
  onStoryReady: (data: { spaceData: SpaceData; skyStory: SkyStory }) => void;
  onLoadingStatus?: (status: { isLoading: boolean; error: string | null }) => void;
}

const LOADING_MESSAGES = [
  "Locating the ISS above you...",
  "Reading tonight's moon phase...",
  "Checking for passing asteroids...",
  "Consulting the cosmos...",
  "Writing your sky story...",
];

/**
 * Orchestrates fetching of SpaceData and the generation of the SkyStory narrative.
 * Renders an engaging orbital animation and cycles through cosmic status messages
 * while asynchronous calls run in parallel.
 */
export default function SpaceDataLoader({ location, onStoryReady, onLoadingStatus }: SpaceDataLoaderProps) {
  const [messageIndex, setMessageIndex] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Cycle through loading status messages
  useEffect(() => {
    if (!isLoading) return;

    const interval = setInterval(() => {
      setMessageIndex((prev) => (prev + 1) % LOADING_MESSAGES.length);
    }, 2000);

    return () => clearInterval(interval);
  }, [isLoading]);

  const fetchCosmicData = async () => {
    setIsLoading(true);
    setError(null);
    setMessageIndex(0);
    if (onLoadingStatus) {
      onLoadingStatus({ isLoading: true, error: null });
    }

    try {
      const { latitude, longitude, city, country } = location;
      const queryParams = new URLSearchParams({
        lat: latitude.toString(),
        lng: longitude.toString(),
        city,
        country,
      }).toString();

      // 1. Fetch space telemetry data
      const spaceDataResponse = await fetch(`/api/space-data?${queryParams}`);
      if (!spaceDataResponse.ok) {
        let errorMsg = "Unable to contact orbital telemetry stations.";
        try {
          const errData = await spaceDataResponse.json();
          if (errData && errData.error) {
            errorMsg = errData.error;
          }
        } catch (_) {}
        throw new Error(errorMsg);
      }
      
      const spaceData: SpaceData = await spaceDataResponse.json();

      // 2. Fetch the AI story narrative based on space data
      const storyResponse = await fetch("/api/generate-story", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          location,
          spaceData,
        }),
      });

      if (!storyResponse.ok) {
        let errorMsg = "Failed to translate the cosmic alignment into a narrative.";
        try {
          const errData = await storyResponse.json();
          if (errData && errData.message) {
            errorMsg = errData.message;
          } else if (errData && errData.error) {
            errorMsg = errData.error;
          }
        } catch (_) {}
        throw new Error(errorMsg);
      }

      const skyStory: SkyStory = await storyResponse.json();

      // 3. Callback to parent component
      onStoryReady({ spaceData, skyStory });
      if (onLoadingStatus) {
        onLoadingStatus({ isLoading: false, error: null });
      }
    } catch (err: any) {
      const errMsg = err.message || "An unexpected anomaly disrupted the transmission.";
      setError(errMsg);
      if (onLoadingStatus) {
        onLoadingStatus({ isLoading: false, error: errMsg });
      }
    } finally {
      setIsLoading(false);
    }
  };

  // Trigger load on mount or location change
  useEffect(() => {
    fetchCosmicData();
  }, [location]);

  return (
    <div className="w-full max-w-md bg-space-navy/80 border border-space-blue/50 rounded-xl p-8 text-space-text shadow-2xl backdrop-blur-md flex flex-col items-center justify-center min-h-[350px] transition-all">
      {isLoading ? (
        <div className="flex flex-col items-center justify-center space-y-8 w-full">
          {/* Cosmic orbital animation loader */}
          <div className="relative flex items-center justify-center w-24 h-24">
            <motion.div
              animate={{
                scale: [1, 1.3, 1],
                opacity: [0.2, 0.6, 0.2],
              }}
              transition={{
                duration: 2.5,
                repeat: Infinity,
                ease: "easeInOut",
              }}
              className="absolute w-20 h-20 rounded-full bg-space-glow/10 border border-space-glow/30"
            />
            <motion.div
              animate={{
                scale: [1, 1.15, 1],
                opacity: [0.5, 0.9, 0.5],
              }}
              transition={{
                duration: 1.8,
                repeat: Infinity,
                ease: "easeInOut",
              }}
              className="absolute w-12 h-12 rounded-full bg-space-glow/20 border border-space-glow shadow-[0_0_15px_rgba(79,195,247,0.5)]"
            />
            <div className="absolute w-4 h-4 rounded-full bg-space-glow shadow-[0_0_10px_rgba(79,195,247,0.9)]" />
          </div>

          {/* Cycling text messages */}
          <div className="h-12 flex items-center justify-center overflow-hidden w-full px-4" aria-live="polite">
            <AnimatePresence mode="wait">
              <motion.p
                key={messageIndex}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.3 }}
                className="text-space-glow text-lg font-medium tracking-wide font-body text-center"
              >
                {LOADING_MESSAGES[messageIndex]}
              </motion.p>
            </AnimatePresence>
          </div>
        </div>
      ) : error ? (
        <div className="flex flex-col items-center justify-center space-y-6 text-center w-full animate-fade-in">
          <div className="w-12 h-12 rounded-full bg-red-950/40 border border-red-500/30 flex items-center justify-center text-red-400">
            <AlertCircle className="h-6 w-6" aria-hidden="true" />
          </div>
          <div className="space-y-2">
            <h3 className="text-lg font-semibold text-red-400 font-heading">Cosmic Transmission Error</h3>
            <p className="text-sm text-space-muted font-body leading-relaxed max-w-xs mx-auto">
              {error}
            </p>
          </div>
          <Button
            onClick={fetchCosmicData}
            aria-label="Retry generating your sky story"
            className="bg-space-blue hover:bg-space-blue/80 text-space-text font-semibold border border-space-glow/20 px-6 h-11 transition-all focus-visible:ring-2 focus-visible:ring-space-glow focus-visible:outline-none"
          >
            <RefreshCw className="mr-2 h-4 w-4 text-space-glow" aria-hidden="true" />
            Try Again
          </Button>
        </div>
      ) : null}
    </div>
  );
}
