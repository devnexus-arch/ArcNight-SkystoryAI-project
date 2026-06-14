import { SpaceData } from "@/types/space-data";

/**
 * Calculates a single "mood" for the sky based on celestial telemetry.
 * 
 * @param spaceData Current celestial telemetry data.
 * @returns Object containing a description label and a corresponding emoji.
 */
export function getSkyMood(spaceData: SpaceData): { label: string; emoji: string } {
  if (spaceData.solar?.activity === "Severe") {
    return { label: "Storm Watch", emoji: "🌩️" };
  }
  if (spaceData.solar?.activity === "High") {
    return { label: "Aurora Possible", emoji: "✨" };
  }
  if (spaceData.moon && spaceData.moon.illumination >= 95) {
    return { label: "Supermoon Night", emoji: "🌕" };
  }
  if (spaceData.moon && spaceData.moon.illumination <= 5) {
    return { label: "Darkest Skies", emoji: "🌑" };
  }
  if (spaceData.nearEarthObjects && spaceData.nearEarthObjects.length > 0) {
    return { label: "Visitor Passing By", emoji: "☄️" };
  }
  return { label: "Calm Night", emoji: "🌌" };
}
