"use client";

import React from "react";
import { SpaceData } from "@/types/space-data";
import AuroraOverlay from "./aurora-overlay";
import MoonglowOverlay from "./moonglow-overlay";
import DeepSkyOverlay from "./deep-sky-overlay";

interface AtmosphereWrapperProps {
  spaceData: SpaceData | null;
  children: React.ReactNode;
}

export default function AtmosphereWrapper({ spaceData, children }: AtmosphereWrapperProps) {
  if (!spaceData) {
    return <>{children}</>;
  }

  const showAurora =
    !!spaceData.solar &&
    (spaceData.solar.activity === "High" || spaceData.solar.activity === "Severe");

  const showMoonglow = !!spaceData.moon && spaceData.moon.illumination >= 95;

  const showDeepSky = !!spaceData.moon && spaceData.moon.illumination <= 5;

  // Count how many overlays are active
  const activeCount = [showAurora, showMoonglow, showDeepSky].filter(Boolean).length;
  const intensity = activeCount > 1 ? 0.6 : 1.0;

  return (
    <>
      {showAurora && <AuroraOverlay intensity={intensity} />}
      {showMoonglow && <MoonglowOverlay intensity={intensity} />}
      {showDeepSky && <DeepSkyOverlay intensity={intensity} />}
      <div className="relative z-10 w-full h-full">{children}</div>
    </>
  );
}
