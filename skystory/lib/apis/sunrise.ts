import { UserLocation } from "@/types/space-data";

interface SunriseSunsetResponse {
  results: {
    sunrise: string;
    sunset: string;
  };
  status: string;
}

/**
 * Fetches sunrise and sunset UTC times for a given user location using the sunrise-sunset.org API.
 * Uses a try/catch wrapper and returns fallback placeholder strings if the request fails.
 * 
 * @param {UserLocation} location The user's geographic location (latitude and longitude).
 * @returns {Promise<{ sunriseUtc: string, sunsetUtc: string }>} Promise resolving to UTC sunrise and sunset strings.
 */
export async function fetchSunriseSunset(
  location: UserLocation,
  date: Date = new Date()
): Promise<{ sunriseUtc: string; sunsetUtc: string }> {
  try {
    const { latitude, longitude } = location;
    const dateStr = date.toISOString().split("T")[0];
    const response = await fetch(
      `https://api.sunrise-sunset.org/json?lat=${latitude}&lng=${longitude}&formatted=0&date=${dateStr}`
    );

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data: SunriseSunsetResponse = await response.json();

    if (data.status !== "OK" || !data.results) {
      throw new Error("Invalid response status from sunrise-sunset API");
    }

    return {
      sunriseUtc: data.results.sunrise,
      sunsetUtc: data.results.sunset,
    };
  } catch {
    // Graceful fallback values
    return {
      sunriseUtc: "Unknown",
      sunsetUtc: "Unknown",
    };
  }
}
