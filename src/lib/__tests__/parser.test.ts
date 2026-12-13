import { describe, expect, it } from "vitest";
import { parseCallSheetText, sanitizeParsedCallSheet } from "@/lib/parser";

describe("parseCallSheetText", () => {
  it("extracts shoot metadata, scenes, and cast from plain text", () => {
    const raw = `
      Production: Harbor Lights
      Date: 2026-12-18
      Location: Pier 27, San Francisco
      General Call: 06:30

      CAST
      06:30 - Maya Lin (Elena)
      Devon Brooks as Marcus - 7:15 AM

      SCENES
      08:00 - Scene 1A: INT. WAREHOUSE - MORNING
      Scene 3B (11:30 AM) EXT. WATERFRONT DOCK
    `;

    const parsed = parseCallSheetText(raw);

    expect(parsed.shootDay?.productionTitle).toBe("Harbor Lights");
    expect(parsed.shootDay?.date).toBe("2026-12-18");
    expect(parsed.shootDay?.location).toBe("Pier 27, San Francisco");
    expect(parsed.shootDay?.generalCallTime).toBe("06:30");

    expect(parsed.cast).toHaveLength(2);
    expect(parsed.cast[0]).toMatchObject({
      name: "Maya Lin",
      character: "Elena",
      callTime: "06:30",
    });
    expect(parsed.cast[1]).toMatchObject({
      name: "Devon Brooks",
      character: "Marcus",
      callTime: "07:15",
    });

    expect(parsed.scenes).toHaveLength(2);
    expect(parsed.scenes[0]).toMatchObject({
      sceneNumber: "1A",
      description: "INT. WAREHOUSE - MORNING",
      time: "08:00",
    });
    expect(parsed.scenes[1]).toMatchObject({
      sceneNumber: "3B",
      description: "EXT. WATERFRONT DOCK",
      time: "11:30",
    });
  });

  it("handles bare scene lists and natural shorthand formats", () => {
    const raw = `
      Date: Dec 20, 2026
      1. INT. COFFEE SHOP - 09:00
      2A - EXT. ALLEYWAY - 2pm
      7:30am Sc 4B INT. DINER BOOTH
      Maya Lin / Elena / 6:30am
    `;

    const parsed = parseCallSheetText(raw);
    expect(parsed.shootDay?.date).toBe("2026-12-20");

    expect(parsed.scenes).toHaveLength(3);
    expect(parsed.scenes[0]).toMatchObject({
      sceneNumber: "1",
      description: "INT. COFFEE SHOP",
      time: "09:00",
    });
    expect(parsed.scenes[1]).toMatchObject({
      sceneNumber: "2A",
      description: "EXT. ALLEYWAY",
      time: "14:00",
    });
    expect(parsed.scenes[2]).toMatchObject({
      sceneNumber: "4B",
      description: "INT. DINER BOOTH",
      time: "07:30",
    });

    expect(parsed.cast).toHaveLength(1);
    expect(parsed.cast[0]).toMatchObject({
      name: "Maya Lin",
      character: "Elena",
      callTime: "06:30",
    });
  });

  it("rejects gibberish or unrelated plain text instead of adding fake scenes", () => {
    const gibberish = "sfdfsdfsdfsdf sdfsdfsdfss dfsdfsdfsdfsdfsd";
    const prose = "hello team please check this out tomorrow morning";

    const r1 = parseCallSheetText(gibberish);
    expect(r1.shootDay).toBeUndefined();
    expect(r1.scenes).toHaveLength(0);
    expect(r1.cast).toHaveLength(0);

    const r2 = parseCallSheetText(prose);
    expect(r2.shootDay).toBeUndefined();
    expect(r2.scenes).toHaveLength(0);
    expect(r2.cast).toHaveLength(0);
  });
});

describe("sanitizeParsedCallSheet", () => {
  it("normalizes times and drops empty items from AI output", () => {
    const cleaned = sanitizeParsedCallSheet({
      shootDay: {
        productionTitle: "  Night Shoot ",
        date: "20-12-2026",
        generalCallTime: "6:30 AM",
      },
      scenes: [
        { sceneNumber: "1A", description: "INT. LOBBY", time: "8:00 AM" },
        { sceneNumber: "", description: "   ", time: "" },
      ],
      cast: [
        { name: "Maya Lin", character: "Elena", callTime: "7am" },
        { name: "", character: "Extra", callTime: "" },
      ],
    });

    expect(cleaned.shootDay).toEqual({
      productionTitle: "Night Shoot",
      date: "2026-12-20",
      generalCallTime: "06:30",
    });
    expect(cleaned.scenes).toEqual([
      { sceneNumber: "1A", description: "INT. LOBBY", time: "08:00" },
    ]);
    expect(cleaned.cast).toEqual([
      { name: "Maya Lin", character: "Elena", callTime: "07:00" },
    ]);
  });
});
