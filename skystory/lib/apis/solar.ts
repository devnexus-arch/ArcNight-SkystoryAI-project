import { SolarData } from "@/types/space-data";

/**
 * Fetches current solar/geomagnetic activity data (Planetary K-Index) from the NOAA Space Weather Prediction Center.
 * Handles failures gracefully by returning a low-activity default to avoid breaking application flows.
 * 
 * @returns {Promise<SolarData>} A promise resolving to the SolarData object.
 */
export async function fetchSolarData(): Promise<SolarData> {
  const defaultSolarData: SolarData = {
    kpIndex: 1,
    activity: "Low",
  };

  try {
    const response = await fetch("https://services.swpc.noaa.gov/products/noaa-planetary-k-index.json");
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    
    // The API returns an array of arrays: [["time_tag", "observed_kp"], ..., [datetime, kp]]
    // The last item is the most recent reading.
    if (!Array.isArray(data) || data.length < 2) {
      throw new Error("Invalid response format from NOAA planetary K-index API");
    }

    const lastReading = data[data.length - 1];
    const kpString = lastReading[1];
    const kp = parseFloat(kpString);

    if (isNaN(kp)) {
      throw new Error("Unable to parse Kp index as a number");
    }

    let activity: "Low" | "Moderate" | "High" | "Severe" = "Low";
    if (kp < 2) {
      activity = "Low";
    } else if (kp >= 2 && kp < 4) {
      activity = "Moderate";
    } else if (kp >= 4 && kp < 7) {
      activity = "High";
    } else {
      activity = "Severe";
    }

    return {
      kpIndex: kp,
      activity,
    };
  } catch (error) {
    // Graceful fallback: solar data is non-critical
    return defaultSolarData;
  }
}
