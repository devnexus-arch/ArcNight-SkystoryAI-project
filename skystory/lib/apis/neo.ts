import { NearEarthObject } from "@/types/space-data";

/**
 * Fetches Near-Earth Objects (NEOs) passing closest to Earth today from the NASA NeoWs API.
 * Cleans the object names, parses sizes and approach metrics, and returns up to 3 objects.
 * Gracefully handles API failure by returning an empty array.
 * 
 * @returns {Promise<NearEarthObject[]>} A promise resolving to an array of NearEarthObject.
 */
export async function fetchNearEarthObjects(date: Date = new Date()): Promise<NearEarthObject[]> {
  try {
    // Get date in YYYY-MM-DD format
    const dateStr = date.toISOString().split("T")[0];
    
    const response = await fetch(
      `https://api.nasa.gov/neo/rest/v1/feed?start_date=${dateStr}&end_date=${dateStr}&api_key=DEMO_KEY`
    );

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    
    // Support both the API's standard 'near_earth_objects' and any 'nested_objects' mapping
    const rawNeoData = data.near_earth_objects || data.nested_objects;
    if (!rawNeoData) {
      return [];
    }

    // Access the list of NEOs for the selected date
    const neosToday = rawNeoData[dateStr] || [];
    if (!Array.isArray(neosToday) || neosToday.length === 0) {
      return [];
    }

    // Map and clean up to 3 objects
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const formattedNeos: NearEarthObject[] = neosToday.slice(0, 3).map((neo: any) => {
      // Remove parentheses from name if present (e.g., "(2015 TB145)" -> "2015 TB145")
      const cleanedName = (neo.name || "").replace(/[()]/g, "").trim();

      const closeApproach = neo.close_approach_data?.[0] || {};
      const missDistance = parseFloat(closeApproach.miss_distance?.kilometers || "0");
      const diameterMax = parseFloat(neo.estimated_diameter?.kilometers?.estimated_diameter_max || "0");

      return {
        name: cleanedName,
        closestApproachDate: closeApproach.close_approach_date || dateStr,
        missDistanceKm: Math.round(missDistance),
        diameterMaxKm: Math.round(diameterMax * 1000) / 1000, // Round to 3 decimal places
      };
    });

    return formattedNeos;
  } catch {
    // Graceful fallback for non-critical NASA data source
    return [];
  }
}
