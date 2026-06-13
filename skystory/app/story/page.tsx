"use client";

import React, { useState, useEffect, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { UserLocation, SpaceData, SkyStory } from "@/types/space-data";
import SpaceDataLoader from "@/components/space-data-loader";
import SkyStoryCard from "@/components/sky-story-card";
import WhyTonightCard from "@/components/why-tonight-card";
import CosmicRewind from "@/components/cosmic-rewind";
import NarrationPlayer from "@/components/narration-player";
import ShareCard from "@/components/share-card";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { ArrowLeft, Loader2, MapPin } from "lucide-react";
import { motion } from "framer-motion";

/**
 * Inner component that uses searchParams client-side.
 */
function StoryContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [location, setLocation] = useState<UserLocation | null>(null);
  const [storyData, setStoryData] = useState<{
    spaceData: SpaceData;
    skyStory: SkyStory;
  } | null>(null);
  const [loaderStatus, setLoaderStatus] = useState<{
    isLoading: boolean;
    error: string | null;
  }>({
    isLoading: true,
    error: null,
  });

  // Validate parameters and parse UserLocation on mount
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

  const handleStoryReady = (data: { spaceData: SpaceData; skyStory: SkyStory }) => {
    setStoryData(data);
  };

  const handleLoadingStatus = (status: { isLoading: boolean; error: string | null }) => {
    setLoaderStatus(status);
  };

  if (!location) {
    return null;
  }

  return (
    <div className="w-full flex flex-col items-center justify-start p-4 md:p-8">
      {/* Background visual overlay glows */}
      <div className="fixed top-[-10%] left-[-10%] w-[50vw] h-[50vw] rounded-full bg-space-blue/10 blur-[120px] pointer-events-none z-[-1]" />
      <div className="fixed bottom-[-10%] right-[-10%] w-[50vw] h-[50vw] rounded-full bg-space-glow/5 blur-[120px] pointer-events-none z-[-1]" />

      <main className="flex-1 flex flex-col items-center justify-center w-full max-w-4xl py-6">
        <div className="flex flex-col items-center gap-8 w-full">
          {/* Generate a new story navigation header */}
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
              onClick={() => router.push("/")}
              variant="outline"
              aria-label="Go back to generate a new story"
              className="border-space-blue/60 hover:bg-space-blue/20 text-space-glow hover:text-space-glow font-semibold transition-all px-5 h-11 focus-visible:ring-2 focus-visible:ring-space-glow focus-visible:outline-none"
            >
              <ArrowLeft className="mr-2 h-4 w-4" aria-hidden="true" />
              Generate a new story
            </Button>
          </div>

          {!storyData ? (
            <>
              {/* Orbiting pulses loader during API parsing */}
              <div className="w-full flex justify-center py-4">
                <SpaceDataLoader 
                  location={location} 
                  onStoryReady={handleStoryReady} 
                  onLoadingStatus={handleLoadingStatus}
                />
              </div>

              {/* Show skeletons while loading and no errors are present */}
              {!loaderStatus.error && loaderStatus.isLoading && (
                <div className="flex flex-col items-center gap-8 w-full">
                  <SkyStoryCard isLoading={true} />
                  <Separator className="w-full max-w-2xl bg-space-blue/20" />

                  <WhyTonightCard isLoading={true} />
                  <Separator className="w-full max-w-2xl bg-space-blue/20" />

                  <CosmicRewind isLoading={true} />
                  <Separator className="w-full max-w-2xl bg-space-blue/20" />

                  <NarrationPlayer isLoading={true} />
                  <Separator className="w-full max-w-2xl bg-space-blue/20" />

                  <ShareCard isLoading={true} />
                </div>
              )}
            </>
          ) : (
            // Staggered reveal of dashboard widgets
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5 }}
              className="flex flex-col items-center gap-8 w-full"
            >
              {/* Structured Staggered Cards */}
              <SkyStoryCard story={storyData.skyStory} location={location} />
              <Separator className="w-full max-w-2xl bg-space-blue/20" />

              <WhyTonightCard story={storyData.skyStory} />
              <Separator className="w-full max-w-2xl bg-space-blue/20" />

              <CosmicRewind spaceData={storyData.spaceData} location={location} />
              <Separator className="w-full max-w-2xl bg-space-blue/20" />

              <NarrationPlayer skyStory={storyData.skyStory.skyStory} />
              <Separator className="w-full max-w-2xl bg-space-blue/20" />

              <ShareCard story={storyData.skyStory} location={location} />
            </motion.div>
          )}
        </div>
      </main>

      {/* Footer */}
      <footer className="w-full border-t border-space-blue/25 py-6 text-center text-xs text-space-muted font-body font-light mt-12">
        &copy; {new Date().getFullYear()} SkyStory AI. Built for the stargazers and cosmic explorers.
      </footer>
    </div>
  );
}

/**
 * Story page entry component. Employs client-side query fetching wrapped inside
 * a Suspense block as mandated by Next.js router boundaries.
 */
export default function StoryPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen w-full bg-space-dark text-space-text flex flex-col items-center justify-center space-y-4">
          <Loader2 className="h-10 w-10 text-space-glow animate-spin" />
          <p className="text-space-glow font-heading text-lg animate-pulse">
            Loading Stargazing Coordinates...
          </p>
        </div>
      }
    >
      <StoryContent />
    </Suspense>
  );
}
