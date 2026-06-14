"use client";

import React from "react";
import { cn } from "@/lib/utils";

import { useMotionPreference } from "@/lib/motion-context";

interface MoonglowOverlayProps {
  className?: string;
  intensity?: number;
}

export default function MoonglowOverlay({ className, intensity = 1 }: MoonglowOverlayProps) {
  const { reduceMotion } = useMotionPreference();
  return (
    <div
      className={cn(
        "fixed inset-0 pointer-events-none overflow-hidden z-0 select-none",
        className
      )}
      style={{ opacity: intensity }}
      aria-hidden="true"
    >
      <div
        className="absolute inset-0 animate-moonglow"
        style={{
          background: "radial-gradient(circle at 50% 0%, rgba(232, 234, 246, 0.12) 0%, transparent 60%)",
        }}
      />

      <style>{`
        @keyframes moonglow-pulse {
          0%, 100% {
            opacity: 0.08;
          }
          50% {
            opacity: 0.15;
          }
        }

        .animate-moonglow {
          animation: ${reduceMotion ? "none !important" : "moonglow-pulse 8s ease-in-out infinite"};
          opacity: ${reduceMotion ? "1 !important" : "unset"};
        }

        @media (prefers-reduced-motion: reduce) {
          .animate-moonglow {
            animation: none !important;
            opacity: 1 !important;
          }
        }
      `}</style>
    </div>
  );
}
