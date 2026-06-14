"use client";

import React, { useState, useEffect } from "react";
import { getSkyPositions } from "@/lib/astronomy";
import { motion } from "framer-motion";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Compass } from "lucide-react";
import { useMotionPreference } from "@/lib/motion-context";

interface StarChartProps {
  lat: number;
  lng: number;
  date?: Date;
  label?: string;
  mode?: "live" | "memory";
}

export default function StarChart({
  lat,
  lng,
  date,
  label = "Tonight's Sky",
  mode = "live",
}: StarChartProps) {
  const [positions, setPositions] = useState<ReturnType<typeof getSkyPositions> | null>(null);
  const { reduceMotion } = useMotionPreference();

  const dateKey = date ? date.getTime() : null;

  useEffect(() => {
    const effectiveDate = dateKey !== null ? new Date(dateKey) : new Date();
    const pos = getSkyPositions(lat, lng, effectiveDate);
    setPositions(pos);
  }, [lat, lng, dateKey]);

  if (!positions) {
    return (
      <div className="w-full max-w-2xl bg-space-navy/80 border border-space-blue/50 rounded-2xl p-6 backdrop-blur-md shadow-lg flex items-center justify-center h-48">
        <p className="text-space-muted text-sm font-body animate-pulse">Calculating sky coordinates...</p>
      </div>
    );
  }

  const { sun, moon } = positions;

  const hasNan = 
    isNaN(sun.azimuthDeg) || 
    isNaN(sun.altitudeDeg) || 
    isNaN(moon.azimuthDeg) || 
    isNaN(moon.altitudeDeg);

  if (hasNan) {
    return (
      <Card className="w-full max-w-2xl bg-space-navy/80 border border-space-blue/50 shadow-[0_0_30px_rgba(79,195,247,0.15),inset_0_0_20px_rgba(30,58,95,0.3)] rounded-2xl backdrop-blur-md overflow-hidden p-6 flex items-center justify-center h-48">
        <p className="text-space-muted text-sm font-body">Unable to compile celestial chart coordinates.</p>
      </Card>
    );
  }

  // Map azimuth (0-360) directly to SVG x-axis (0-320)
  const sunX = (sun.azimuthDeg / 360) * 320;
  const moonX = (moon.azimuthDeg / 360) * 320;

  // Map altitude to y-axis (130 is horizon, 20 is zenith (90deg))
  const sunY = sun.altitudeDeg > 0 
    ? 130 - (sun.altitudeDeg / 90) * 110 
    : 130;

  const moonY = moon.altitudeDeg > 0 
    ? 130 - (moon.altitudeDeg / 90) * 110 
    : 130;

  // Caption logic: prioritize the Moon if Sun is down and Moon is up. Handle past tense for memory mode.
  const isMemory = mode === "memory";
  let caption = "";
  if (!sun.isUp && moon.isUp) {
    caption = isMemory
      ? `The Moon was above the horizon at ${moon.altitudeDeg.toFixed(0)}° altitude, while the Sun was below the horizon.`
      : `The Moon is above the horizon at ${moon.altitudeDeg.toFixed(0)}° altitude, while the Sun is below the horizon.`;
  } else if (sun.isUp && !moon.isUp) {
    caption = isMemory
      ? `The Sun was above the horizon at ${sun.altitudeDeg.toFixed(0)}° altitude, while the Moon was below the horizon.`
      : `The Sun is above the horizon at ${sun.altitudeDeg.toFixed(0)}° altitude, while the Moon is below the horizon.`;
  } else if (sun.isUp && moon.isUp) {
    caption = isMemory
      ? `Both the Sun and Moon were above the horizon.`
      : `Both the Sun and Moon are above the horizon.`;
  } else {
    caption = isMemory
      ? `Both the Sun and Moon were below the horizon.`
      : `Both the Sun and Moon are below the horizon.`;
  }

  return (
    <Card className="w-full max-w-2xl bg-space-navy/80 border border-space-blue/50 shadow-[0_0_30px_rgba(79,195,247,0.15),inset_0_0_20px_rgba(30,58,95,0.3)] rounded-2xl backdrop-blur-md overflow-hidden transition-all duration-300 hover:border-space-glow/40">
      <CardHeader className="border-b border-space-blue/30 p-4 pb-3 flex flex-row items-center justify-between space-y-0">
        <CardTitle className="text-lg font-bold text-space-text font-heading flex items-center gap-2">
          <span className="relative flex h-2 w-2" aria-hidden="true">
            <span className={`relative inline-flex rounded-full h-2 w-2 bg-space-glow ${reduceMotion ? "" : "animate-ping absolute inline-flex h-full w-full opacity-75"}`}></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-space-glow"></span>
          </span>
          {label}
        </CardTitle>
        <Compass className={`h-4 w-4 text-space-glow ${reduceMotion ? "" : "animate-spin-slow"}`} aria-hidden="true" />
      </CardHeader>
      
      <CardContent className="p-4 pt-4 flex flex-col items-center gap-4">
        {/* Sky Position SVG Chart */}
        <div className="w-full bg-space-dark/40 rounded-xl border border-space-blue/20 p-2 overflow-hidden">
          <svg
            viewBox="0 0 320 160"
            className="w-full h-auto overflow-visible select-none"
            aria-label="Celestial positions chart"
          >
            <defs>
              {/* Sun Glow Filter */}
              <filter id="sun-glow" x="-50%" y="-50%" width="200%" height="200%">
                <feGaussianBlur stdDeviation="4" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
              
              {/* Moon Glow Filter */}
              <filter id="moon-glow" x="-50%" y="-50%" width="200%" height="200%">
                <feGaussianBlur stdDeviation="2" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            {/* Stars background - simple decorative points */}
            <g opacity="0.4" className="fill-space-text">
              <circle cx="45" cy="30" r="0.7" />
              <circle cx="120" cy="50" r="0.5" />
              <circle cx="210" cy="25" r="0.8" />
              <circle cx="280" cy="60" r="0.6" />
              <circle cx="85" cy="75" r="0.4" />
              <circle cx="180" cy="85" r="0.6" />
            </g>

            {/* Ambient grid lines */}
            <line x1="0" y1="20" x2="320" y2="20" className="stroke-space-blue/10" strokeDasharray="3,3" />
            <line x1="0" y1="75" x2="320" y2="75" className="stroke-space-blue/10" strokeDasharray="3,3" />

            {/* Horizon Line at y=130 */}
            <line
              x1="0"
              y1="130"
              x2="320"
              y2="130"
              className="stroke-space-blue/50"
              strokeWidth="2"
            />

            {/* Horizon Direction Ticks */}
            <line x1="10" y1="127" x2="10" y2="133" className="stroke-space-blue/50" strokeWidth="1" />
            <text x="10" y="145" textAnchor="middle" fontSize="10" style={{ fontSize: "10px" }} className="fill-space-muted text-[10px] font-medium font-body">E</text>

            <line x1="160" y1="127" x2="160" y2="133" className="stroke-space-blue/50" strokeWidth="1" />
            <text x="160" y="145" textAnchor="middle" fontSize="10" style={{ fontSize: "10px" }} className="fill-space-muted text-[10px] font-medium font-body">S</text>

            <line x1="310" y1="127" x2="310" y2="133" className="stroke-space-blue/50" strokeWidth="1" />
            <text x="310" y="145" textAnchor="middle" fontSize="10" style={{ fontSize: "10px" }} className="fill-space-muted text-[10px] font-medium font-body">W</text>

            {/* Sun Marker */}
            <motion.g
              initial={reduceMotion ? { opacity: sun.isUp ? 1 : 0.3 } : { opacity: 0, scale: 0 }}
              animate={{ opacity: sun.isUp ? 1 : 0.3, scale: 1 }}
              transition={reduceMotion ? { duration: 0.1 } : { duration: 0.8, delay: 0.1, ease: "easeOut" }}
              style={{ transformOrigin: `${sunX}px ${sunY}px` }}
            >
              <circle
                cx={sunX}
                cy={sunY}
                r={8}
                fill="#FFB74D"
                filter={reduceMotion ? undefined : "url(#sun-glow)"}
              />
              {!sun.isUp && (
                <polygon
                  points="-4,-4 0,0 4,-4"
                  transform={`translate(${sunX}, ${sunY - 14})`}
                  fill="#FFB74D"
                />
              )}
              <text
                x={sunX}
                y={sunY + 18}
                textAnchor="middle"
                fontSize="10"
                style={{ fontSize: "10px" }}
                className="fill-space-text/90 text-[10px] font-normal font-body"
              >
                Sun
              </text>
            </motion.g>

            {/* Moon Marker */}
            <motion.g
              initial={reduceMotion ? { opacity: moon.isUp ? 1 : 0.3 } : { opacity: 0, scale: 0 }}
              animate={{ opacity: moon.isUp ? 1 : 0.3, scale: 1 }}
              transition={reduceMotion ? { duration: 0.1 } : { duration: 0.8, delay: 0.3, ease: "easeOut" }}
              style={{ transformOrigin: `${moonX}px ${moonY}px` }}
            >
              <circle
                cx={moonX}
                cy={moonY}
                r={6}
                fill="#E8EAF6"
                filter={reduceMotion ? undefined : "url(#moon-glow)"}
              />
              {!moon.isUp && (
                <polygon
                  points="-3,-3 0,0 3,-3"
                  transform={`translate(${moonX}, ${moonY - 12})`}
                  fill="#E8EAF6"
                />
              )}
              <text
                x={moonX}
                y={moonY + 16}
                textAnchor="middle"
                fontSize="10"
                style={{ fontSize: "10px" }}
                className="fill-space-text/90 text-[10px] font-normal font-body"
              >
                Moon
              </text>
            </motion.g>
          </svg>
        </div>

        {/* Caption */}
        <p className="text-xs text-space-muted font-body font-light text-center leading-relaxed px-2">
          {caption}
        </p>
      </CardContent>
    </Card>
  );
}
