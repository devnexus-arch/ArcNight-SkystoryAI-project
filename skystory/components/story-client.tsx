"use client";

import React, { useState, useEffect, useCallback, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { UserLocation, SpaceData, SkyStory } from "@/types/space-data";
import SpaceDataLoader from "@/components/space-data-loader";
import SkyStoryCard from "@/components/sky-story-card";
import WhyTonightCard from "@/components/why-tonight-card";
import CosmicRewind from "@/components/cosmic-rewind";
import NarrationPlayer from "@/components/narration-player";
import ShareCard from "@/components/share-card";
import { Button } from "@/components/ui/button";
import { MapPin, ArrowLeft } from "lucide-react";
import { motion } from "framer-motion";

/**
 * Story page client dashboard content.
 */
function StoryClientContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  
  const [location, setLocation] = useState<UserLocation | null>(null);
  const [storyData, setStoryData] = useState<{
    spaceData: SpaceData;
    skyStory: SkyStory;
  } | null>(null);

  // Extract query parameters and validate on mount
  useEffect(() => {
    const latParam = searchParams.get("lat");
    const lngParam = searchParams.get("lng");
    
    if (!latParam || !lngParam) {
      router.push("/");
      return;
    }

    const latitude = parseFloat(latParam);
    const longitude = parseFloat(lngParam);
    const city = searchParams.get("city") || "";
    const country = searchParams.get("country") || "";

    if (isNaN(latitude) || isNaN(longitude)) {
      router.push("/");
      return;
    }

    setLocation({ latitude, longitude, city, country });
  }, [searchParams, router]);

  const handleStoryReady = useCallback((data: { spaceData: SpaceData; skyStory: SkyStory }) => {
    setStoryData(data);
  }, []);

  const handleGoBack = () => {
    router.push("/");
  };

  if (!location) {
    return null; // Awaiting validation and redirect
  }

  return (
    <div className="w-full flex flex-col items-center justify-start p-4 md:p-8">
      {/* Background glow graphics */}
      <div className="fixed top-[-10%] left-[-10%] w-[50vw] h-[50vw] rounded-full bg-space-blue/10 blur-[120px] pointer-events-none z-[-1]" />
      <div className="fixed bottom-[-10%] right-[-10%] w-[50vw] h-[50vw] rounded-full bg-space-glow/5 blur-[120px] pointer-events-none z-[-1]" />

      <main className="flex-1 flex flex-col items-center justify-center w-full max-w-4xl py-6">
        {!storyData ? (
          // Loader Phase
          <div className="w-full flex justify-center py-12">
            <SpaceDataLoader location={location} onStoryReady={handleStoryReady} />
          </div>
        ) : (
          // Loaded Dashboard Phase
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5 }}
            className="flex flex-col items-center gap-8 w-full"
          >
            {/* Dashboard Navigation Bar */}
            <div className="flex flex-col sm:flex-row justify-between items-center w-full max-w-2xl gap-4 border-b border-space-blue/30 pb-6">
              <div className="text-center sm:text-left space-y-1">
                <div className="flex items-center justify-center sm:justify-start space-x-2">
                  <MapPin className="h-4 w-4 text-space-glow" />
                  <h2 className="text-xl font-bold font-heading text-space-text">
                    {location.city || "Stargazing Station"}
                  </h2>
                </div>
                <p className="text-xs text-space-muted font-body font-light">
                  {location.country || "Earth Coordinates"} &middot; lat: {location.latitude.toFixed(4)} &middot; lng: {location.longitude.toFixed(4)}
                </p>
              </div>
              
              <Button
                onClick={handleGoBack}
                variant="outline"
                className="border-space-blue/60 hover:bg-space-blue/20 text-space-glow hover:text-space-glow font-semibold transition-all px-5"
              >
                <ArrowLeft className="mr-2 h-4 w-4" />
                New Location
              </Button>
            </div>

            {/* Content Cards */}
            <SkyStoryCard story={storyData.skyStory} location={location} />
            <NarrationPlayer skyStory={storyData.skyStory.skyStory} />
            <WhyTonightCard story={storyData.skyStory} />
            <CosmicRewind spaceData={storyData.spaceData} location={location} />
            <ShareCard story={storyData.skyStory} location={location} />
          </motion.div>
        )}
      </main>

      {/* Footer */}
      <footer className="w-full border-t border-space-blue/25 py-6 text-center text-xs text-space-muted font-body font-light mt-12">
        &copy; {new Date().getFullYear()} SkyStory AI. Built for the stargazers and cosmic explorers.
      </footer>
    </div>
  );
}

export default function StoryClient() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen w-full bg-space-dark text-space-text flex flex-col items-center justify-center space-y-4">
          <p className="text-space-glow font-heading text-lg animate-pulse">
            Loading Stargazing Coordinates...
          </p>
        </div>
      }
    >
      <StoryClientContent />
    </Suspense>
  );
}
