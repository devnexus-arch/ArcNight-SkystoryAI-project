"use client";

import React, { useState } from "react";
import { UserLocation } from "@/types/space-data";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { MapPin, Search, Loader2 } from "lucide-react";

interface LocationInputProps {
  onLocationSet: (location: UserLocation) => void;
  isLoading: boolean;
}

/**
 * A user location selection component. Provides two options:
 * 1. Automatic location detection via the browser Geolocation API and reverse geocoding.
 * 2. Manual search via city name with forward geocoding.
 */
export default function LocationInput({ onLocationSet, isLoading }: LocationInputProps) {
  const [isDetecting, setIsDetecting] = useState(false);
  const [isGeocoding, setIsGeocoding] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [cityName, setCityName] = useState("");

  const handleDetectLocation = () => {
    if (!navigator.geolocation) {
      setError("Geolocation is not supported by your browser.");
      return;
    }

    setIsDetecting(true);
    setError(null);

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          const { latitude, longitude } = position.coords;

          // Reverse geocoding using Nominatim (OpenStreetMap)
          const response = await fetch(
            `https://nominatim.openstreetmap.org/reverse?lat=${latitude}&lon=${longitude}&format=json`,
            {
              headers: {
                "User-Agent": "SkyStoryAI/1.0",
              },
            }
          );

          if (!response.ok) {
            throw new Error("Unable to resolve location name.");
          }

          const data = await response.json();
          const address = data.address || {};
          
          // Fallback parsing for city name
          const city =
            address.city ||
            address.town ||
            address.village ||
            address.suburb ||
            address.county ||
            "Unknown Location";
          
          const country = address.country || "";

          onLocationSet({
            latitude,
            longitude,
            city,
            country,
          });
        } catch {
          setError("Could not resolve your city. Please enter it manually.");
        } finally {
          setIsDetecting(false);
        }
      },
      (err) => {
        if (err.code === err.PERMISSION_DENIED) {
          setError("Location access denied. Please enter your city manually.");
        } else {
          setError("Position unavailable. Please search manually.");
        }
        setIsDetecting(false);
      },
      { timeout: 10000 }
    );
  };

  const handleManualSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cityName.trim()) return;

    setIsGeocoding(true);
    setError(null);

    try {
      // Forward geocoding using Nominatim (OpenStreetMap)
      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(cityName)}&format=json&limit=1`,
        {
          headers: {
            "User-Agent": "SkyStoryAI/1.0",
          },
        }
      );

      if (!response.ok) {
        throw new Error("Geocoding search failed.");
      }

      const data = await response.json();

      if (!Array.isArray(data) || data.length === 0) {
        throw new Error("City not found. Try checking the spelling or specifying a region.");
      }

      const result = data[0];
      const displayName = result.display_name || "";
      const segments = displayName.split(",");
      
      const city = segments[0]?.trim() || cityName;
      const country = segments[segments.length - 1]?.trim() || "";
      const latitude = parseFloat(result.lat);
      const longitude = parseFloat(result.lon);

      if (isNaN(latitude) || isNaN(longitude)) {
        throw new Error("Invalid coordinates returned.");
      }

      onLocationSet({
        latitude,
        longitude,
        city,
        country,
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to search location. Please try again.";
      setError(msg);
    } finally {
      setIsGeocoding(false);
    }
  };

  const activeLoading = isLoading || isDetecting || isGeocoding;

  return (
    <Card className="w-full max-w-md bg-space-navy/80 border-space-blue/50 text-space-text shadow-2xl backdrop-blur-md">
      <CardHeader className="space-y-1 text-center p-4 md:p-6">
        <CardTitle className="text-2xl font-bold tracking-tight text-space-glow font-heading">
          Where Are You Stargazing?
        </CardTitle>
        <CardDescription className="text-space-muted font-body text-sm font-light">
          Enter your location to reveal the cosmic alignments overhead tonight.
        </CardDescription>
      </CardHeader>
      <CardContent className="p-4 md:p-6 pt-0 space-y-6">
        {/* Detection Button */}
        <Button
          onClick={handleDetectLocation}
          disabled={activeLoading}
          aria-label="Detect your current location automatically"
          className="w-full h-11 bg-space-blue hover:bg-space-blue/80 text-space-text font-semibold border border-space-glow/30 shadow-lg transition-all duration-300 relative group overflow-hidden active:scale-95 focus-visible:ring-2 focus-visible:ring-space-glow focus-visible:outline-none animate-shimmer-sweep"
        >
          {isDetecting ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin text-space-glow" aria-hidden="true" />
              Scanning Coordinates...
            </>
          ) : (
            <>
              <MapPin className="mr-2 h-4 w-4 text-space-glow group-hover:animate-bounce" aria-hidden="true" />
              Detect My Location
            </>
          )}
        </Button>

        {/* Divider */}
        <div className="relative flex items-center justify-center">
          <div className="absolute inset-0 flex items-center" aria-hidden="true">
            <div className="w-full border-t border-space-blue/30" />
          </div>
          <span className="relative px-3 text-xs uppercase bg-space-navy text-space-muted font-semibold tracking-wider">
            OR
          </span>
        </div>

        {/* Manual Form */}
        <form onSubmit={handleManualSearch} className="space-y-4">
          <div className="relative flex items-center">
            <Input
              type="text"
              placeholder="Enter your city (e.g. Mumbai)"
              aria-label="City name to search"
              value={cityName}
              onChange={(e) => setCityName(e.target.value)}
              disabled={activeLoading}
              className="w-full h-11 bg-space-dark/80 border-space-blue/60 text-space-text placeholder:text-space-muted focus:border-space-glow focus:ring-1 focus:ring-space-glow pr-14 text-base focus-visible:ring-2 focus-visible:ring-space-glow focus-visible:outline-none"
            />
            <Button
              type="submit"
              disabled={activeLoading || !cityName.trim()}
              aria-label="Search coordinates for entered city"
              className="absolute right-0 top-0 h-11 w-11 bg-transparent hover:bg-space-blue/20 text-space-glow transition-all rounded-r-md rounded-l-none border-l border-space-blue/30 active:scale-95 flex items-center justify-center p-0 focus-visible:ring-2 focus-visible:ring-space-glow focus-visible:outline-none"
            >
              {isGeocoding ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <Search className="h-4 w-4" aria-hidden="true" />
              )}
            </Button>
          </div>
        </form>

        {/* Error Feedback */}
        {error && (
          <div className="p-3 text-sm rounded-lg border border-red-500/20 bg-red-950/20 text-red-400 text-center animate-fade-in font-body">
            {error}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
