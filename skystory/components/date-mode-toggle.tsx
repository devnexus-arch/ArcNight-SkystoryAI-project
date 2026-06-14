"use client";

import React from "react";
import { format } from "date-fns";
import { Calendar as CalendarIcon } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

interface DateModeToggleProps {
  mode: "live" | "memory";
  date: Date | null;
  onModeChange: (mode: "live" | "memory") => void;
  onDateChange: (date: Date) => void;
}

export default function DateModeToggle({
  mode,
  date,
  onModeChange,
  onDateChange,
}: DateModeToggleProps) {
  const today = new Date();
  const minDate = new Date(1990, 0, 1);

  return (
    <div className="w-full space-y-5">
      {/* 1. Segmented Toggle Control (Accessible Tablist) */}
      <div 
        className="flex items-center justify-center p-1 rounded-full bg-[#0a0f1e]/80 border border-[#1e3a5f]/40 w-fit mx-auto"
        role="tablist"
        aria-label="Stargazing Mode Options"
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
            e.preventDefault();
            const nextMode = mode === "live" ? "memory" : "live";
            onModeChange(nextMode);
            // Wait for render, then focus the appropriate tab
            setTimeout(() => {
              const buttons = e.currentTarget.querySelectorAll("button");
              const targetBtn = nextMode === "live" ? buttons[0] : buttons[1];
              if (targetBtn) {
                (targetBtn as HTMLButtonElement).focus();
              }
            }, 0);
          }
        }}
      >
        <button
          type="button"
          role="tab"
          aria-selected={mode === "live"}
          aria-controls="live-mode-content"
          tabIndex={mode === "live" ? 0 : -1}
          onClick={() => onModeChange("live")}
          className={cn(
            "px-6 py-2 rounded-full text-xs md:text-sm font-semibold tracking-wider transition-all duration-300 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4fc3f7] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0a0f1e]",
            mode === "live"
              ? "bg-[#4fc3f7] text-[#0a0f1e] shadow-[0_0_12px_rgba(79,195,247,0.4)] font-bold"
              : "text-[#7986a3] hover:text-[#e8eaf6]"
          )}
        >
          Tonight
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === "memory"}
          aria-controls="memory-mode-content"
          tabIndex={mode === "memory" ? 0 : -1}
          onClick={() => onModeChange("memory")}
          className={cn(
            "px-6 py-2 rounded-full text-xs md:text-sm font-semibold tracking-wider transition-all duration-300 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4fc3f7] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0a0f1e]",
            mode === "memory"
              ? "bg-[#4fc3f7] text-[#0a0f1e] shadow-[0_0_12px_rgba(79,195,247,0.4)] font-bold"
              : "text-[#7986a3] hover:text-[#e8eaf6]"
          )}
        >
          Sky-versary
        </button>
      </div>

      {/* 2. Date Input (Framer Motion fade + slide down when Sky-versary is active) */}
      <AnimatePresence mode="wait">
        {mode === "memory" && (
          <motion.div
            key="date-picker-section"
            id="memory-mode-content"
            role="tabpanel"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.3, ease: "easeOut" }}
            className="flex flex-col items-center space-y-2.5 text-center w-full"
          >
            <label className="text-xs font-semibold uppercase tracking-wider text-[#7986a3]">
              Pick a date that means something to you
            </label>

            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  aria-label={date ? `Selected date is ${format(date, "PPP")}. Click to change.` : "Select a custom date for your sky-versary"}
                  className={cn(
                    "w-[260px] justify-start text-left font-normal bg-[#0a0f1e]/80 border-[#1e3a5f]/60 hover:bg-[#13182C] text-[#e8eaf6] h-11 transition-all rounded-xl focus-visible:ring-2 focus-visible:ring-[#4fc3f7] focus-visible:outline-none",
                    !date && "text-[#7986a3]"
                  )}
                >
                  <CalendarIcon className="mr-2 h-4 w-4 text-[#4fc3f7]" />
                  {date ? format(date, "PPP") : <span>Select Date...</span>}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0 bg-[#0a0f1e] border-[#1e3a5f]/60 shadow-2xl rounded-2xl z-50">
                <Calendar
                  mode="single"
                  selected={date || undefined}
                  onSelect={d => {
                    if (d) onDateChange(d);
                  }}
                  disabled={d => d > today || d < minDate}
                  className="bg-[#0a0f1e] text-[#e8eaf6] border border-[#1e3a5f]/40 rounded-2xl"
                />
              </PopoverContent>
            </Popover>

            <p className="text-[11px] text-[#7986a3] italic">
              We&apos;ll show you what the sky looked like that night.
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
