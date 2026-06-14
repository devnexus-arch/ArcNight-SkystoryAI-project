"use client";

import React from "react";
import { SkyStory } from "@/types/space-data";
import { motion } from "framer-motion";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Sparkles } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { useMotionPreference } from "@/lib/motion-context";

interface WhyTonightCardProps {
  story?: SkyStory;
  isLoading?: boolean;
}

/**
 * Renders the bullet points describing what is unique about tonight's sky
 * along with a highlighted interesting space fact.
 */
export default function WhyTonightCard({ story, isLoading }: WhyTonightCardProps) {
  const { reduceMotion } = useMotionPreference();

  // Staggered animation variants for the container of items
  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: reduceMotion ? 0 : 0.15,
        delayChildren: reduceMotion ? 0 : 0.1,
      },
    },
  };

  // Animation variants for each individual bullet item sliding in from the left
  const itemVariants = reduceMotion 
    ? {
        hidden: { opacity: 0 },
        show: { opacity: 1, transition: { duration: 0.1 } }
      }
    : {
        hidden: { x: -20, opacity: 0 },
        show: {
          x: 0,
          opacity: 1,
          transition: {
            type: "spring" as const,
            stiffness: 80,
            damping: 12,
          },
        },
      };

  if (isLoading || !story) {
    return (
      <div className="w-full max-w-2xl">
        <Card className="bg-space-navy/80 border border-space-blue/50 shadow-[0_0_30px_rgba(79,195,247,0.15),inset_0_0_20px_rgba(30,58,95,0.3)] rounded-2xl backdrop-blur-md overflow-hidden">
          <CardHeader className="border-b border-space-blue/30 p-4 md:p-6">
            <div className="flex items-center space-x-3">
              <Skeleton className="h-5 w-5 rounded-full bg-space-blue/50" />
              <Skeleton className="h-6 w-48 bg-space-blue/50" />
            </div>
          </CardHeader>
          
          <CardContent className="p-4 md:p-6 space-y-6">
            <div className="space-y-4">
              <div className="flex items-center space-x-3">
                <Skeleton className="h-2.5 w-2.5 rounded-full bg-space-blue/50 flex-shrink-0" />
                <Skeleton className="h-4 w-[90%] bg-space-blue/50" />
              </div>
              <div className="flex items-center space-x-3">
                <Skeleton className="h-2.5 w-2.5 rounded-full bg-space-blue/50 flex-shrink-0" />
                <Skeleton className="h-4 w-[85%] bg-space-blue/50" />
              </div>
              <div className="flex items-center space-x-3">
                <Skeleton className="h-2.5 w-2.5 rounded-full bg-space-blue/50 flex-shrink-0" />
                <Skeleton className="h-4 w-[88%] bg-space-blue/50" />
              </div>
            </div>

            <div className="mt-8 p-4 rounded-xl bg-space-blue/10 border-l-4 border-space-glow/30 space-y-2">
              <Skeleton className="h-3 w-24 bg-space-blue/50" />
              <Skeleton className="h-4 w-[95%] bg-space-blue/50" />
              <Skeleton className="h-4 w-[70%] bg-space-blue/50" />
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }
  return (
    <motion.div
      initial={{ opacity: 0, y: reduceMotion ? 0 : 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={reduceMotion ? { duration: 0.1 } : { duration: 0.6, delay: 0.2, ease: "easeOut" }}
      whileHover={reduceMotion ? {} : { scale: 1.005 }}
      className="w-full max-w-2xl group"
    >
      <Card className="bg-space-navy/80 border border-space-blue/50 shadow-[0_0_30px_rgba(79,195,247,0.15),inset_0_0_20px_rgba(30,58,95,0.3)] rounded-2xl backdrop-blur-md overflow-hidden transition-all duration-300 group-hover:shadow-[0_0_35px_rgba(79,195,247,0.25),inset_0_0_20px_rgba(30,58,95,0.35)] group-hover:border-space-glow/40">
        <CardHeader className="border-b border-space-blue/30 p-4 md:p-6">
          <div className="flex items-center space-x-3">
            <Sparkles className={`h-5 w-5 text-space-glow ${reduceMotion ? "" : "animate-pulse"}`} aria-hidden="true" />
            <CardTitle className="text-2xl font-bold tracking-tight text-space-text font-heading">
              Why Tonight Is Unique
            </CardTitle>
          </div>
        </CardHeader>
        
        <CardContent className="p-4 md:p-6 space-y-6">
          {/* Bullet points listing unique events */}
          <motion.ul
            variants={containerVariants}
            initial="hidden"
            animate="show"
            className="space-y-4"
          >
            {story.whyTonightIsUnique.map((item, index) => (
              <motion.li
                key={index}
                variants={itemVariants}
                className="flex items-start text-space-text/90 font-body text-base leading-relaxed"
              >
                {/* Glowing bullet dot */}
                <span className="w-2 h-2 rounded-full bg-space-glow shadow-[0_0_8px_rgba(79,195,247,0.8)] mr-3 mt-2 flex-shrink-0" aria-hidden="true" />
                <span>{item}</span>
              </motion.li>
            ))}
          </motion.ul>

          {/* Highlighted Interesting Fact Box */}
          {story.interestingFact && (
            <div className="mt-8 p-4 rounded-xl bg-space-blue/10 border-l-4 border-space-glow shadow-[inset_0_0_10px_rgba(79,195,247,0.05)]">
              <span className="block text-[10px] font-bold uppercase tracking-widest text-space-muted font-heading mb-1.5">
                Did You Know?
              </span>
              <p className="text-space-text/90 font-body text-base font-light leading-relaxed">
                {story.interestingFact}
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
}
