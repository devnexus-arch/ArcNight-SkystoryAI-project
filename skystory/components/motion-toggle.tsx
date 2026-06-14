"use client";

import React, { useState } from "react";
import { useMotionPreference } from "@/lib/motion-context";
import { Switch } from "@/components/ui/switch";
import { Sparkles, Pause } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function MotionToggle() {
  const { reduceMotion, setReduceMotion } = useMotionPreference();
  const [isHovered, setIsHovered] = useState(false);

  const toggleMotion = () => {
    setReduceMotion(!reduceMotion);
  };

  const ariaLabel = reduceMotion
    ? "Reduced motion is active. Click to enable normal celestial animations."
    : "Celestial animations are active. Click to reduce motion.";

  return (
    <div 
      className="fixed bottom-4 right-4 z-50 flex items-center select-none"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Expandable label and switch panel */}
      <div
        className={`flex items-center gap-3 bg-space-navy/95 border border-space-blue/50 rounded-full py-1.5 px-4 mr-2 shadow-[0_0_20px_rgba(79,195,247,0.2)] backdrop-blur-md transition-all duration-300 ${
          isHovered 
            ? "opacity-100 translate-x-0 scale-100 pointer-events-auto" 
            : "opacity-0 translate-x-4 scale-95 pointer-events-none"
        }`}
      >
        <span className="text-xs text-space-muted font-body font-light whitespace-nowrap">
          Reduce motion
        </span>
        <Switch
          checked={reduceMotion}
          onCheckedChange={setReduceMotion}
          aria-label="Reduce motion toggler"
          className="data-[state=checked]:bg-space-glow data-[state=unchecked]:bg-space-blue/30"
        />
      </div>

      {/* Main trigger button */}
      <Button
        onClick={toggleMotion}
        variant="outline"
        size="icon"
        aria-label={ariaLabel}
        className="h-10 w-10 rounded-full border-space-blue/60 hover:bg-space-blue/20 text-space-glow hover:text-space-glow shadow-[0_0_15px_rgba(79,195,247,0.15)] bg-space-navy/90 backdrop-blur-md transition-all focus-visible:ring-2 focus-visible:ring-space-glow focus-visible:outline-none shrink-0"
      >
        {reduceMotion ? (
          <Pause className="h-4 w-4" aria-hidden="true" />
        ) : (
          <Sparkles className="h-4 w-4" aria-hidden="true" />
        )}
      </Button>
    </div>
  );
}
