"use client";

import React, { createContext, useContext, useState, useEffect } from "react";

import { MotionConfig } from "framer-motion";

interface MotionContextType {
  reduceMotion: boolean;
  setReduceMotion: (reduce: boolean) => void;
}

const MotionContext = createContext<MotionContextType>({
  reduceMotion: false,
  setReduceMotion: () => {},
});

export function MotionProvider({ children }: { children: React.ReactNode }) {
  const [reduceMotion, setReduceMotion] = useState(false);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
      setReduceMotion(mediaQuery.matches);

      const handleChange = (e: MediaQueryListEvent) => {
        setReduceMotion(e.matches);
      };

      mediaQuery.addEventListener("change", handleChange);
      return () => mediaQuery.removeEventListener("change", handleChange);
    }
  }, []);

  // Update data-reduce-motion attribute on html element for CSS selectors
  useEffect(() => {
    if (typeof document !== "undefined") {
      if (reduceMotion) {
        document.documentElement.setAttribute("data-reduce-motion", "true");
      } else {
        document.documentElement.removeAttribute("data-reduce-motion");
      }
    }
  }, [reduceMotion]);

  return (
    <MotionContext.Provider value={{ reduceMotion, setReduceMotion }}>
      <MotionConfig reducedMotion={reduceMotion ? "always" : "user"}>
        {children}
      </MotionConfig>
    </MotionContext.Provider>
  );
}

export function useMotionPreference() {
  return useContext(MotionContext);
}
