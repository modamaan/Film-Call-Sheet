import { describe, expect, it } from "vitest";
import {
  buildTimeline,
  decodeSheetFromHash,
  encodeSheetToHash,
  formatShootDate,
  formatTime12h,
  parseTimeToMinutes,
} from "@/lib/schedule";
import type { CallSheetData } from "@/types/call-sheet";

describe("parseTimeToMinutes", () => {
  it("parses valid 24-hour times into minutes since midnight", () => {
    expect(parseTimeToMinutes("06:30")).toBe(390);
    expect(parseTimeToMinutes("14:05")).toBe(845);
    expect(parseTimeToMinutes("00:00")).toBe(0);
  });

  it("returns Infinity for empty or malformed times so TBD items sort last", () => {
    expect(parseTimeToMinutes("")).toBe(Number.POSITIVE_INFINITY);
    expect(parseTimeToMinutes("TBD")).toBe(Number.POSITIVE_INFINITY);
    expect(parseTimeToMinutes("25:99")).toBe(Number.POSITIVE_INFINITY);
  });
});

describe("buildTimeline", () => {
  it("merges general call, cast calls, and scenes in chronological order", () => {
    const data: CallSheetData = {
      shootDay: {
        productionTitle: "Night Shift",
        date: "2026-12-15",
        location: "Stage 4, Culver Studios",
        generalCallTime: "07:00",
      },
      scenes: [
        {
          id: "s-2",
          sceneNumber: "4B",
          description: "EXT. LOADING DOCK - DAY",
          time: "13:15",
        },
        {
          id: "s-1",
          sceneNumber: "1A",
          description: "INT. DINER BOOTH - MORNING",
          time: "08:00",
        },
      ],
      cast: [
        {
          id: "c-1",
          name: "Maya Lin",
          character: "ELENA",
          callTime: "07:00",
        },
        {
          id: "c-2",
          name: "Devon Brooks",
          character: "MARCUS",
          callTime: "06:30",
        },
      ],
    };

    const timeline = buildTimeline(data);

    expect(timeline.map((item) => item.kind)).toEqual([
      "cast",
      "general",
      "cast",
      "scene",
      "scene",
    ]);
    expect(timeline.map((item) => item.time)).toEqual([
      "06:30",
      "07:00",
      "07:00",
      "08:00",
      "13:15",
    ]);
  });

  it("places items without a valid time at the end of the timeline", () => {
    const data: CallSheetData = {
      shootDay: {
        productionTitle: "",
        date: "2026-12-15",
        location: "Downtown",
        generalCallTime: "",
      },
      scenes: [
        {
          id: "s-tbd",
          sceneNumber: "9",
          description: "INT. HALLWAY",
          time: "",
        },
        {
          id: "s-1",
          sceneNumber: "1",
          description: "EXT. ROOFTOP",
          time: "09:00",
        },
      ],
      cast: [],
    };

    const timeline = buildTimeline(data);
    expect(timeline).toHaveLength(2);
    expect(timeline[0].id).toBe("s-1");
    expect(timeline[1].id).toBe("s-tbd");
  });
});

describe("formatting helpers", () => {
  it("formats 24h time strings into readable 12h film-sheet format", () => {
    expect(formatTime12h("06:30")).toBe("6:30 AM");
    expect(formatTime12h("12:00")).toBe("12:00 PM");
    expect(formatTime12h("16:45")).toBe("4:45 PM");
    expect(formatTime12h("")).toBe("TBD");
  });

  it("formats ISO dates cleanly without timezone drift", () => {
    expect(formatShootDate("2026-12-14")).toContain("Dec");
    expect(formatShootDate("2026-12-14")).toContain("2026");
    expect(formatShootDate("")).toBe("Date TBD");
  });
});

describe("URL hash serialization", () => {
  it("round-trips call sheet data including Unicode characters", () => {
    const original: CallSheetData = {
      shootDay: {
        productionTitle: "Café Lumière — Day 2",
        date: "2026-12-16",
        location: "Rue Saint-Honoré & 5th",
        generalCallTime: "06:45",
      },
      scenes: [
        {
          id: "sc-1",
          sceneNumber: "12A",
          description: "INT. CAFÉ — SUNRISE",
          time: "07:30",
        },
      ],
      cast: [
        {
          id: "ca-1",
          name: "Joséphine Moreau",
          character: "CLAIRE",
          callTime: "06:30",
        },
      ],
    };

    const hash = encodeSheetToHash(original);
    expect(hash.startsWith("#s=")).toBe(true);

    const decoded = decodeSheetFromHash(hash);
    expect(decoded).toEqual(original);
  });

  it("returns null for invalid or missing hash strings", () => {
    expect(decodeSheetFromHash("")).toBeNull();
    expect(decodeSheetFromHash("#other=123")).toBeNull();
    expect(decodeSheetFromHash("#s=not_valid_base64!!!")).toBeNull();
  });
});
