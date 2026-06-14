"use client";

import React, { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { AlertCircle, RefreshCw, Home } from "lucide-react";
import { useRouter } from "next/navigation";

interface ErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function Error({ error, reset }: ErrorProps) {
  const router = useRouter();

  useEffect(() => {
    // Log the error to an error reporting service
    console.error("Story Page Boundary Error:", error);
  }, [error]);

  return (
    <div className="w-full min-h-screen bg-space-dark text-space-text flex flex-col items-center justify-center p-4 md:p-8 relative">
      {/* Background glow graphics */}
      <div className="absolute top-1/4 left-1/4 w-[60vw] h-[60vw] rounded-full bg-space-blue/5 blur-[150px] pointer-events-none z-0" aria-hidden="true" />
      <div className="absolute bottom-1/4 right-1/4 w-[50vw] h-[50vw] rounded-full bg-red-950/5 blur-[150px] pointer-events-none z-0" aria-hidden="true" />

      <div className="max-w-md w-full bg-space-navy/80 border border-space-blue/50 rounded-2xl p-8 text-center shadow-2xl backdrop-blur-md space-y-6 relative z-10 animate-fade-in">
        {/* Error icon wrapper */}
        <div className="w-16 h-16 rounded-full bg-red-950/40 border border-red-500/30 flex items-center justify-center text-red-400 mx-auto" aria-hidden="true">
          <AlertCircle className="h-8 w-8" />
        </div>

        {/* Header and description */}
        <div className="space-y-2">
          <h1 className="text-2xl font-bold tracking-tight text-red-400 font-heading">
            Cosmic Transmission Lost
          </h1>
          <p className="text-sm text-space-muted font-body leading-relaxed">
            A spatial anomaly disrupted your stargazing session. We couldn&apos;t safely retrieve the celestial data overhead.
          </p>
          {error.message && (
            <div className="p-3 text-xs bg-red-950/20 border border-red-950/50 rounded-lg text-red-300 font-mono text-left max-h-24 overflow-y-auto mt-4">
              Details: {error.message}
            </div>
          )}
        </div>

        {/* Actions layout */}
        <div className="flex flex-col sm:flex-row gap-3 justify-center w-full pt-4">
          <Button
            onClick={() => reset()}
            aria-label="Retry connection to cosmic stations"
            className="bg-space-blue hover:bg-space-blue/80 text-space-text font-semibold border border-space-glow/20 flex-1 h-11 active:scale-95 transition-all focus-visible:ring-2 focus-visible:ring-space-glow focus-visible:outline-none"
          >
            <RefreshCw className="mr-2 h-4 w-4 text-space-glow" aria-hidden="true" />
            Reconnect
          </Button>

          <Button
            onClick={() => router.push("/")}
            variant="outline"
            aria-label="Go back to home page"
            className="border-space-blue/60 hover:bg-space-blue/20 text-space-glow hover:text-space-glow font-semibold flex-1 h-11 active:scale-95 transition-all focus-visible:ring-2 focus-visible:ring-space-glow focus-visible:outline-none"
          >
            <Home className="mr-2 h-4 w-4" aria-hidden="true" />
            Return Home
          </Button>
        </div>
      </div>
    </div>
  );
}
