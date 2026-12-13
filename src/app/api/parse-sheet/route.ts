import { NextResponse } from "next/server";
import {
  parseCallSheetText,
  sanitizeParsedCallSheet,
  type ParsedCallSheet,
} from "@/lib/parser";

const MAX_TEXT_LENGTH = 10_000;
const GEMINI_ENDPOINT =
  "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent";

const GEMINI_RESPONSE_SCHEMA = {
  type: "OBJECT",
  properties: {
    shootDay: {
      type: "OBJECT",
      nullable: true,
      properties: {
        productionTitle: { type: "STRING" },
        date: { type: "STRING" },
        location: { type: "STRING" },
        generalCallTime: { type: "STRING" },
      },
    },
    scenes: {
      type: "ARRAY",
      items: {
        type: "OBJECT",
        properties: {
          sceneNumber: { type: "STRING" },
          description: { type: "STRING" },
          time: { type: "STRING" },
        },
        required: ["sceneNumber", "description", "time"],
      },
    },
    cast: {
      type: "ARRAY",
      items: {
        type: "OBJECT",
        properties: {
          name: { type: "STRING" },
          character: { type: "STRING" },
          callTime: { type: "STRING" },
        },
        required: ["name", "character", "callTime"],
      },
    },
  },
  required: ["scenes", "cast"],
};

async function parseWithGemini(
  text: string,
  apiKey: string
): Promise<ParsedCallSheet | null> {
  try {
    const response = await fetch(GEMINI_ENDPOINT, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": apiKey,
      },
      body: JSON.stringify({
        systemInstruction: {
          parts: [
            {
              text:
                "You parse film production call sheet notes into structured JSON. " +
                "Use YYYY-MM-DD for shootDay.date and 24-hour HH:MM for all times (empty string if unknown). " +
                "CRITICAL: If the input is gibberish, random letters, or contains no recognizable shoot metadata, scenes, or cast members, return empty arrays for scenes and cast and omit shootDay. Never invent or copy nonsense text into fields.",
            },
          ],
        },
        contents: [
          {
            role: "user",
            parts: [{ text }],
          },
        ],
        generationConfig: {
          temperature: 0,
          responseMimeType: "application/json",
          responseSchema: GEMINI_RESPONSE_SCHEMA,
        },
      }),
    });

    if (!response.ok) return null;

    const payload = (await response.json()) as {
      candidates?: Array<{
        content?: { parts?: Array<{ text?: string }> };
      }>;
    };

    const rawJson = payload.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!rawJson) return null;

    const parsed = JSON.parse(rawJson) as Partial<ParsedCallSheet>;
    return sanitizeParsedCallSheet(parsed);
  } catch {
    return null;
  }
}

function hasAnyParsedData(parsed: ParsedCallSheet): boolean {
  return Boolean(
    parsed.shootDay || parsed.scenes.length > 0 || parsed.cast.length > 0
  );
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { text?: unknown };
    if (typeof body.text !== "string" || !body.text.trim()) {
      return NextResponse.json(
        { error: "Please paste a scene or cast list first." },
        { status: 400 }
      );
    }

    const text = body.text.slice(0, MAX_TEXT_LENGTH);
    const geminiKey = process.env.GEMINI_API_KEY?.trim();

    let mode: "gemini" | "smart-parser" = "smart-parser";
    let parsed: ParsedCallSheet | null = null;

    if (geminiKey) {
      const geminiResult = await parseWithGemini(text, geminiKey);
      if (geminiResult) {
        parsed = geminiResult;
        mode = "gemini";
      }
    }

    if (!parsed) {
      parsed = parseCallSheetText(text);
    }

    if (!hasAnyParsedData(parsed)) {
      return NextResponse.json(
        {
          error:
            "Could not recognize any shoot details, scenes, or cast in that text. Check the format examples and try again.",
        },
        { status: 422 }
      );
    }

    return NextResponse.json({ mode, parsed });
  } catch {
    return NextResponse.json(
      { error: "Could not process the pasted text." },
      { status: 400 }
    );
  }
}
