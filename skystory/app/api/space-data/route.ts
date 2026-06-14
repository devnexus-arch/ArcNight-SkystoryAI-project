import { NextRequest, NextResponse } from "next/server";
import { UserLocation, SpaceData, ISSData, MoonData, SolarData, NearEarthObject } from "@/types/space-data";
import { fetchISSData } from "@/lib/apis/iss";
import { fetchMoonData } from "@/lib/apis/moon";
import { fetchSolarData } from "@/lib/apis/solar";
import { fetchSunriseSunset } from "@/lib/apis/sunrise";
import { fetchNearEarthObjects } from "@/lib/apis/neo";

export const dynamic = "force-dynamic";

/**
 * Next.js API Route handler for GET requests to /api/space-data.
 * Validates the user's location input from the query params, parses optional
 * date and mode query params, fetches space telemetry in parallel (differing
 * by mode), and returns the combined SpaceData payload.
 * 
 * @param {NextRequest} request The incoming HTTP request.
 * @returns {Promise<NextResponse>} A NextResponse containing JSON payload.
 */
export async function GET(request: NextRequest): Promise<NextResponse> {
  try {
    const { searchParams } = new URL(request.url);
    const latParam = searchParams.get("lat");
    const lngParam = searchParams.get("lng");
    const city = searchParams.get("city") || "";
    const country = searchParams.get("country") || "";
    const dateParam = searchParams.get("date");
    const modeParam = searchParams.get("mode");

    // 1. Validation of required latitude and longitude params
    if (!latParam || !lngParam) {
      return NextResponse.json(
        { error: "Missing or invalid coordinates" },
        { status: 400 }
      );
    }

    const latitude = parseFloat(latParam);
    const longitude = parseFloat(lngParam);

    if (isNaN(latitude) || isNaN(longitude) || latitude < -90 || latitude > 90 || longitude < -180 || longitude > 180) {
      return NextResponse.json(
        { error: "Coordinates must be numbers with latitude between -90 and 90 and longitude between -180 and 180" },
        { status: 400 }
      );
    }

    const location: UserLocation = {
      latitude,
      longitude,
      city,
      country,
    };

    // Parse mode and date parameters
    let dateObj = new Date();
    let mode: "live" | "memory" = "live";

    if (dateParam) {
      const parsedDate = new Date(dateParam);
      if (!isNaN(parsedDate.getTime())) {
        dateObj = parsedDate;
        if (modeParam === "memory") {
          mode = "memory";
        }
      }
    }

    let iss: ISSData | null = null;
    let moon: MoonData | null = null;
    let solar: SolarData | null = null;
    let sunriseSunset: { sunriseUtc: string; sunsetUtc: string } | null = null;
    let nearEarthObjects: NearEarthObject[] = [];

    // 2. Fetch space telemetry based on live vs. historical memory mode
    if (mode === "live") {
      const results = await Promise.allSettled([
        fetchISSData(),
        fetchMoonData(),
        fetchSolarData(),
        fetchSunriseSunset(location),
        fetchNearEarthObjects(),
      ]);
      
      iss = results[0].status === "fulfilled" ? results[0].value : null;
      moon = results[1].status === "fulfilled" ? results[1].value : null;
      solar = results[2].status === "fulfilled" ? results[2].value : null;
      sunriseSunset = results[3].status === "fulfilled" ? results[3].value : null;
      nearEarthObjects = results[4].status === "fulfilled" ? (results[4].value || []) : [];
    } else {
      const results = await Promise.allSettled([
        fetchMoonData(dateObj),
        fetchSunriseSunset(location, dateObj),
        fetchNearEarthObjects(dateObj),
      ]);
      
      moon = results[0].status === "fulfilled" ? results[0].value : null;
      sunriseSunset = results[1].status === "fulfilled" ? results[1].value : null;
      nearEarthObjects = results[2].status === "fulfilled" ? (results[2].value || []) : [];
    }

    // Default fallbacks for critical objects in case of fetch failures
    if (!moon) {
      moon = {
        phase: "New Moon",
        illumination: 0,
        age: 0,
      };
    }

    if (!nearEarthObjects) {
      nearEarthObjects = [];
    }

    // 3. Assemble and return the complete SpaceData payload
    const spaceData: SpaceData = {
      iss,
      moon,
      solar,
      nearEarthObjects,
      sunriseUtc: sunriseSunset?.sunriseUtc || "Unknown",
      sunsetUtc: sunriseSunset?.sunsetUtc || "Unknown",
      fetchedAt: new Date().toISOString(),
      mode,
    };

    return NextResponse.json(spaceData, { status: 200 });
  } catch {
    // 4. Fallback for unhandled exceptions
    return NextResponse.json(
      { error: "Failed to fetch space data" },
      { status: 500 }
    );
  }
}
