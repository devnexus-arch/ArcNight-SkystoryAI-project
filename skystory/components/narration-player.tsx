"use client";

import React, { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Play, Pause, Square, Volume2 } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { useMotionPreference } from "@/lib/motion-context";

interface NarrationPlayerProps {
  skyStory?: string;
  isLoading?: boolean;
}

// Waveform bar animation variants
const barVariants = {
  animate: (i: number) => ({
    height: [4, 24, 4],
    transition: {
      duration: 0.45 + i * 0.08,
      repeat: Infinity,
      repeatType: "mirror" as const,
      ease: "easeInOut" as const,
    },
  }),
  static: {
    height: 4,
    transition: { duration: 0.2 },
  },
};

/**
 * Text-To-Speech (TTS) Narration Control Panel for SkyStory.
 * Integrates Web Speech API, tracks speech states, and renders animated waveform graphics.
 */
export default function NarrationPlayer({ skyStory, isLoading }: NarrationPlayerProps) {
  const { reduceMotion } = useMotionPreference();
  const [isSupported, setIsSupported] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  // 1. Detect browser support safely on client mount
  useEffect(() => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      setIsSupported(true);
    }
  }, []);

  // 2. Safely cancel speech when the component unmounts
  useEffect(() => {
    return () => {
      if (typeof window !== "undefined" && window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  if (isLoading || !skyStory) {
    return (
      <div className="w-full max-w-2xl">
        <Card className="bg-space-navy/85 border border-space-blue/50 shadow-[0_0_35px_rgba(79,195,247,0.1),inset_0_0_20px_rgba(30,58,95,0.3)] rounded-2xl backdrop-blur-md">
          <CardContent className="p-4 md:p-6 flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center space-x-4 w-full">
              <Skeleton className="h-12 w-12 rounded-full bg-space-blue/50 flex-shrink-0" />
              <Skeleton className="h-11 w-11 rounded-full bg-space-blue/50 flex-shrink-0" />
              <div className="space-y-2 w-1/2">
                <Skeleton className="h-3 w-24 bg-space-blue/50" />
                <Skeleton className="h-4 w-40 bg-space-blue/50" />
              </div>
            </div>
            <div className="flex items-end gap-1.5 h-8 px-4 flex-shrink-0">
              {[0, 1, 2, 3, 4].map((i) => (
                <Skeleton key={i} className="w-1.5 h-4 bg-space-blue/50 rounded-t-sm" />
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  const handlePlayPause = () => {
    if (!isSupported) return;

    const synth = window.speechSynthesis;

    // Case A: If paused, resume playback
    if (isPlaying && isPaused) {
      synth.resume();
      setIsPaused(false);
      return;
    }

    // Case B: If currently playing, pause it
    if (isPlaying && !isPaused) {
      synth.pause();
      setIsPaused(true);
      return;
    }

    // Case C: Start new speaking utterance
    synth.cancel(); // Reset any ongoing speech

    // Remove markdown symbols or tags from story for cleaner speech
    const cleanTextForSpeech = skyStory
      .replace(/[*#_`~]/g, "")
      .trim();

    const utterance = new SpeechSynthesisUtterance(cleanTextForSpeech);
    utterance.rate = 0.9; // Slightly slower, majestic pace
    utterance.pitch = 1.0;

    utterance.onend = () => {
      setIsPlaying(false);
      setIsPaused(false);
    };

    utterance.onerror = () => {
      setIsPlaying(false);
      setIsPaused(false);
    };

    utteranceRef.current = utterance;
    setIsPlaying(true);
    setIsPaused(false);

    // Timeout prevents Chromium/Safari audio lockups
    setTimeout(() => {
      synth.speak(utterance);
    }, 100);
  };

  const handleStop = () => {
    if (!isSupported) return;
    window.speechSynthesis.cancel();
    setIsPlaying(false);
    setIsPaused(false);
  };

  if (!isSupported) {
    return (
      <Card className="w-full max-w-2xl bg-space-navy/40 border border-space-blue/30 rounded-xl">
        <CardContent className="py-4 px-6 text-center text-space-muted font-body text-sm">
          Voice narration is not supported in this browser.
        </CardContent>
      </Card>
    );
  }

  const isSpeaking = isPlaying && !isPaused;

  return (
    <motion.div
      initial={{ opacity: 0, y: reduceMotion ? 0 : 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={reduceMotion ? { duration: 0.1 } : { duration: 0.5, delay: 0.4, ease: "easeOut" }}
      whileHover={reduceMotion ? {} : { scale: 1.005 }}
      className="w-full max-w-2xl group"
    >
      <Card className="bg-space-navy/85 border border-space-blue/50 shadow-[0_0_35px_rgba(79,195,247,0.1),inset_0_0_20px_rgba(30,58,95,0.3)] rounded-2xl backdrop-blur-md transition-all duration-300 group-hover:shadow-[0_0_40px_rgba(79,195,247,0.2),inset_0_0_20px_rgba(30,58,95,0.35)] group-hover:border-space-glow/40">
        <CardContent className="p-4 md:p-6 flex flex-col md:flex-row items-center justify-between gap-4">
          
          {/* Controls & Waveform Info */}
          <div className="flex items-center space-x-4">
            {/* Play/Pause Button */}
            <Button
              size="icon"
              onClick={handlePlayPause}
              aria-label={isSpeaking ? "Pause narration" : "Play narration"}
              className="h-12 w-12 rounded-full bg-space-blue hover:bg-space-blue/80 text-space-glow border border-space-glow/20 shadow-md transition-all active:scale-95 flex-shrink-0 focus-visible:ring-2 focus-visible:ring-space-glow focus-visible:outline-none"
            >
              {isSpeaking ? (
                <Pause className="h-5 w-5 fill-space-glow text-space-glow" aria-hidden="true" />
              ) : (
                <Play className="h-5 w-5 fill-space-glow text-space-glow ml-0.5" aria-hidden="true" />
              )}
            </Button>

            {/* Stop Button */}
            <Button
              size="icon"
              variant="outline"
              onClick={handleStop}
              aria-label="Stop narration"
              disabled={!isPlaying}
              className="h-11 w-11 rounded-full border-space-blue/60 hover:bg-space-blue/20 text-space-text hover:text-space-glow transition-all active:scale-95 disabled:opacity-40 disabled:pointer-events-none flex-shrink-0 focus-visible:ring-2 focus-visible:ring-space-glow focus-visible:outline-none"
            >
              <Square className="h-4 w-4 fill-current" aria-hidden="true" />
            </Button>

            {/* Status Information */}
            <div className="space-y-0.5">
              <span className="flex items-center text-xs font-semibold uppercase tracking-wider text-space-muted font-heading">
                <Volume2 className="h-3 w-3 mr-1 text-space-glow" aria-hidden="true" />
                Audio Narration
              </span>
              <p className="text-base font-body text-space-text/90 font-light min-w-[200px]">
                {isSpeaking ? "Narrating your sky story..." : "Press play to hear your story"}
              </p>
            </div>
          </div>

          {/* Animated Waveform Graphic */}
          <div className="flex items-end gap-1.5 h-8 px-4" aria-hidden="true">
            {[0, 1, 2, 3, 4].map((i) => (
              <motion.div
                key={i}
                custom={i}
                variants={barVariants}
                animate={isSpeaking && !reduceMotion ? "animate" : "static"}
                className="w-1.5 bg-space-glow rounded-t-sm shadow-[0_0_8px_rgba(79,195,247,0.5)]"
              />
            ))}
          </div>

        </CardContent>
      </Card>
    </motion.div>
  );
}
