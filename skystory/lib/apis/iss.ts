import { ISSData } from "@/types/space-data";

/**
 * Fetches the current location, altitude, and velocity of the International Space Station (ISS).
 * 
 * @returns {Promise<ISSData>} A promise that resolves to the ISSData object.
 * @throws {Error} Throws an error if the request fails.
 */
export async function fetchISSData(): Promise<ISSData | null> {
  try {
    const response = await fetch("https://api.wheretheiss.at/v1/satellites/25544");
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    const data = await response.json();

    return {
      latitude: data.latitude,
      longitude: data.longitude,
      altitude: data.altitude, // Already in km
      velocity: data.velocity * 3600, // Converting km/s to km/h as requested
      timestamp: data.timestamp,
    };
  } catch (error) {
    console.error("Failed to fetch ISS data:", error);
    return null;
  }
}
