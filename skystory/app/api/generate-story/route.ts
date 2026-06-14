import { NextRequest, NextResponse } from "next/server";
import { UserLocation, SpaceData, SkyStory } from "@/types/space-data";

export const dynamic = "force-dynamic";

function getSystemPrompt(mode: "live" | "memory"): string {
  const skyStoryInstruction = mode === "live"
    ? "SKY STORY: Write in present tense, second person (e.g., 'the ISS is crossing above you right now')."
    : "SKY STORY: Write in reflective past tense (e.g., 'on that night, the moon was...') while still being personal and vivid.";

  const whyUniqueHeader = mode === "live" ? "WHY TONIGHT IS UNIQUE" : "WHY THAT NIGHT WAS UNIQUE";

  return `You are SkyStory AI. Convert real astronomical data into emotionally engaging narratives.

Rules: Scientifically accurate. No hallucinated events. Personalize to location. Vivid but concise. Max 250 words.

${skyStoryInstruction}

Output exactly these four labeled sections:
SKY STORY
${whyUniqueHeader} (list 3-5 bullet points, one per line, no bullet character)
ONE INTERESTING FACT
CALL TO ACTION`;
}

/**
 * Parses the structured AI text response into a typed SkyStory object.
 */
function parseSkyStoryResponse(text: string, location: UserLocation): SkyStory {
  let skyStory = "";
  let whyTonightText = "";
  let interestingFact = "";
  let callToAction = "";

  // Split content using header patterns as boundary regex markers
  const sections = text.split(/(SKY STORY|WHY TONIGHT IS UNIQUE|WHY THAT NIGHT WAS UNIQUE|ONE INTERESTING FACT|CALL TO ACTION)/i);

  for (let i = 1; i < sections.length; i += 2) {
    const header = sections[i].toUpperCase();
    const content = sections[i + 1] ? sections[i + 1].trim() : "";

    if (header === "SKY STORY") {
      skyStory = content;
    } else if (header === "WHY TONIGHT IS UNIQUE" || header === "WHY THAT NIGHT WAS UNIQUE") {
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

    const { location, spaceData, mode, date } = body as {
      location: UserLocation;
      spaceData: SpaceData;
      mode?: "live" | "memory";
      date?: string;
    };

    const currentMode = mode || "live";
    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      console.warn("GEMINI_API_KEY is not configured.");
      return NextResponse.json(
        { error: "Story generation is not configured. Please set GEMINI_API_KEY." },
        { status: 500 }
      );
    }

    // Format NEOs list
    const neoDetails = spaceData.nearEarthObjects
      .map(
        (neo) =>
          `- ${neo.name}: closest approach date ${neo.closestApproachDate}, misses by ${neo.missDistanceKm.toLocaleString()} km, max estimated diameter ${neo.diameterMaxKm} km`
      )
      .join("\n");

    const promptLines = [
      `Location: ${location.city}, ${location.country} (${location.latitude}, ${location.longitude})`,
      `Current time: ${spaceData.fetchedAt}`,
    ];

    if (spaceData.iss) {
      promptLines.push(
        `ISS: currently at latitude ${spaceData.iss.latitude}, longitude ${spaceData.iss.longitude}, altitude ${spaceData.iss.altitude} km, speed ${spaceData.iss.velocity} km/h`
      );
    }

    promptLines.push(
      `Moon: ${spaceData.moon.phase}, ${spaceData.moon.illumination}% illuminated, ${spaceData.moon.age} days old`
    );

    if (spaceData.solar) {
      promptLines.push(
        `Solar activity: Kp index ${spaceData.solar.kpIndex} (${spaceData.solar.activity})`
      );
    }

    promptLines.push(
      `Near-Earth Objects today:`,
      neoDetails || "None detected",
      `Sunrise: ${spaceData.sunriseUtc} UTC, Sunset: ${spaceData.sunsetUtc} UTC`
    );

    if (currentMode === "memory" && date) {
      promptLines.push(
        `\nThis is a SKY-VERSARY request. The user is looking back at ${date}. Write the story in a reflective, nostalgic tone — as if describing a moment that already happened, not one happening right now.`
      );
    }

    const dataPrompt = promptLines.join("\n");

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
            parts: [{ text: getSystemPrompt(currentMode) }],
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

    const uniqueHeaderPattern = currentMode === "live" ? /WHY TONIGHT IS UNIQUE/i : /WHY THAT NIGHT WAS UNIQUE/i;

    // Verify that the response contains the required sections
    const hasHeaders = 
      /SKY STORY/i.test(generatedText) &&
      uniqueHeaderPattern.test(generatedText) &&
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
