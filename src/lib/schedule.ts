import type { CallSheetData, TimelineItem } from "@/types/call-sheet";

const TIME_PATTERN = /^([01]?\d|2[0-3]):([0-5]\d)$/;

const KIND_PRIORITY: Record<TimelineItem["kind"], number> = {
  general: 0,
  cast: 1,
  scene: 2,
};

export const STORAGE_KEY = "crav-callsheet-v1";

export const SAMPLE_CALL_SHEET: CallSheetData = {
  shootDay: {
    productionTitle: "Last Light on 5th — Day 3",
    date: "2026-12-14",
    location: "Pier 27 & Ferry Terminal, San Francisco",
    generalCallTime: "06:30",
  },
  cast: [
    {
      id: "cast-1",
      name: "Maya Lin",
      character: "ELENA",
      callTime: "06:30",
    },
    {
      id: "cast-2",
      name: "Devon Brooks",
      character: "MARCUS",
      callTime: "07:15",
    },
    {
      id: "cast-3",
      name: "Priya Nair",
      character: "DETECTIVE RAO",
      callTime: "09:45",
    },
  ],
  scenes: [
    {
      id: "scene-1",
      sceneNumber: "1A",
      description: "INT. HARBOR DINER — MORNING (Dialogue)",
      time: "07:30",
    },
    {
      id: "scene-2",
      sceneNumber: "3",
      description: "EXT. PIER 27 WALKWAY — DAY (Walk & Talk)",
      time: "10:30",
    },
    {
      id: "scene-3",
      sceneNumber: "5B",
      description: "EXT. FERRY TERMINAL — GOLDEN HOUR",
      time: "15:45",
    },
  ],
};

export const EMPTY_CALL_SHEET: CallSheetData = {
  shootDay: {
    productionTitle: "",
    date: "",
    location: "",
    generalCallTime: "",
  },
  cast: [],
  scenes: [],
};

export function parseTimeToMinutes(time: string): number {
  const trimmed = time.trim();
  const match = TIME_PATTERN.exec(trimmed);
  if (!match) return Number.POSITIVE_INFINITY;
  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  return hours * 60 + minutes;
}

export function buildTimeline(data: CallSheetData): TimelineItem[] {
  const items: TimelineItem[] = [];

  if (data.shootDay.generalCallTime.trim()) {
    items.push({
      kind: "general",
      id: "general-call",
      time: data.shootDay.generalCallTime.trim(),
      title: "General Crew Call",
      subtitle: data.shootDay.location.trim() || "Location TBD",
    });
  }

  for (const member of data.cast) {
    items.push({
      kind: "cast",
      id: member.id,
      time: member.callTime.trim(),
      name: member.name.trim() || "Unnamed Cast",
      character: member.character.trim() || "Role TBD",
    });
  }

  for (const scene of data.scenes) {
    items.push({
      kind: "scene",
      id: scene.id,
      time: scene.time.trim(),
      sceneNumber: scene.sceneNumber.trim() || "—",
      description: scene.description.trim() || "No description",
    });
  }

  return items.sort((a, b) => {
    const diff = parseTimeToMinutes(a.time) - parseTimeToMinutes(b.time);
    if (diff !== 0) return diff;
    return KIND_PRIORITY[a.kind] - KIND_PRIORITY[b.kind];
  });
}

export function formatTime12h(time: string): string {
  const minutes = parseTimeToMinutes(time);
  if (!Number.isFinite(minutes)) return "TBD";

  const hours24 = Math.floor(minutes / 60);
  const mins = minutes % 60;
  const period = hours24 >= 12 ? "PM" : "AM";
  const hours12 = hours24 % 12 === 0 ? 12 : hours24 % 12;
  return `${hours12}:${String(mins).padStart(2, "0")} ${period}`;
}

export function formatShootDate(isoDate: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate.trim());
  if (!match) return "Date TBD";

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const localDate = new Date(year, month - 1, day);

  if (
    Number.isNaN(localDate.getTime()) ||
    localDate.getFullYear() !== year ||
    localDate.getMonth() !== month - 1 ||
    localDate.getDate() !== day
  ) {
    return "Date TBD";
  }

  return new Intl.DateTimeFormat("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(localDate);
}

function toBase64Url(bytes: Uint8Array): string {
  let binary = "";
  for (const byte of bytes) {
    binary += String.fromCharCode(byte);
  }
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromBase64Url(encoded: string): Uint8Array {
  const padded = encoded.replace(/-/g, "+").replace(/_/g, "/");
  const padLength = (4 - (padded.length % 4)) % 4;
  const binary = atob(padded + "=".repeat(padLength));
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

export function encodeSheetToHash(data: CallSheetData): string {
  const json = JSON.stringify(data);
  const bytes = new TextEncoder().encode(json);
  return `#s=${toBase64Url(bytes)}`;
}

function isCallSheetData(value: unknown): value is CallSheetData {
  if (!value || typeof value !== "object") return false;
  const obj = value as Record<string, unknown>;
  if (!obj.shootDay || typeof obj.shootDay !== "object") return false;
  if (!Array.isArray(obj.scenes) || !Array.isArray(obj.cast)) return false;

  const day = obj.shootDay as Record<string, unknown>;
  return (
    typeof day.date === "string" &&
    typeof day.location === "string" &&
    typeof day.generalCallTime === "string"
  );
}

export function decodeSheetFromHash(hash: string): CallSheetData | null {
  const trimmed = hash.trim();
  if (!trimmed.startsWith("#s=")) return null;

  const payload = trimmed.slice(3);
  if (!payload) return null;

  try {
    const bytes = fromBase64Url(payload);
    const json = new TextDecoder().decode(bytes);
    const parsed: unknown = JSON.parse(json);
    if (!isCallSheetData(parsed)) return null;

    return {
      shootDay: {
        productionTitle:
          typeof parsed.shootDay.productionTitle === "string"
            ? parsed.shootDay.productionTitle
            : "",
        date: parsed.shootDay.date,
        location: parsed.shootDay.location,
        generalCallTime: parsed.shootDay.generalCallTime,
      },
      scenes: parsed.scenes.map((scene, idx) => ({
        id: typeof scene.id === "string" && scene.id ? scene.id : `scene-${idx}`,
        sceneNumber: typeof scene.sceneNumber === "string" ? scene.sceneNumber : "",
        description: typeof scene.description === "string" ? scene.description : "",
        time: typeof scene.time === "string" ? scene.time : "",
      })),
      cast: parsed.cast.map((member, idx) => ({
        id: typeof member.id === "string" && member.id ? member.id : `cast-${idx}`,
        name: typeof member.name === "string" ? member.name : "",
        character: typeof member.character === "string" ? member.character : "",
        callTime: typeof member.callTime === "string" ? member.callTime : "",
      })),
    };
  } catch {
    return null;
  }
}
