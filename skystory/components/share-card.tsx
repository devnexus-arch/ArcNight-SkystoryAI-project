"use client";

import React, { useState, useEffect, useRef } from "react";
import { SkyStory, UserLocation } from "@/types/space-data";
import { motion } from "framer-motion";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Copy, Share2, Check } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { useMotionPreference } from "@/lib/motion-context";

interface ShareCardProps {
  story?: SkyStory;
  location?: UserLocation;
  isLoading?: boolean;
}

/**
 * Renders a sharing control panel and a visual preview card (600x315 ratio)
 * representing the sky story for sharing or screenshotting.
 * Employs responsive CSS scaling to fit the fixed 600px canvas on mobile screens.
 */
export default function ShareCard({ story, location, isLoading }: ShareCardProps) {
  const { reduceMotion } = useMotionPreference();
  const [copied, setCopied] = useState(false);
  const [canShare, setCanShare] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);
  
  const containerRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);
  const [containerWidth, setContainerWidth] = useState(600);

  // Safely check for navigator.share browser support and handle responsive sizing
  useEffect(() => {
    if (typeof window !== "undefined") {
      if (!!navigator.share) {
        setCanShare(true);
      }

      const handleResize = () => {
        if (containerRef.current) {
          const width = containerRef.current.offsetWidth;
          setContainerWidth(width);
          if (width < 600) {
            setScale(width / 600);
          } else {
            setScale(1);
          }
        }
      };

      handleResize();
      window.addEventListener("resize", handleResize);
      return () => window.removeEventListener("resize", handleResize);
    }
  }, []);

  if (isLoading || !story || !location) {
    return (
      <div className="w-full max-w-2xl">
        <Card className="bg-space-navy/80 border border-space-blue/50 shadow-[0_0_30px_rgba(79,195,247,0.15),inset_0_0_20px_rgba(30,58,95,0.3)] rounded-2xl backdrop-blur-md overflow-hidden">
          <CardHeader className="border-b border-space-blue/30 p-4 md:p-6">
            <div className="flex items-center space-x-3">
              <Skeleton className="h-5 w-5 rounded-full bg-space-blue/50" />
              <Skeleton className="h-6 w-48 bg-space-blue/50" />
            </div>
          </CardHeader>
          
          <CardContent className="p-4 md:p-6 space-y-8 flex flex-col items-center">
            {/* Outline box representing the card preview */}
            <div className="w-full overflow-hidden flex justify-start items-start relative">
              <div
                className="w-[600px] h-[315px] border border-space-blue/30 rounded-xl relative p-8 flex flex-col justify-between overflow-hidden bg-space-dark/50"
                style={{
                  transform: `scale(${scale})`,
                  transformOrigin: "top left",
                  marginLeft: `${Math.max(0, (containerWidth - 600 * scale) / 2)}px`,
                  marginBottom: `${315 * (scale - 1)}px`,
                }}
              >
                <div className="space-y-2 text-left">
                  <Skeleton className="h-7 w-40 bg-space-blue/50" />
                  <Skeleton className="h-3.5 w-24 bg-space-blue/50 mt-1" />
                </div>
                <div className="space-y-3 my-4 text-left">
                  <Skeleton className="h-4 w-full bg-space-blue/50" />
                  <Skeleton className="h-4 w-[95%] bg-space-blue/50" />
                  <Skeleton className="h-4 w-[80%] bg-space-blue/50" />
                </div>
                <div className="flex justify-between items-center border-t border-space-blue/20 pt-3 w-full">
                  <Skeleton className="h-3 w-16 bg-space-blue/50" />
                  <Skeleton className="h-3 w-20 bg-space-blue/50" />
                </div>
              </div>
            </div>

            {/* Buttons skeletons */}
            <div className="w-full space-y-4">
              <div className="flex flex-col sm:flex-row gap-3 justify-center w-full">
                <Skeleton className="h-11 flex-1 bg-space-blue/50 rounded-md" />
                <Skeleton className="h-11 flex-1 bg-space-blue/50 rounded-md" />
              </div>
              <Skeleton className="h-3 w-48 mx-auto bg-space-blue/50" />
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(story.skyStory);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("Failed to copy narrative text:", err);
    }
  };

  const handleShare = async () => {
    if (!canShare) return;
    try {
      await navigator.share({
        title: `SkyStory - ${location.city}`,
        text: story.skyStory,
        url: window.location.origin,
      });
    } catch (err) {
      console.error("Failed to trigger system share panel:", err);
    }
  };

  const formattedDate = new Date(story.generatedAt).toLocaleDateString(undefined, {
    dateStyle: "medium",
  });

  // Shorten story to fit inside the standard 600x315 OG container constraints, cutting at a word boundary
  const getTruncatedText = (text: string, limit = 140) => {
    if (text.length <= limit) return text;
    const subStr = text.substring(0, limit);
    const lastSpaceIndex = subStr.lastIndexOf(" ");
    if (lastSpaceIndex > 40) {
      return `${subStr.substring(0, lastSpaceIndex).trim()}...`;
    }
    return `${subStr.trim()}...`;
  };

  const truncatedText = getTruncatedText(story.skyStory);

  return (
    <motion.div
      initial={{ opacity: 0, y: reduceMotion ? 0 : 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={reduceMotion ? { duration: 0.1 } : { duration: 0.6, delay: 0.4, ease: "easeOut" }}
      whileHover={reduceMotion ? {} : { scale: 1.005 }}
      className="w-full max-w-2xl group"
    >
      <Card className="bg-space-navy/80 border border-space-blue/50 shadow-[0_0_30px_rgba(79,195,247,0.15),inset_0_0_20px_rgba(30,58,95,0.3)] rounded-2xl backdrop-blur-md overflow-hidden transition-all duration-300 group-hover:shadow-[0_0_35px_rgba(79,195,247,0.25),inset_0_0_20px_rgba(30,58,95,0.35)] group-hover:border-space-glow/40">
        <CardHeader className="border-b border-space-blue/30 p-4 md:p-6">
          <div className="flex items-center space-x-3">
            <Share2 className={`h-5 w-5 text-space-glow ${reduceMotion ? "" : "animate-pulse"}`} aria-hidden="true" />
            <CardTitle className="text-2xl font-bold tracking-tight text-space-text font-heading">
              Share Your Sky Story
            </CardTitle>
          </div>
        </CardHeader>
        
        <CardContent className="p-4 md:p-6 space-y-8 flex flex-col items-center">
          {/* Part 1: Visual Card with Responsive Scale Wrapper */}
          <div ref={containerRef} className="w-full overflow-hidden flex justify-start items-start relative">
            <div
              ref={cardRef}
              className="w-[600px] h-[315px] border border-space-blue/40 rounded-xl relative p-8 flex flex-col justify-between overflow-hidden shadow-2xl flex-shrink-0"
              style={{
                background: "linear-gradient(135deg, #0a0f1e 0%, #0d1b2a 100%)",
                transform: `scale(${scale})`,
                transformOrigin: "top left",
                marginLeft: `${Math.max(0, (containerWidth - 600 * scale) / 2)}px`,
                marginBottom: `${315 * (scale - 1)}px`, // compensate for scaling height reduction
              }}
            >
              {/* Inner Cosmic Star Pattern */}
              <div
                className="absolute inset-0 opacity-40 pointer-events-none"
                aria-hidden="true"
                style={{
                  backgroundImage: `
                    radial-gradient(1.5px 1.5px at 30px 40px, rgba(255, 255, 255, 0.4), rgba(0,0,0,0)),
                    radial-gradient(2px 2px at 120px 80px, rgba(255, 255, 255, 0.3), rgba(0,0,0,0)),
                    radial-gradient(1.5px 1.5px at 280px 140px, rgba(255, 255, 255, 0.4), rgba(0,0,0,0)),
                    radial-gradient(2px 2px at 450px 220px, rgba(255, 255, 255, 0.35), rgba(0,0,0,0)),
                    radial-gradient(1px 1px at 530px 60px, rgba(255, 255, 255, 0.3), rgba(0,0,0,0))
                  `,
                  backgroundSize: "600px 315px",
                }}
              />

              {/* Card Contents */}
              <div className="relative z-10 flex flex-col justify-between h-full w-full">
                {/* Header */}
                <div>
                  <h3 className="text-3xl font-bold font-heading text-space-glow tracking-wide text-left">
                    {location.city || "Stargazing Station"}
                  </h3>
                  <p className="text-space-muted font-body text-xs mt-1 text-left">
                    {location.country || "Earth"}
                  </p>
                </div>

                {/* Body Paragraph */}
                <p className="text-white font-body text-[15px] font-light leading-relaxed my-4 text-left">
                  {truncatedText}
                </p>

                {/* Footer */}
                <div className="flex justify-between items-end border-t border-space-blue/20 pt-3">
                  <span className="text-space-muted font-body text-xs">
                    {formattedDate}
                  </span>
                  <span className="text-space-glow/70 font-heading text-sm font-semibold tracking-wider">
                    SkyStory AI
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Part 2: Share Actions */}
          <div className="w-full space-y-4">
            <div className="flex flex-col sm:flex-row gap-3 justify-center w-full">
              {/* Copy Story Button */}
              <Button
                onClick={handleCopy}
                className="bg-space-blue hover:bg-space-blue/80 text-space-text font-semibold border border-space-glow/20 shadow-md flex-1 h-11 active:scale-95 transition-all focus-visible:ring-2 focus-visible:ring-space-glow focus-visible:outline-none"
              >
                {copied ? (
                  <>
                    <Check className="mr-2 h-4 w-4 text-green-400" aria-hidden="true" />
                    Copied!
                  </>
                ) : (
                  <>
                    <Copy className="mr-2 h-4 w-4 text-space-glow" aria-hidden="true" />
                    Copy Story
                  </>
                )}
              </Button>

              {/* Share Button (Mobile-specific) */}
              <div className="flex-1 group relative">
                <Button
                  onClick={handleShare}
                  disabled={!canShare}
                  className="bg-space-blue hover:bg-space-blue/80 text-space-text font-semibold border border-space-glow/20 shadow-md w-full h-11 disabled:opacity-40 disabled:pointer-events-none active:scale-95 transition-all focus-visible:ring-2 focus-visible:ring-space-glow focus-visible:outline-none"
                >
                  <Share2 className="mr-2 h-4 w-4 text-space-glow" aria-hidden="true" />
                  Share Story
                </Button>
                {!canShare && (
                  <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2 py-1 text-[10px] bg-space-dark text-space-muted rounded border border-space-blue/40 opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap z-20 font-body">
                    Open on mobile to share
                  </div>
                )}
              </div>
            </div>

            <p className="text-center text-xs text-space-muted font-body font-light">
              Tip: Screenshot the card above to share as an image on social media.
            </p>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
