"use client";

import React, { useState, useMemo, useEffect, useRef } from "react";
import { UserLocation } from "@/types/space-data";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { Check, ChevronsUpDown, MapPin, AlertCircle, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";
import { useDebounce } from "use-debounce";
import { motion, AnimatePresence } from "framer-motion";
import {
  getAllCountries,
  getStatesForCountry,
  getCitiesForState,
  getCitiesForCountry,
  findNearestCity,
  CountryOption,
  StateOption,
  CityOption,
} from "@/lib/location-data";

interface LocationSelectorProps {
  onLocationSet: (location: UserLocation) => void;
}

const dropdownVariants = {
  hidden: { opacity: 0, y: -10 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.25, ease: "easeOut" as const } },
  exit: { opacity: 0, y: -10, transition: { duration: 0.2 } },
};

export default function LocationSelector({ onLocationSet }: LocationSelectorProps) {
  // --- Browse Tab State ---
  const [selectedCountry, setSelectedCountry] = useState<CountryOption | null>(null);
  const [selectedState, setSelectedState] = useState<StateOption | null>(null);
  const [selectedCity, setSelectedCity] = useState<CityOption | null>(null);

  const [countryOpen, setCountryOpen] = useState(false);
  const [stateOpen, setStateOpen] = useState(false);
  const [cityOpen, setCityOpen] = useState(false);

  // --- Coordinates Tab State ---
  const [latVal, setLatVal] = useState<string>("");
  const [lngVal, setLngVal] = useState<string>("");
  const [debouncedLat] = useDebounce(latVal, 500);
  const [debouncedLng] = useDebounce(lngVal, 500);
  const [detectedCityLabel, setDetectedCityLabel] = useState<string | null>(null);

  // Load countries once on mount
  const countries = useMemo(() => getAllCountries(), []);

  // Fetch states dynamically when country is selected
  const states = useMemo(() => {
    if (!selectedCountry) return [];
    return getStatesForCountry(selectedCountry.isoCode);
  }, [selectedCountry]);

  // Fetch cities dynamically when state or country changes
  const cities = useMemo(() => {
    if (!selectedCountry) return [];
    if (states.length > 0) {
      if (!selectedState) return [];
      return getCitiesForState(selectedCountry.isoCode, selectedState.isoCode);
    } else {
      return getCitiesForCountry(selectedCountry.isoCode);
    }
  }, [selectedCountry, selectedState, states]);

  const lastReportedCoordsRef = useRef<{ lat: number; lng: number } | null>(null);

  // Handle Coordinates Debounce Trigger
  useEffect(() => {
    if (
      debouncedLat === "" ||
      debouncedLng === "" ||
      debouncedLat === "-" ||
      debouncedLng === "-"
    ) {
      setDetectedCityLabel(null);
      return;
    }

    const lat = parseFloat(debouncedLat);
    const lng = parseFloat(debouncedLng);

    // Validate coordinates range
    if (!isNaN(lat) && lat >= -90 && lat <= 90 && !isNaN(lng) && lng >= -180 && lng <= 180) {
      // Check if coordinates are identical to last reported coords
      if (
        lastReportedCoordsRef.current &&
        lastReportedCoordsRef.current.lat === lat &&
        lastReportedCoordsRef.current.lng === lng
      ) {
        return;
      }

      const nearest = findNearestCity(lat, lng);
      if (nearest) {
        setDetectedCityLabel(`${nearest.name}, ${nearest.countryCode}`);
        onLocationSet({
          latitude: lat,
          longitude: lng,
          city: nearest.name,
          country: nearest.countryCode,
        });
      } else {
        setDetectedCityLabel("Custom Location");
        onLocationSet({
          latitude: lat,
          longitude: lng,
          city: "Unknown City",
          country: "",
        });
      }
      lastReportedCoordsRef.current = { lat, lng };
    } else {
      setDetectedCityLabel(null);
    }
  }, [debouncedLat, debouncedLng, onLocationSet]);

  // --- Manual Coordinate Validation Inputs ---
  const latNum = parseFloat(latVal);
  const lngNum = parseFloat(lngVal);

  const isLatOutOfRange =
    latVal !== "" && latVal !== "-" && (isNaN(latNum) || latNum < -90 || latNum > 90);
  const isLngOutOfRange =
    lngVal !== "" && lngVal !== "-" && (isNaN(lngNum) || lngNum < -180 || lngNum > 180);

  // Browse Selection Trigger handler
  const handleCitySelect = (city: CityOption) => {
    setSelectedCity(city);
    onLocationSet({
      latitude: city.latitude,
      longitude: city.longitude,
      city: city.name,
      country: selectedCountry?.name || "",
    });
    lastReportedCoordsRef.current = { lat: city.latitude, lng: city.longitude };
  };

  return (
    <Card className="w-full max-w-md bg-space-navy/80 border-space-blue/50 text-space-text shadow-2xl backdrop-blur-md">
      <CardHeader className="space-y-1 text-center p-6 pb-4">
        <CardTitle className="text-2xl font-bold tracking-tight text-space-glow font-heading flex items-center justify-center gap-2">
          <MapPin className="h-5 w-5 text-space-glow" /> Stargazing Site
        </CardTitle>
        <CardDescription className="text-space-muted font-body text-sm">
          Pinpoint your location to sync planetary and celestial coordinates.
        </CardDescription>
      </CardHeader>
      <CardContent className="p-6 pt-0">
        <Tabs defaultValue="browse" className="w-full">
          <TabsList className="grid w-full grid-cols-2 mb-6 bg-space-dark/80 border border-space-blue/30 text-space-muted">
            <TabsTrigger
              value="browse"
              className="data-[state=active]:bg-space-blue data-[state=active]:text-space-glow"
            >
              Browse
            </TabsTrigger>
            <TabsTrigger
              value="coordinates"
              className="data-[state=active]:bg-space-blue data-[state=active]:text-space-glow"
            >
              Coordinates
            </TabsTrigger>
          </TabsList>

          {/* TAB 1: BROWSE dropdowns */}
          <TabsContent value="browse" className="space-y-5">
            {/* Step 1: Country Select */}
            <div className="space-y-2">
              <label className="text-xs font-semibold uppercase tracking-wider text-space-muted block">
                Country
              </label>
              <Popover open={countryOpen} onOpenChange={setCountryOpen}>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    role="combobox"
                    aria-expanded={countryOpen}
                    className="w-full justify-between h-11 bg-space-dark/60 border-space-blue/40 hover:bg-space-blue/20 hover:border-space-glow/50 text-space-text text-left font-normal"
                  >
                    {selectedCountry ? selectedCountry.name : "Select Stargazing Country..."}
                    <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50 text-space-glow" />
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-[var(--radix-popover-trigger-width)] p-0 bg-space-dark border border-space-blue/60 shadow-xl z-50 text-space-text">
                  <Command>
                    <CommandInput placeholder="Search countries..." className="border-none focus:ring-0" />
                    <CommandList className="max-h-[220px] overflow-y-auto">
                      <CommandEmpty>No country found.</CommandEmpty>
                      <CommandGroup>
                        {countries.map(country => (
                          <CommandItem
                            key={country.isoCode}
                            value={country.name}
                            onSelect={() => {
                              setSelectedCountry(country);
                              setSelectedState(null);
                              setSelectedCity(null);
                              setCountryOpen(false);
                            }}
                            className="data-[selected=true]:bg-space-blue/40 data-[selected=true]:text-space-glow hover:bg-space-blue/30 cursor-pointer"
                          >
                            <Check
                              className={cn(
                                "mr-2 h-4 w-4 text-space-glow",
                                selectedCountry?.isoCode === country.isoCode
                                  ? "opacity-100"
                                  : "opacity-0"
                              )}
                            />
                            {country.name}
                          </CommandItem>
                        ))}
                      </CommandGroup>
                    </CommandList>
                  </Command>
                </PopoverContent>
              </Popover>
            </div>

            {/* Step 2: State/Region Select (if States exist) */}
            <AnimatePresence mode="wait">
              {selectedCountry && states.length > 0 && (
                <motion.div
                  key="state-select"
                  initial="hidden"
                  animate="visible"
                  exit="hidden"
                  variants={dropdownVariants}
                  className="space-y-2"
                >
                  <label className="text-xs font-semibold uppercase tracking-wider text-space-muted block">
                    State / Province
                  </label>
                  <Popover open={stateOpen} onOpenChange={setStateOpen}>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        role="combobox"
                        aria-expanded={stateOpen}
                        className="w-full justify-between h-11 bg-space-dark/60 border-space-blue/40 hover:bg-space-blue/20 hover:border-space-glow/50 text-space-text text-left font-normal"
                      >
                        {selectedState ? selectedState.name : "Select Subdivision..."}
                        <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50 text-space-glow" />
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-[var(--radix-popover-trigger-width)] p-0 bg-space-dark border border-space-blue/60 shadow-xl z-50 text-space-text">
                      <Command>
                        <CommandInput placeholder="Search states..." className="border-none focus:ring-0" />
                        <CommandList className="max-h-[220px] overflow-y-auto">
                          <CommandEmpty>No states found.</CommandEmpty>
                          <CommandGroup>
                            {states.map(state => (
                              <CommandItem
                                key={state.isoCode}
                                value={state.name}
                                onSelect={() => {
                                  setSelectedState(state);
                                  setSelectedCity(null);
                                  setStateOpen(false);
                                }}
                                className="data-[selected=true]:bg-space-blue/40 data-[selected=true]:text-space-glow hover:bg-space-blue/30 cursor-pointer"
                              >
                                <Check
                                  className={cn(
                                    "mr-2 h-4 w-4 text-space-glow",
                                    selectedState?.isoCode === state.isoCode
                                      ? "opacity-100"
                                      : "opacity-0"
                                  )}
                                />
                                {state.name}
                              </CommandItem>
                            ))}
                          </CommandGroup>
                        </CommandList>
                      </Command>
                    </PopoverContent>
                  </Popover>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Step 3: City Select */}
            <AnimatePresence mode="wait">
              {selectedCountry && (states.length === 0 || selectedState) && (
                <motion.div
                  key="city-select"
                  initial="hidden"
                  animate="visible"
                  exit="hidden"
                  variants={dropdownVariants}
                  className="space-y-2"
                >
                  <label className="text-xs font-semibold uppercase tracking-wider text-space-muted block">
                    City / City Center
                  </label>
                  <Popover open={cityOpen} onOpenChange={setCityOpen}>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        role="combobox"
                        aria-expanded={cityOpen}
                        className="w-full justify-between h-11 bg-space-dark/60 border-space-blue/40 hover:bg-space-blue/20 hover:border-space-glow/50 text-space-text text-left font-normal"
                      >
                        {selectedCity ? selectedCity.name : "Select Celestial City..."}
                        <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50 text-space-glow" />
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-[var(--radix-popover-trigger-width)] p-0 bg-space-dark border border-space-blue/60 shadow-xl z-50 text-space-text">
                      <Command>
                        <CommandInput placeholder="Search cities..." className="border-none focus:ring-0" />
                        <CommandList className="max-h-[220px] overflow-y-auto">
                          <CommandEmpty>No cities found.</CommandEmpty>
                          <CommandGroup>
                            {cities.map(city => (
                              <CommandItem
                                key={`${city.name}-${city.latitude}-${city.longitude}`}
                                value={city.name}
                                onSelect={() => {
                                  handleCitySelect(city);
                                  setCityOpen(false);
                                }}
                                className="data-[selected=true]:bg-space-blue/40 data-[selected=true]:text-space-glow hover:bg-space-blue/30 cursor-pointer"
                              >
                                <Check
                                  className={cn(
                                    "mr-2 h-4 w-4 text-space-glow",
                                    selectedCity?.name === city.name &&
                                      selectedCity?.latitude === city.latitude
                                      ? "opacity-100"
                                      : "opacity-0"
                                  )}
                                />
                                {city.name}
                              </CommandItem>
                            ))}
                          </CommandGroup>
                        </CommandList>
                      </Command>
                    </PopoverContent>
                  </Popover>
                </motion.div>
              )}
            </AnimatePresence>
          </TabsContent>

          {/* TAB 2: COORDINATES manual input */}
          <TabsContent value="coordinates" className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              {/* Latitude Input */}
              <div className="space-y-2">
                <label
                  htmlFor="latitude-input"
                  className="text-xs font-semibold uppercase tracking-wider text-space-muted block"
                >
                  Latitude
                </label>
                <Input
                  id="latitude-input"
                  type="number"
                  step="any"
                  placeholder="e.g. 40.7128"
                  value={latVal}
                  onChange={e => setLatVal(e.target.value)}
                  className={cn(
                    "bg-space-dark/80 text-space-text placeholder:text-space-muted border-space-blue/50 focus:border-space-glow focus:ring-1 focus:ring-space-glow h-11",
                    isLatOutOfRange && "border-red-500 focus:border-red-500 focus:ring-red-500"
                  )}
                />
                {isLatOutOfRange && (
                  <span className="text-[10px] text-red-400 flex items-center gap-1">
                    <AlertCircle className="h-3 w-3" /> Range: -90 to 90
                  </span>
                )}
              </div>

              {/* Longitude Input */}
              <div className="space-y-2">
                <label
                  htmlFor="longitude-input"
                  className="text-xs font-semibold uppercase tracking-wider text-space-muted block"
                >
                  Longitude
                </label>
                <Input
                  id="longitude-input"
                  type="number"
                  step="any"
                  placeholder="e.g. -74.0060"
                  value={lngVal}
                  onChange={e => setLngVal(e.target.value)}
                  className={cn(
                    "bg-space-dark/80 text-space-text placeholder:text-space-muted border-space-blue/50 focus:border-space-glow focus:ring-1 focus:ring-space-glow h-11",
                    isLngOutOfRange && "border-red-500 focus:border-red-500 focus:ring-red-500"
                  )}
                />
                {isLngOutOfRange && (
                  <span className="text-[10px] text-red-400 flex items-center gap-1">
                    <AlertCircle className="h-3 w-3" /> Range: -180 to 180
                  </span>
                )}
              </div>
            </div>

            {/* Nearest City Detection Feedback */}
            <AnimatePresence>
              {detectedCityLabel && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  className="p-3 rounded-lg border border-space-glow/30 bg-space-blue/10 flex items-center justify-between text-xs text-space-glow"
                >
                  <span className="flex items-center gap-2 font-medium">
                    <Sparkles className="h-4 w-4 animate-pulse" />
                    Stargazing Site Identified:
                  </span>
                  <span className="font-semibold">{detectedCityLabel}</span>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Disclaimer Caption */}
            <p className="text-[11px] text-space-muted italic leading-relaxed text-center">
              We&apos;ll use the nearest known city for your story&apos;s location.
            </p>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}
