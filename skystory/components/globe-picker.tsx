"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import type { GlobeMethods } from "react-globe.gl";
import { useMotionPreference } from "@/lib/motion-context";

interface Location {
  lat: number;
  lng: number;
  city: string;
}

interface GlobePickerProps {
  selectedLocation: Location | null;
  onGlobeReady?: () => void;
}

// Loading skeleton displayed while react-globe.gl is dynamically importing or not yet in view
function GlobeSkeleton() {
  return (
    <div className="flex h-full w-full items-center justify-center bg-transparent">
      <div className="relative flex items-center justify-center">
        {/* Outer cosmic ripple */}
        <div className="absolute h-40 w-40 animate-ping rounded-full bg-[#4fc3f7]/20" />
        {/* Inner pulsing planet-like sphere */}
        <div className="h-32 w-32 animate-pulse rounded-full border border-[#4fc3f7]/30 bg-[#4fc3f7]/10 shadow-[0_0_30px_rgba(79,195,247,0.3)]" />
      </div>
    </div>
  );
}

// Dynamically import react-globe.gl with SSR disabled since it relies on WebGL and the browser window object
const Globe = dynamic(() => import("react-globe.gl"), {
  ssr: false,
  loading: () => <GlobeSkeleton />,
});

export default function GlobePicker({ selectedLocation, onGlobeReady }: GlobePickerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const globeRef = useRef<GlobeMethods | undefined>(undefined);
  const [dimensions, setDimensions] = useState({ width: 0, height: 0 });
  const [isGlobeReady, setIsGlobeReady] = useState(false);
  const [pointRadius, setPointRadius] = useState(0.6);
  const [isInView, setIsInView] = useState(false);
  const { reduceMotion } = useMotionPreference();

  // Lazy-load the 3D globe only when it scrolls into view (using IntersectionObserver)
  useEffect(() => {
    if (!containerRef.current) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsInView(true);
          observer.disconnect(); // Once loaded, keep it mounted
        }
      },
      { rootMargin: "100px" } // Load slightly before it enters the viewport
    );
    observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, []);

  // Synchronize component dimensions with container sizing using ResizeObserver
  useEffect(() => {
    if (!containerRef.current) return;
    const container = containerRef.current;

    // Set initial size
    setDimensions({
      width: container.clientWidth || 300,
      height: container.clientHeight || 300,
    });

    const resizeObserver = new ResizeObserver(entries => {
      if (!entries || entries.length === 0) return;
      const { width, height } = entries[0].contentRect;
      setDimensions({ width, height });
    });

    resizeObserver.observe(container);

    return () => {
      resizeObserver.disconnect();
    };
  }, []);

  const selectedLat = selectedLocation?.lat;
  const selectedLng = selectedLocation?.lng;
  const hasLocation = !!selectedLocation;

  // Pulsing animation for the point marker (pings between 0.4 and 0.8 radius)
  useEffect(() => {
    if (!hasLocation || reduceMotion) return;

    setPointRadius(0.4);
    const interval = setInterval(() => {
      setPointRadius(prev => (prev === 0.4 ? 0.8 : 0.4));
    }, 800);

    return () => clearInterval(interval);
  }, [hasLocation, selectedLat, selectedLng, reduceMotion]);

  // Initial setup when the Globe first loads
  const handleGlobeReady = () => {
    setIsGlobeReady(true);

    if (globeRef.current) {
      // Set initial wide view camera position (altitude ~2.5)
      globeRef.current.pointOfView({ lat: 0, lng: 0, altitude: 2.5 });

      // Apply initial rotation state
      const controls = globeRef.current.controls();
      if (controls) {
        controls.autoRotate = reduceMotion ? false : !hasLocation;
        controls.autoRotateSpeed = 0.3;
      }
    }

    if (onGlobeReady) {
      onGlobeReady();
    }
  };

  // Manage camera movement and auto-rotation states when selectedLocation changes
  useEffect(() => {
    if (!isGlobeReady || !globeRef.current) return;

    const globe = globeRef.current;
    const controls = globe.controls();

    if (hasLocation && selectedLat !== undefined && selectedLng !== undefined) {
      // Stop auto-rotation when a location is active
      if (controls) {
        controls.autoRotate = false;
      }

      // Fly to the coordinates (altitude ~1.5, 1000ms transition)
      globe.pointOfView(
        {
          lat: selectedLat,
          lng: selectedLng,
          altitude: 1.5,
        },
        1000
      );
    } else {
      // Resume slow auto-rotation if no location is selected and reduceMotion is false
      if (controls) {
        controls.autoRotate = !reduceMotion;
        controls.autoRotateSpeed = 0.3;
      }
    }
  }, [hasLocation, selectedLat, selectedLng, isGlobeReady, reduceMotion]);

  // Dynamically update auto-rotation controls on reduceMotion preference change on the fly
  useEffect(() => {
    if (!isGlobeReady || !globeRef.current) return;
    const controls = globeRef.current.controls();
    if (controls) {
      if (reduceMotion) {
        controls.autoRotate = false;
      } else {
        controls.autoRotate = !hasLocation;
      }
    }
  }, [reduceMotion, isGlobeReady, hasLocation]);

  // Map the single selected location to pointsData array
  const pointsData = selectedLocation
    ? [
        {
          lat: selectedLocation.lat,
          lng: selectedLocation.lng,
          name: selectedLocation.city,
        },
      ]
    : [];

  return (
    <div ref={containerRef} className="relative h-full w-full overflow-hidden bg-transparent">
      {isInView && dimensions.width > 0 && dimensions.height > 0 ? (
        <Globe
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          ref={globeRef as any}
          width={dimensions.width}
          height={dimensions.height}
          globeImageUrl="//unpkg.com/three-globe/example/img/earth-night.jpg"
          backgroundColor="rgba(0,0,0,0)"
          showAtmosphere={true}
          atmosphereColor="#4fc3f7"
          atmosphereAltitude={0.15}
          pointsData={pointsData}
          pointLat="lat"
          pointLng="lng"
          pointColor={() => "#4fc3f7"}
          pointAltitude={0.02}
          pointRadius={pointRadius}
          onGlobeReady={handleGlobeReady}
        />
      ) : (
        <GlobeSkeleton />
      )}
    </div>
  );
}
