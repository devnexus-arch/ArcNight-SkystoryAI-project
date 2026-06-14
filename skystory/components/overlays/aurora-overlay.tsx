"use client";

import React from "react";
import { cn } from "@/lib/utils";

import { useMotionPreference } from "@/lib/motion-context";

interface AuroraOverlayProps {
  className?: string;
  intensity?: number;
}

export default function AuroraOverlay({ className, intensity = 1 }: AuroraOverlayProps) {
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
      {/* Shape 1: Green Aurora (top left drift) */}
      <div
        className="absolute top-[-25%] left-[-15%] w-[80vw] h-[60vh] rounded-[40%_60%_70%_30%_/_50%_60%_40%_50%] mix-blend-screen animate-aurora-1"
        style={{
          background: "radial-gradient(ellipse at center, rgba(74, 222, 128, 0.8) 0%, rgba(45, 212, 191, 0.2) 50%, transparent 100%)",
          filter: "blur(70px)",
        }}
      />

      {/* Shape 2: Teal Aurora (top right drift) */}
      <div
        className="absolute top-[10%] right-[-20%] w-[70vw] h-[65vh] rounded-[50%_40%_60%_50%_/_40%_50%_60%_40%] mix-blend-screen animate-aurora-2"
        style={{
          background: "radial-gradient(ellipse at center, rgba(45, 212, 191, 0.7) 0%, rgba(167, 139, 250, 0.2) 60%, transparent 100%)",
          filter: "blur(80px)",
        }}
      />

      {/* Shape 3: Purple Aurora (bottom center-left drift) */}
      <div
        className="absolute bottom-[-20%] left-[5%] w-[90vw] h-[55vh] rounded-[60%_30%_50%_60%_/_50%_40%_60%_50%] mix-blend-screen animate-aurora-3"
        style={{
          background: "radial-gradient(ellipse at center, rgba(167, 139, 250, 0.6) 0%, rgba(74, 222, 128, 0.15) 50%, transparent 100%)",
          filter: "blur(75px)",
        }}
      />

      <style>{`
        @keyframes aurora-drift-1 {
          0%, 100% {
            transform: translate(0, 0) scale(1) rotate(0deg);
            opacity: 0.08;
          }
          50% {
            transform: translate(12%, 8%) scale(1.1) rotate(5deg);
            opacity: 0.15;
          }
        }
        @keyframes aurora-drift-2 {
          0%, 100% {
            transform: translate(0, 0) scale(1.05) rotate(0deg);
            opacity: 0.09;
          }
          50% {
            transform: translate(-10%, -6%) scale(0.95) rotate(-6deg);
            opacity: 0.14;
          }
        }
        @keyframes aurora-drift-3 {
          0%, 100% {
            transform: translate(0, 0) scale(1) rotate(0deg);
            opacity: 0.07;
          }
          50% {
            transform: translate(8%, 10%) scale(1.08) rotate(4deg);
            opacity: 0.13;
          }
        }

        .animate-aurora-1 {
          animation: ${reduceMotion ? "none !important" : "aurora-drift-1 26s ease-in-out infinite"};
        }
        .animate-aurora-2 {
          animation: ${reduceMotion ? "none !important" : "aurora-drift-2 32s ease-in-out infinite"};
        }
        .animate-aurora-3 {
          animation: ${reduceMotion ? "none !important" : "aurora-drift-3 21s ease-in-out infinite"};
        }

        @media (prefers-reduced-motion: reduce) {
          .animate-aurora-1,
          .animate-aurora-2,
          .animate-aurora-3 {
            animation: none !important;
          }
        }
      `}</style>
    </div>
  );
}
