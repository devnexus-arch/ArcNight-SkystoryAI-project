import { MoonData } from "@/types/space-data";

/**
 * Calculates the current moon phase, illumination percentage, and moon age mathematically.
 * This is based on the synodic month method since typical APIs for moon phases are often rate-limited or unreliable.
 * 
 * @returns {Promise<MoonData>} A promise that resolves to the MoonData object.
 */
export async function fetchMoonData(date: Date = new Date()): Promise<MoonData> {
  // Epoch: Known New Moon on January 6, 2000 at 18:14 UTC
  const epoch = Date.UTC(2000, 0, 6, 18, 14, 0);
  const now = date.getTime();
  
  // Convert the difference in milliseconds to days
  const msInDay = 1000 * 60 * 60 * 24;
  const diffDays = (now - epoch) / msInDay;
  
  // Synodic period (length of a moon cycle in days)
  const synodicPeriod = 29.53058867;
  
  // Calculate the age of the moon in the current cycle
  let age = diffDays % synodicPeriod;
  if (age < 0) {
    age += synodicPeriod; // Handle past dates if necessary
  }
  
  // Calculate illumination percentage based on age:
  // We use a cosine function to model the illumination phase:
  // - At new moon (age = 0), cos(0) = 1 => illumination = 0%
  // - At full moon (age = synodicPeriod / 2), cos(PI) = -1 => illumination = 100%
  const illumination = ((1 - Math.cos((age / synodicPeriod) * 2 * Math.PI)) / 2) * 100;
  
  // Determine phase name based on age thresholds
  let phase = "New Moon";
  if (age >= 0 && age < 1.85) {
    phase = "New Moon";
  } else if (age >= 1.85 && age < 7.38) {
    phase = "Waxing Crescent";
  } else if (age >= 7.38 && age < 9.22) {
    phase = "First Quarter";
  } else if (age >= 9.22 && age < 14.76) {
    phase = "Waxing Gibbous";
  } else if (age >= 14.76 && age < 16.61) {
    phase = "Full Moon";
  } else if (age >= 16.61 && age < 22.15) {
    phase = "Waning Gibbous";
  } else if (age >= 22.15 && age < 23.99) {
    phase = "Last Quarter";
  } else {
    phase = "Waning Crescent";
  }

  return {
    phase,
    illumination: Math.round(illumination * 100) / 100, // round to 2 decimal places
    age: Math.round(age * 100) / 100, // round to 2 decimal places
  };
}
