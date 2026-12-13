import type { CastMember, SceneItem, ShootDay } from "@/types/call-sheet";

export interface ParsedCallSheet {
  shootDay?: Partial<ShootDay>;
  scenes: Array<Omit<SceneItem, "id">>;
  cast: Array<Omit<CastMember, "id">>;
}

const TIME_TOKEN_REGEX =
  /\b(\d{1,2})(?::(\d{2}))?(?:\s*(AM|PM))\b|\b([01]?\d|2[0-3]):([0-5]\d)\b/i;

const MONTH_MAP: Record<string, number> = {
  jan: 1,
  january: 1,
  feb: 2,
  february: 2,
  mar: 3,
  march: 3,
  apr: 4,
  april: 4,
  may: 5,
  jun: 6,
  june: 6,
  jul: 7,
  july: 7,
  aug: 8,
  august: 8,
  sep: 9,
  sept: 9,
  september: 9,
  oct: 10,
  october: 10,
  nov: 11,
  november: 11,
  dec: 12,
  december: 12,
};

export function normalizeTimeToken(raw: string): string {
  const match = TIME_TOKEN_REGEX.exec(raw);
  if (!match) return "";

  let hours: number;
  let minutes: number;

  if (match[3]) {
    hours = Number(match[1]);
    minutes = match[2] ? Number(match[2]) : 0;
    const meridiem = match[3].toUpperCase();
    if (hours < 1 || hours > 12 || minutes < 0 || minutes > 59) return "";
    if (meridiem === "AM") {
      hours = hours === 12 ? 0 : hours;
    } else {
      hours = hours === 12 ? 12 : hours + 12;
    }
  } else {
    hours = Number(match[4]);
    minutes = Number(match[5]);
    if (hours < 0 || hours > 23 || minutes < 0 || minutes > 59) return "";
  }

  return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`;
}

export function normalizeDateString(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return "";

  const isoMatch = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(trimmed);
  if (isoMatch) {
    const [, y, m, d] = isoMatch;
    return `${y}-${m.padStart(2, "0")}-${d.padStart(2, "0")}`;
  }

  // DD-MM-YYYY or DD/MM/YYYY
  const dmyMatch = /^(\d{1,2})[-/](\d{1,2})[-/](\d{4})$/.exec(trimmed);
  if (dmyMatch) {
    const first = Number(dmyMatch[1]);
    const second = Number(dmyMatch[2]);
    const year = dmyMatch[3];
    // Treat first > 12 as DD-MM-YYYY, otherwise default DD-MM-YYYY if hyphenated
    const day = first > 12 || dmyMatch[0].includes("-") ? first : second;
    const month = first > 12 || dmyMatch[0].includes("-") ? second : first;
    if (month >= 1 && month <= 12 && day >= 1 && day <= 31) {
      return `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
    }
  }

  // "Dec 20, 2026" or "December 20 2026"
  const namedMatch = /^([a-z]+)\s+(\d{1,2}),?\s+(\d{4})$/i.exec(trimmed);
  if (namedMatch) {
    const month = MONTH_MAP[namedMatch[1].toLowerCase()];
    const day = Number(namedMatch[2]);
    const year = namedMatch[3];
    if (month && day >= 1 && day <= 31) {
      return `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
    }
  }

  return "";
}

function stripTimeToken(line: string): { time: string; rest: string } {
  const match = TIME_TOKEN_REGEX.exec(line);
  if (!match) return { time: "", rest: line.trim() };

  const time = normalizeTimeToken(match[0]);
  const before = line.slice(0, match.index);
  const after = line.slice(match.index + match[0].length);
  const rest = `${before} ${after}`
    .replace(/\(\s*\)/g, " ")
    .replace(/^[\s\-–—:|/]+|[\s\-–—:|/]+$/g, "")
    .replace(/\s+[-–—/]\s*$/, "")
    .replace(/\s{2,}/g, " ")
    .trim();

  return { time, rest };
}

function parseCastLine(line: string, strictSection: boolean): Omit<CastMember, "id"> | null {
  const { time, rest } = stripTimeToken(line);
  if (!rest) return null;

  // Pattern: "Maya Lin (Elena)"
  const parenMatch = /^(.+?)\s*\(([^)]+)\)\s*$/.exec(rest);
  if (parenMatch) {
    return {
      name: parenMatch[1].trim(),
      character: parenMatch[2].trim(),
      callTime: time,
    };
  }

  // Pattern: "Devon Brooks as Marcus"
  const asMatch = /^(.+?)\s+as\s+(.+)$/i.exec(rest);
  if (asMatch) {
    return {
      name: asMatch[1].trim(),
      character: asMatch[2].replace(/[-–—\s]+$/, "").trim(),
      callTime: time,
    };
  }

  // Pattern: "Maya Lin / Elena" or "Name - Character" or "Name: Character"
  const splitMatch = /^(.+?)\s*(?:\/|[-–—:])\s*(.+)$/.exec(rest);
  if (splitMatch) {
    return {
      name: splitMatch[1].trim(),
      character: splitMatch[2].trim(),
      callTime: time,
    };
  }

  // Require at least a time token to accept a bare actor name in CAST section
  if (strictSection && time) {
    return {
      name: rest,
      character: "",
      callTime: time,
    };
  }

  return null;
}

function parseSceneLine(line: string): Omit<SceneItem, "id"> | null {
  const { time, rest } = stripTimeToken(line);
  if (!rest) return null;

  // Pattern: "Scene 1A: INT. WAREHOUSE" or "Sc. 3B - EXT. DOCK" or "Sc 4B INT. DINER"
  const sceneWordMatch =
    /^(?:scene|sc\.?)\s+([a-z0-9]+)\s*[:\-–—]?\s*(.*)$/i.exec(rest);
  if (sceneWordMatch) {
    const desc = sceneWordMatch[2].trim();
    if (!desc && !time) return null;
    return {
      sceneNumber: sceneWordMatch[1].trim(),
      description: desc || "Scene description",
      time,
    };
  }

  // Pattern: "1A. INT. COFFEE SHOP" or "2) EXT. STREET" or "2A - EXT. ALLEYWAY"
  const numberedMatch = /^(\d+[a-z]?)(?:[.)]|\s*[-–—:]\s*)\s*(.+)$/i.exec(rest);
  if (numberedMatch) {
    return {
      sceneNumber: numberedMatch[1].trim(),
      description: numberedMatch[2].replace(/[-–—\s]+$/, "").trim(),
      time,
    };
  }

  // Pattern: slugline ("INT. ..." / "EXT. ...") or line with a valid time token
  if (/\b(?:INT\.|EXT\.|INT\/EXT\.|I\/E\.)/i.test(rest) || Boolean(time)) {
    return {
      sceneNumber: "",
      description: rest,
      time,
    };
  }

  return null;
}

export function sanitizeParsedCallSheet(raw: Partial<ParsedCallSheet>): ParsedCallSheet {
  const shootDay: Partial<ShootDay> = {};
  if (raw.shootDay && typeof raw.shootDay === "object") {
    const title = raw.shootDay.productionTitle?.trim();
    const date = raw.shootDay.date ? normalizeDateString(raw.shootDay.date) : "";
    const location = raw.shootDay.location?.trim();
    const callTime = raw.shootDay.generalCallTime
      ? normalizeTimeToken(raw.shootDay.generalCallTime)
      : "";

    if (title) shootDay.productionTitle = title;
    if (date) shootDay.date = date;
    if (location) shootDay.location = location;
    if (callTime) shootDay.generalCallTime = callTime;
  }

  const scenes = Array.isArray(raw.scenes)
    ? raw.scenes
        .map((scene) => ({
          sceneNumber: typeof scene.sceneNumber === "string" ? scene.sceneNumber.trim() : "",
          description: typeof scene.description === "string" ? scene.description.trim() : "",
          time: typeof scene.time === "string" ? normalizeTimeToken(scene.time) : "",
        }))
        .filter((scene) => scene.description.length > 0)
    : [];

  const cast = Array.isArray(raw.cast)
    ? raw.cast
        .map((member) => ({
          name: typeof member.name === "string" ? member.name.trim() : "",
          character: typeof member.character === "string" ? member.character.trim() : "",
          callTime: typeof member.callTime === "string" ? normalizeTimeToken(member.callTime) : "",
        }))
        .filter((member) => member.name.length > 0)
    : [];

  return {
    shootDay: Object.keys(shootDay).length > 0 ? shootDay : undefined,
    scenes,
    cast,
  };
}

export function parseCallSheetText(rawText: string): ParsedCallSheet {
  const shootDay: Partial<ShootDay> = {};
  const scenes: Array<Omit<SceneItem, "id">> = [];
  const cast: Array<Omit<CastMember, "id">> = [];

  let section: "unknown" | "cast" | "scenes" = "unknown";
  const lines = rawText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  for (const line of lines) {
    const upper = line.toUpperCase();
    if (/^(CAST|ACTORS|TALENT)\b:?$/.test(upper)) {
      section = "cast";
      continue;
    }
    if (/^(SCENES?|SCHEDULE|SHOTS?)\b:?$/.test(upper)) {
      section = "scenes";
      continue;
    }

    const metaMatch =
      /^(production|title|project|date|location|general\s*call|call\s*time)\s*:\s*(.+)$/i.exec(
        line
      );
    if (metaMatch) {
      const key = metaMatch[1].toLowerCase();
      const value = metaMatch[2].trim();
      if (key === "production" || key === "title" || key === "project") {
        shootDay.productionTitle = value;
      } else if (key === "date") {
        const normalized = normalizeDateString(value);
        if (normalized) shootDay.date = normalized;
      } else if (key === "location") {
        shootDay.location = value;
      } else if (key.includes("call")) {
        const normalized = normalizeTimeToken(value);
        if (normalized) shootDay.generalCallTime = normalized;
      }
      continue;
    }

    if (section === "cast") {
      const member = parseCastLine(line, true);
      if (member) cast.push(member);
      continue;
    }

    if (section === "scenes") {
      const scene = parseSceneLine(line);
      if (scene) scenes.push(scene);
      continue;
    }

    // Heuristic when no section header has been seen yet:
    // Only accept lines with recognizable film-sheet structure or a time token.
    if (
      /\b(?:scene|sc\.?)\b/i.test(line) ||
      /\b(?:INT\.|EXT\.|INT\/EXT\.)/i.test(line) ||
      /^\d+[a-z]?(?:[.)]|\s*[-–—:])/i.test(line)
    ) {
      const scene = parseSceneLine(line);
      if (scene) scenes.push(scene);
      continue;
    }

    if (
      /\bas\b/i.test(line) ||
      /\([^)]+\)/.test(line) ||
      /.+\s*\/\s*.+/.test(line)
    ) {
      const member = parseCastLine(line, false);
      if (member) {
        cast.push(member);
        continue;
      }
    }

    // Fallback: only accept as a scene if the line contains a valid time token
    const timedScene = parseSceneLine(line);
    if (timedScene) {
      scenes.push(timedScene);
    }
  }

  return sanitizeParsedCallSheet({ shootDay, scenes, cast });
}
