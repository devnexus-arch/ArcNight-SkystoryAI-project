"use client";

import React from "react";
import { cn } from "@/lib/utils";

import { useMotionPreference } from "@/lib/motion-context";

interface DeepSkyOverlayProps {
  className?: string;
  intensity?: number;
}

export default function DeepSkyOverlay({ className, intensity = 1 }: DeepSkyOverlayProps) {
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
      {/* Soft Cosmic Nebula 1 */}
      <div
        className="absolute bottom-[-10%] right-[10%] w-[80vw] h-[70vh] rounded-full mix-blend-screen animate-nebula-slow"
        style={{
          background: "radial-gradient(circle at center, rgba(88, 28, 135, 0.15) 0%, rgba(30, 27, 75, 0.05) 50%, transparent 100%)",
          filter: "blur(90px)",
        }}
      />
      
      {/* Soft Cosmic Nebula 2 */}
      <div
        className="absolute top-[20%] left-[-10%] w-[70vw] h-[60vh] rounded-full mix-blend-screen animate-nebula-slower"
        style={{
          background: "radial-gradient(circle at center, rgba(30, 58, 138, 0.2) 0%, rgba(15, 23, 42, 0.05) 60%, transparent 100%)",
          filter: "blur(100px)",
        }}
      />

      <style>{`
        @keyframes nebula-drift {
          0%, 100% {
            transform: translate(0, 0) scale(1);
          }
          50% {
            transform: translate(-5%, 5%) scale(1.1);
          }
        }

        @keyframes nebula-drift-alt {
          0%, 100% {
            transform: translate(0, 0) scale(1.05);
          }
          50% {
            transform: translate(6%, -4%) scale(0.95);
          }
        }

        .animate-nebula-slow {
          animation: ${reduceMotion ? "none !important" : "nebula-drift 25s ease-in-out infinite"};
        }

        .animate-nebula-slower {
          animation: ${reduceMotion ? "none !important" : "nebula-drift-alt 35s ease-in-out infinite"};
        }

        @media (prefers-reduced-motion: reduce) {
          .animate-nebula-slow,
          .animate-nebula-slower {
            animation: none !important;
          }
        }
      `}</style>
    </div>
  );
}
