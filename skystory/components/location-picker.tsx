"use client";

import React, { useState } from "react";
import dynamic from "next/dynamic";
import LocationSelector from "./location-selector";
import { UserLocation } from "@/types/space-data";

// Lightweight placeholder skeleton for the globe picker
function GlobeLoadingSkeleton() {
  return (
    <div className="flex h-full w-full items-center justify-center bg-transparent min-h-[350px] md:min-h-[420px]">
      <div className="relative flex items-center justify-center">
        <div className="absolute h-40 w-40 animate-ping rounded-full bg-[#4fc3f7]/20" />
        <div className="h-32 w-32 animate-pulse rounded-full border border-[#4fc3f7]/30 bg-[#4fc3f7]/10 shadow-[0_0_30px_rgba(79,195,247,0.3)]" />
      </div>
    </div>
  );
}

// Dynamically import GlobePicker so it does not block main bundle loading
const GlobePicker = dynamic(() => import("./globe-picker"), {
  ssr: false,
  loading: () => <GlobeLoadingSkeleton />,
});

interface LocationPickerProps {
  onLocationSet: (location: UserLocation) => void;
}

export default function LocationPicker({ onLocationSet }: LocationPickerProps) {
  const [selectedLocation, setSelectedLocation] = useState<{
    lat: number;
    lng: number;
    city: string;
  } | null>(null);

  // Triggered when a complete valid location is chosen in the selector
  const handleLocationChange = (location: UserLocation) => {
    if (
      !selectedLocation ||
      location.latitude !== selectedLocation.lat ||
      location.longitude !== selectedLocation.lng
    ) {
      setSelectedLocation({
        lat: location.latitude,
        lng: location.longitude,
        city: location.city,
      });
      onLocationSet(location);
    }
  };

  return (
    <div className="w-full flex flex-col md:grid md:grid-cols-5 gap-6 items-stretch max-w-5xl mx-auto">
      {/* Left Column: Location Selector (col-span-2) */}
      <div className="md:col-span-2 flex flex-col justify-start">
        <LocationSelector onLocationSet={handleLocationChange} />
      </div>

      {/* Right Column: 3D Globe Visualization Container (col-span-3) */}
      <div className="md:col-span-3 min-h-[350px] md:min-h-[420px] rounded-3xl border border-[#1e3a5f]/40 bg-[#0a0f1e]/40 shadow-2xl overflow-hidden relative backdrop-blur-sm flex flex-col justify-center">
        <GlobePicker selectedLocation={selectedLocation} />
      </div>
    </div>
  );
}

