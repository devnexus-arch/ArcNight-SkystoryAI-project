"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import { UserLocation, SpaceData, SkyStory } from "@/types/space-data";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { RefreshCw, AlertCircle, Sparkles } from "lucide-react";
import { useMotionPreference } from "@/lib/motion-context";

interface SpaceDataLoaderProps {
  location: UserLocation;
  mode?: "live" | "memory";
  date?: string | null;
  onStoryReady: (data: { spaceData: SpaceData; skyStory: SkyStory }) => void;
  onLoadingStatus?: (status: { isLoading: boolean; error: string | null }) => void;
}

/**
 * Orchestrates fetching of SpaceData and the generation of the SkyStory narrative.
 * Renders an engaging constellation drawing animation and cycles through cosmic status messages
 * while asynchronous calls run in parallel.
 */
export default function SpaceDataLoader({
  location,
  mode = "live",
  date = null,
  onStoryReady,
  onLoadingStatus,
}: SpaceDataLoaderProps) {
  const [messageIndex, setMessageIndex] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { reduceMotion } = useMotionPreference();
  
  // Constellation state
  const [version, setVersion] = useState(0);
  const [points, setPoints] = useState<{ x: number; y: number }[]>([]);

  // Dynamically generate messages to omit ISS/Tonight copy in memory mode
  const loadingMessages = React.useMemo(() => {
    const baseMessages = [
      "Reading tonight's moon phase...",
      "Checking for passing asteroids...",
      "Consulting the cosmos...",
      "Writing your sky story...",
    ];
    if (mode === "live") {
      return ["Locating the ISS above you...", ...baseMessages];
    } else {
      return [
        "Reconstructing that night's sky...",
        "Reading that night's moon phase...",
        "Checking for historical asteroid passes...",
        "Consulting historical cosmos data...",
        "Recreating your sky-versary story...",
      ];
    }
  }, [mode]);

  // Function to generate random points
  const generatePoints = useCallback(() => {
    const count = Math.floor(Math.random() * 5) + 8; // 8 to 12 points
    const newPoints = [];
    for (let i = 0; i < count; i++) {
      newPoints.push({
        x: Math.random() * 160 + 20, // 20 to 180 (within 200x200 viewBox)
        y: Math.random() * 160 + 20,
      });
    }
    return newPoints;
  }, []);

  // Update points when version changes
  useEffect(() => {
    setPoints(generatePoints());
  }, [version, generatePoints]);

  // Constellation looping trigger
  useEffect(() => {
    if (!isLoading) return;

    const interval = setInterval(() => {
      setVersion((v) => v + 1);
    }, 4000); // 4-second cycle allows drawing (1.5s + delay) + hold + fade out

    return () => clearInterval(interval);
  }, [isLoading]);

  // Cycle through loading status messages
  useEffect(() => {
    if (!isLoading) return;

    const interval = setInterval(() => {
      setMessageIndex((prev) => (prev + 1) % loadingMessages.length);
    }, 2000);

    return () => clearInterval(interval);
  }, [isLoading, loadingMessages.length]);

  const { latitude, longitude, city, country } = location;
  const lastFetchedKeyRef = useRef<string | null>(null);

  const fetchCosmicData = useCallback(async (signal?: AbortSignal) => {
    const currentKey = `${latitude},${longitude},${mode},${date || ""}`;
    if (lastFetchedKeyRef.current === currentKey) {
      return;
    }

    setIsLoading(true);
    setError(null);
    setMessageIndex(0);
    if (onLoadingStatus) {
      onLoadingStatus({ isLoading: true, error: null });
    }

    try {
      const params: Record<string, string> = {
        lat: latitude.toString(),
        lng: longitude.toString(),
        city,
        country,
        mode,
      };
      if (date) {
        params.date = date;
      }
      const queryParams = new URLSearchParams(params).toString();

      // 1. Fetch space telemetry data
      const spaceDataResponse = await fetch(`/api/space-data?${queryParams}`, { signal });
      if (!spaceDataResponse.ok) {
        let errorMsg = "Unable to contact orbital telemetry stations.";
        try {
          const errData = await spaceDataResponse.json();
          if (errData && errData.error) {
            errorMsg = errData.error;
          }
        } catch {}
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
          location: { latitude, longitude, city, country },
          spaceData,
          mode,
          date,
        }),
        signal,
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
        } catch {}
        throw new Error(errorMsg);
      }

      const skyStory: SkyStory = await storyResponse.json();

      // 3. Callback to parent component
      onStoryReady({ spaceData, skyStory });
      lastFetchedKeyRef.current = currentKey;
      if (onLoadingStatus) {
        onLoadingStatus({ isLoading: false, error: null });
      }
    } catch (err) {
      if (err instanceof Error && err.name === "AbortError") {
        return; // Ignore aborted requests
      }
      const errMsg = err instanceof Error ? err.message : "An unexpected anomaly disrupted the transmission.";
      setError(errMsg);
      if (onLoadingStatus) {
        onLoadingStatus({ isLoading: false, error: errMsg });
      }
    } finally {
      // Only set loading to false if request completed (not aborted)
      // We can infer this by checking if the signal is aborted
      if (!signal?.aborted) {
        setIsLoading(false);
      }
    }
  }, [latitude, longitude, city, country, mode, date, onStoryReady, onLoadingStatus]);

  // Trigger load on mount or location/mode/date change
  useEffect(() => {
    const currentKey = `${latitude},${longitude},${mode},${date || ""}`;
    if (lastFetchedKeyRef.current === currentKey) {
      return;
    }
    const controller = new AbortController();
    fetchCosmicData(controller.signal);
    return () => {
      controller.abort();
    };
  }, [fetchCosmicData, latitude, longitude, mode, date]);

  return (
    <div className="w-full max-w-md bg-space-navy/80 border border-space-blue/50 rounded-xl p-8 text-space-text shadow-2xl backdrop-blur-md flex flex-col items-center justify-center min-h-[350px] transition-all">
      {isLoading ? (
        <div className="flex flex-col items-center justify-center space-y-8 w-full">
          {/* Constellation SVG Loader Animation */}
          <div className="relative flex items-center justify-center w-32 h-32 overflow-hidden bg-space-dark/20 border border-space-blue/20 rounded-xl p-2 shadow-inner">
            {reduceMotion ? (
              <Sparkles className="h-16 w-16 text-space-glow/70 filter drop-shadow-[0_0_8px_rgba(79,195,247,0.5)]" aria-hidden="true" />
            ) : (
              <AnimatePresence mode="wait">
                <motion.svg
                  key={version}
                  viewBox="0 0 200 200"
                  className="w-full h-full overflow-visible"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.5, ease: "easeInOut" }}
                >
                  <defs>
                    <filter id="star-glow-loader" x="-50%" y="-50%" width="200%" height="200%">
                      <feGaussianBlur stdDeviation="3" result="blur" />
                      <feMerge>
                        <feMergeNode in="blur" />
                        <feMergeNode in="SourceGraphic" />
                      </feMerge>
                    </filter>
                  </defs>

                  {/* Staggered constellation lines */}
                  {points.map((p, index) => {
                    if (index === points.length - 1) return null;
                    const nextP = points[index + 1];
                    return (
                      <motion.line
                        key={`line-${index}`}
                        x1={p.x}
                        y1={p.y}
                        x2={nextP.x}
                        y2={nextP.y}
                        className="stroke-space-glow"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                        strokeOpacity="0.5"
                        initial={{ pathLength: 0 }}
                        animate={{ pathLength: 1 }}
                        transition={{
                          duration: 1.5,
                          delay: index * 0.1,
                          ease: [0.25, 1, 0.5, 1], // Custom premium easeOutExpo
                        }}
                      />
                    );
                  })}

                  {/* Star dots */}
                  {points.map((p, index) => (
                    <motion.circle
                      key={`point-${index}`}
                      cx={p.x}
                      cy={p.y}
                      r="3.5"
                      className="fill-space-glow"
                      filter="url(#star-glow-loader)"
                      initial={{ scale: 0, opacity: 0 }}
                      animate={{ scale: 1, opacity: 0.9 }}
                      transition={{
                        duration: 0.5,
                        delay: index * 0.08,
                        ease: "easeOut",
                      }}
                    />
                  ))}
                </motion.svg>
              </AnimatePresence>
            )}
          </div>

          {/* Cycling text messages */}
          <div className="h-12 flex items-center justify-center overflow-hidden w-full px-4 text-center">
            <AnimatePresence mode="wait">
              <motion.p
                key={messageIndex}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.3 }}
                className="text-space-glow text-lg font-medium tracking-wide font-body"
                aria-live="polite"
              >
                {loadingMessages[messageIndex]}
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
            onClick={() => fetchCosmicData()}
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
