import { NextRequest, NextResponse } from "next/server";
import { UserLocation, SpaceData, SkyStory } from "@/types/space-data";

export const dynamic = "force-dynamic";

const SYSTEM_PROMPT = `You are SkyStory AI. Convert real astronomical data into emotionally engaging narratives.

Rules: Scientifically accurate. No hallucinated events. Personalize to location. Vivid but concise. Max 250 words.

Output exactly these four labeled sections:
SKY STORY
WHY TONIGHT IS UNIQUE (list 3-5 bullet points, one per line, no bullet character)
ONE INTERESTING FACT
CALL TO ACTION`;

/**
 * Parses the structured AI text response into a typed SkyStory object.
 */
function parseSkyStoryResponse(text: string, location: UserLocation): SkyStory {
  let skyStory = "";
  let whyTonightText = "";
  let interestingFact = "";
  let callToAction = "";

  // Split content using header patterns as boundary regex markers
  const sections = text.split(/(SKY STORY|WHY TONIGHT IS UNIQUE|ONE INTERESTING FACT|CALL TO ACTION)/i);

  for (let i = 1; i < sections.length; i += 2) {
    const header = sections[i].toUpperCase();
    const content = sections[i + 1] ? sections[i + 1].trim() : "";

    if (header === "SKY STORY") {
      skyStory = content;
    } else if (header === "WHY TONIGHT IS UNIQUE") {
      whyTonightText = content;
    } else if (header === "ONE INTERESTING FACT") {
      interestingFact = content;
    } else if (header === "CALL TO ACTION") {
      callToAction = content;
    }
  }

  const cleanText = (str: string) => str.replace(/^[:\-\s\r\n]+/, "").trim();

  skyStory = cleanText(skyStory);
  interestingFact = cleanText(interestingFact);
  callToAction = cleanText(callToAction);

  // Split and strip bullet/list markers from each line
  const whyTonightIsUnique = cleanText(whyTonightText)
    .split("\n")
    .map((line) => line.replace(/^[\s*\-•+>]+/, "").trim())
    .filter((line) => line.length > 0);

  // Safe fallback if parsing fails to find any labeled sections
  if (!skyStory && text) {
    skyStory = text.trim();
  }

  return {
    skyStory,
    whyTonightIsUnique: whyTonightIsUnique.length > 0 ? whyTonightIsUnique : ["The cosmos is aligning uniquely over your sky tonight."],
    interestingFact: interestingFact || "The universe expands by 73 kilometers per second per megaparsec.",
    callToAction: callToAction || "Look up at the stars and feel the size of our galaxy.",
    generatedAt: new Date().toISOString(),
    location,
  };
}

function buildLocalSkyStory(location: UserLocation, spaceData: SpaceData): SkyStory {
  const placeName = location.city || "your sky";
  const neoCount = spaceData.nearEarthObjects.length;
  const nearestNeo = spaceData.nearEarthObjects[0];
  const neoLine = nearestNeo
    ? `${nearestNeo.name} passes at a safe ${Math.round(nearestNeo.missDistanceKm).toLocaleString()} km away.`
    : "No notable near-Earth object close approaches are listed for today.";

  return {
    skyStory: `Tonight above ${placeName}, the Moon is in its ${spaceData.moon.phase.toLowerCase()} phase with ${spaceData.moon.illumination}% illumination, while the ISS races around Earth at ${Math.round(spaceData.iss.velocity).toLocaleString()} km/h. Solar activity is currently ${spaceData.solar.activity.toLowerCase()}, giving the night a calm data signature.`,
    whyTonightIsUnique: [
      `The Moon is ${spaceData.moon.age} days into its cycle.`,
      `Solar activity is reading ${spaceData.solar.activity.toLowerCase()} with a Kp index of ${spaceData.solar.kpIndex}.`,
      `${neoCount} near-Earth object${neoCount === 1 ? "" : "s"} appear in today's telemetry.`,
      neoLine,
    ],
    interestingFact: "The ISS completes an orbit around Earth roughly every 90 minutes, so its position changes dramatically during a single evening.",
    callToAction: `Step outside after sunset at ${spaceData.sunsetUtc} UTC, look toward the darkest part of the sky, and let ${placeName}'s night data become a real view.`,
    generatedAt: new Date().toISOString(),
    location,
  };
}

/**
 * Next.js API Route handler for POST requests to /api/generate-story.
 */
export async function POST(request: NextRequest): Promise<NextResponse> {
  try {
    const body = await request.json().catch(() => null);

    if (!body || !body.location || !body.spaceData) {
      return NextResponse.json(
        { error: "Missing location or spaceData in request body" },
        { status: 400 }
      );
    }

    const { location, spaceData } = body as { location: UserLocation; spaceData: SpaceData };
    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      console.warn("GEMINI_API_KEY is not configured. Using local SkyStory fallback.");
      return NextResponse.json(buildLocalSkyStory(location, spaceData), { status: 200 });
    }

    // Format NEOs list
    const neoDetails = spaceData.nearEarthObjects
      .map(
        (neo) =>
          `- ${neo.name}: closest approach date ${neo.closestApproachDate}, misses by ${neo.missDistanceKm.toLocaleString()} km, max estimated diameter ${neo.diameterMaxKm} km`
      )
      .join("\n");

    // Formulate a detailed prompts payload containing all data points
    const dataPrompt = `Location: ${location.city}, ${location.country} (${location.latitude}, ${location.longitude})
Current time: ${spaceData.fetchedAt}
ISS: currently at latitude ${spaceData.iss.latitude}, longitude ${spaceData.iss.longitude}, altitude ${spaceData.iss.altitude} km, speed ${spaceData.iss.velocity} km/h
Moon: ${spaceData.moon.phase}, ${spaceData.moon.illumination}% illuminated, ${spaceData.moon.age} days old
Solar activity: Kp index ${spaceData.solar.kpIndex} (${spaceData.solar.activity})
Near-Earth Objects today:
${neoDetails || "None detected"}
Sunrise: ${spaceData.sunriseUtc} UTC, Sunset: ${spaceData.sunsetUtc} UTC`;

    // Make the request using fetch API
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          contents: [
            {
              role: "user",
              parts: [{ text: dataPrompt }],
            },
          ],
          systemInstruction: {
            parts: [{ text: SYSTEM_PROMPT }],
          },
        }),
      }
    );

    if (!response.ok) {
      const errorBody = await response.text().catch(() => "");
      console.error(`Gemini API error details:`, errorBody);
      throw new Error(`Gemini API returned status ${response.status}`);
    }

    const result = await response.json();
    const generatedText = result.candidates?.[0]?.content?.parts?.[0]?.text;

    if (!generatedText) {
      throw new Error("We couldn't generate your story right now. Try again in a moment.");
    }

    // Verify that the response contains the required sections
    const hasHeaders = 
      /SKY STORY/i.test(generatedText) &&
      /WHY TONIGHT IS UNIQUE/i.test(generatedText) &&
      /ONE INTERESTING FACT/i.test(generatedText) &&
      /CALL TO ACTION/i.test(generatedText);

    if (!hasHeaders) {
      console.warn("Gemini response was missing required headers. Raw response:", generatedText);
      return NextResponse.json(
        { error: "unparseable", message: "We couldn't generate your story right now. Try again in a moment." },
        { status: 422 }
      );
    }

    const story = parseSkyStoryResponse(generatedText, location);
    return NextResponse.json(story, { status: 200 });
  } catch (error: unknown) {
    console.error("Error generating story:", error);
    return NextResponse.json(
      { error: "We couldn't generate your story right now. Try again in a moment." },
      { status: 500 }
    );
  }
}
