import React from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { Separator } from "@/components/ui/separator";

export default function Loading() {
  return (
    <div className="w-full flex flex-col items-center justify-start p-4 md:p-8 min-h-screen bg-space-dark text-space-text">
      {/* Background visual overlay glows */}
      <div className="fixed top-[-10%] left-[-10%] w-[50vw] h-[50vw] rounded-full bg-space-blue/10 blur-[120px] pointer-events-none z-[-1]" aria-hidden="true" />
      <div className="fixed bottom-[-10%] right-[-10%] w-[50vw] h-[50vw] rounded-full bg-space-glow/5 blur-[120px] pointer-events-none z-[-1]" aria-hidden="true" />

      <main className="flex-1 flex flex-col items-center justify-center w-full max-w-4xl py-6">
        <div className="flex flex-col items-center gap-8 w-full">
          {/* Header Skeleton */}
          <div className="flex flex-col sm:flex-row justify-between items-center w-full max-w-2xl gap-4 border-b border-space-blue/30 pb-6">
            <div className="text-center sm:text-left space-y-2">
              <div className="flex items-center justify-center sm:justify-start space-x-2">
                <Skeleton className="h-4 w-4 bg-space-blue/50 rounded-full" />
                <Skeleton className="h-6 w-36 bg-space-blue/50" />
              </div>
              <Skeleton className="h-3 w-56 bg-space-blue/50" />
            </div>
            <Skeleton className="h-11 w-44 bg-space-blue/50 rounded-md" />
          </div>

          {/* Skeletons Layout */}
          <div className="flex flex-col items-center gap-8 w-full animate-pulse">
            {/* SkyStoryCard Loader */}
            <div className="w-full max-w-2xl border border-space-blue/50 bg-space-navy/80 rounded-2xl p-6 space-y-4">
              <div className="flex items-center justify-between border-b border-space-blue/30 pb-4">
                <div className="flex items-center space-x-3 w-1/2">
                  <Skeleton className="h-3 w-3 rounded-full bg-space-blue/50" />
                  <Skeleton className="h-6 w-32 bg-space-blue/50" />
                </div>
                <Skeleton className="h-5 w-5 rounded-full bg-space-blue/50" />
              </div>
              <div className="space-y-3 pt-2">
                <Skeleton className="h-4 w-full bg-space-blue/50" />
                <Skeleton className="h-4 w-[96%] bg-space-blue/50" />
                <Skeleton className="h-4 w-[98%] bg-space-blue/50" />
                <Skeleton className="h-4 w-[85%] bg-space-blue/50" />
              </div>
            </div>
            <Separator className="w-full max-w-2xl bg-space-blue/20" />

            {/* WhyTonightCard Loader */}
            <div className="w-full max-w-2xl border border-space-blue/50 bg-space-navy/80 rounded-2xl p-6 space-y-4">
              <div className="flex items-center space-x-3 border-b border-space-blue/30 pb-4">
                <Skeleton className="h-5 w-5 rounded-full bg-space-blue/50" />
                <Skeleton className="h-6 w-48 bg-space-blue/50" />
              </div>
              <div className="space-y-4 pt-2">
                <div className="flex items-center space-x-3">
                  <Skeleton className="h-2.5 w-2.5 rounded-full bg-space-blue/50 flex-shrink-0" />
                  <Skeleton className="h-4 w-[80%] bg-space-blue/50" />
                </div>
                <div className="flex items-center space-x-3">
                  <Skeleton className="h-2.5 w-2.5 rounded-full bg-space-blue/50 flex-shrink-0" />
                  <Skeleton className="h-4 w-[75%] bg-space-blue/50" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
