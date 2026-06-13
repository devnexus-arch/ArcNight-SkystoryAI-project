import { NextRequest, NextResponse } from "next/server";
import { UserLocation, SpaceData } from "@/types/space-data";
import { fetchISSData } from "@/lib/apis/iss";
import { fetchMoonData } from "@/lib/apis/moon";
import { fetchSolarData } from "@/lib/apis/solar";
import { fetchSunriseSunset } from "@/lib/apis/sunrise";
import { fetchNearEarthObjects } from "@/lib/apis/neo";

export const dynamic = "force-dynamic";

/**
 * Next.js API Route handler for GET requests to /api/space-data.
 * Validates the user's location input from the query params, fetches all real-time space telemetry
 * in parallel, and returns a combined SpaceData response.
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

    // 1. Validation of required latitude and longitude params
    if (!latParam || !lngParam) {
      return NextResponse.json(
        { error: "Missing or invalid coordinates" },
        { status: 400 }
      );
    }

    const latitude = parseFloat(latParam);
    const longitude = parseFloat(lngParam);

    if (isNaN(latitude) || isNaN(longitude)) {
      return NextResponse.json(
        { error: "Missing or invalid coordinates" },
        { status: 400 }
      );
    }

    const location: UserLocation = {
      latitude,
      longitude,
      city,
      country,
    };

    // 2. Fetch all space APIs in parallel using Promise.all
    const [iss, moon, solar, sunriseSunset, nearEarthObjects] = await Promise.all([
      fetchISSData(),
      fetchMoonData(),
      fetchSolarData(),
      fetchSunriseSunset(location),
      fetchNearEarthObjects(),
    ]);

    // 3. Assemble and return the complete SpaceData payload
    const spaceData: SpaceData = {
      iss,
      moon,
      solar,
      nearEarthObjects,
      sunriseUtc: sunriseSunset.sunriseUtc,
      sunsetUtc: sunriseSunset.sunsetUtc,
      fetchedAt: new Date().toISOString(),
    };

    return NextResponse.json(spaceData, { status: 200 });
  } catch (error) {
    // 4. Fallback for unhandled exceptions
    return NextResponse.json(
      { error: "Failed to fetch space data" },
      { status: 500 }
    );
  }
}
