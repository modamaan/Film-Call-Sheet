"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import {
  Check,
  Clapperboard,
  Eye,
  Pencil,
  Printer,
  RotateCcw,
  Share2,
  Sparkles,
  Trash,
} from "lucide-react";
import { CallSheetEditor } from "@/components/CallSheetEditor";
import { CallSheetPreview } from "@/components/CallSheetPreview";
import { HeroSection, type HeroAction } from "@/components/HeroSection";
import { PasteImportModal } from "@/components/PasteImportModal";
import type { ParsedCallSheet } from "@/lib/parser";
import {
  decodeSheetFromHash,
  EMPTY_CALL_SHEET,
  encodeSheetToHash,
  SAMPLE_CALL_SHEET,
  STORAGE_KEY,
} from "@/lib/schedule";
import type {
  CallSheetData,
  CastMember,
  SceneItem,
  ShootDay,
} from "@/types/call-sheet";

function makeId(prefix: string): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return `${prefix}-${crypto.randomUUID().slice(0, 8)}`;
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

const emptySubscribe = () => () => {};

function useIsClient(): boolean {
  return useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
}

function loadInitialSheet(): {
  data: CallSheetData;
  fromShare: boolean;
} {
  const hashSheet = decodeSheetFromHash(window.location.hash);
  if (hashSheet) {
    return { data: hashSheet, fromShare: true };
  }

  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved) as CallSheetData;
      if (
        parsed &&
        parsed.shootDay &&
        Array.isArray(parsed.scenes) &&
        Array.isArray(parsed.cast)
      ) {
        return { data: parsed, fromShare: false };
      }
    }
  } catch {
    // Ignore malformed localStorage and fall back to sample sheet
  }

  return { data: SAMPLE_CALL_SHEET, fromShare: false };
}

export function CallSheetApp() {
  const isClient = useIsClient();

  if (!isClient) {
    return (
      <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6">
        <div className="h-12 w-48 animate-pulse rounded-lg bg-stone-200" />
        <div className="mt-6 h-96 animate-pulse rounded-xl bg-stone-200" />
      </div>
    );
  }

  return <CallSheetWorkspace />;
}

function CallSheetWorkspace() {
  const [initial] = useState(loadInitialSheet);
  const [data, setData] = useState<CallSheetData>(initial.data);
  const [loadedFromShare, setLoadedFromShare] = useState(initial.fromShare);
  const [showHero, setShowHero] = useState(!initial.fromShare);
  const [mobileTab, setMobileTab] = useState<"preview" | "edit">("preview");
  const [isPasteOpen, setIsPasteOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleEnterFromHero = (action: HeroAction) => {
    setShowHero(false);
    if (action === "paste") {
      setIsPasteOpen(true);
    } else if (action === "preview") {
      setMobileTab("preview");
    } else {
      setMobileTab("edit");
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      // Ignore storage quota errors in private browsing
    }
  }, [data]);

  const commitEdit = (updater: (prev: CallSheetData) => CallSheetData) => {
    setData(updater);
    if (window.location.hash.startsWith("#s=")) {
      window.history.replaceState(null, "", window.location.pathname);
    }
  };

  const handleShootDayChange = (shootDay: ShootDay) => {
    commitEdit((prev) => ({ ...prev, shootDay }));
  };

  const handleAddScene = () => {
    commitEdit((prev) => ({
      ...prev,
      scenes: [
        ...prev.scenes,
        {
          id: makeId("scene"),
          sceneNumber: String(prev.scenes.length + 1),
          description: "",
          time: "",
        },
      ],
    }));
  };

  const handleUpdateScene = (id: string, patch: Partial<SceneItem>) => {
    commitEdit((prev) => ({
      ...prev,
      scenes: prev.scenes.map((scene) =>
        scene.id === id ? { ...scene, ...patch } : scene
      ),
    }));
  };

  const handleRemoveScene = (id: string) => {
    commitEdit((prev) => ({
      ...prev,
      scenes: prev.scenes.filter((scene) => scene.id !== id),
    }));
  };

  const handleAddCast = () => {
    commitEdit((prev) => ({
      ...prev,
      cast: [
        ...prev.cast,
        {
          id: makeId("cast"),
          name: "",
          character: "",
          callTime: prev.shootDay.generalCallTime || "",
        },
      ],
    }));
  };

  const handleUpdateCast = (id: string, patch: Partial<CastMember>) => {
    commitEdit((prev) => ({
      ...prev,
      cast: prev.cast.map((member) =>
        member.id === id ? { ...member, ...patch } : member
      ),
    }));
  };

  const handleRemoveCast = (id: string) => {
    commitEdit((prev) => ({
      ...prev,
      cast: prev.cast.filter((member) => member.id !== id),
    }));
  };

  const handleApplyParsed = (
    parsed: ParsedCallSheet,
    replaceExisting: boolean
  ) => {
    const newScenes: SceneItem[] = parsed.scenes.map((scene) => ({
      ...scene,
      id: makeId("scene"),
    }));
    const newCast: CastMember[] = parsed.cast.map((member) => ({
      ...member,
      id: makeId("cast"),
    }));

    commitEdit((prev) => ({
      shootDay: {
        ...prev.shootDay,
        ...(parsed.shootDay ?? {}),
      },
      scenes: replaceExisting ? newScenes : [...prev.scenes, ...newScenes],
      cast: replaceExisting ? newCast : [...prev.cast, ...newCast],
    }));
    setLoadedFromShare(false);
  };

  const handleShare = async () => {
    const hash = encodeSheetToHash(data);
    const shareUrl = `${window.location.origin}${window.location.pathname}${hash}`;

    let didCopy = false;
    try {
      await navigator.clipboard.writeText(shareUrl);
      didCopy = true;
    } catch {
      const textarea = document.createElement("textarea");
      textarea.value = shareUrl;
      textarea.setAttribute("readonly", "");
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.select();
      didCopy = document.execCommand("copy");
      document.body.removeChild(textarea);
    }

    if (didCopy) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleLoadSample = () => {
    setData(SAMPLE_CALL_SHEET);
    setLoadedFromShare(false);
    window.history.replaceState(null, "", window.location.pathname);
  };

  const handleClear = () => {
    setData(EMPTY_CALL_SHEET);
    setLoadedFromShare(false);
    setMobileTab("edit");
    window.history.replaceState(null, "", window.location.pathname);
  };

  if (showHero) {
    return <HeroSection onEnterSheet={handleEnterFromHero} />;
  }

  return (
    <div className="min-h-screen flex flex-col">
      {/* Top Toolbar */}
      <header className="sticky top-0 z-30 border-b border-stone-300 bg-[#f7f6f2]/95 backdrop-blur print:hidden">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <button
            type="button"
            onClick={() => setShowHero(true)}
            title="Back to intro"
            className="flex items-center gap-2.5 text-left transition hover:opacity-80 focus:outline-none focus:ring-2 focus:ring-amber-600 rounded-lg"
          >
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-zinc-900 text-amber-400">
              <Clapperboard className="h-4 w-4" />
            </div>
            <div>
              <h1 className="text-sm font-bold tracking-tight text-zinc-900">
                SLATE
              </h1>
              <p className="text-[11px] text-zinc-500">
                Film Call Sheet · Saved in browser
              </p>
            </div>
          </button>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setIsPasteOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-amber-300 bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-900 transition hover:bg-amber-100"
            >
              <Sparkles className="h-3.5 w-3.5" />
              Paste List
            </button>

            <button
              type="button"
              onClick={handleLoadSample}
              title="Reset to sample shoot"
              className="inline-flex items-center gap-1.5 rounded-lg border border-stone-300 bg-white px-2.5 py-1.5 text-xs font-medium text-zinc-700 transition hover:bg-stone-50"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Sample</span>
            </button>

            <button
              type="button"
              onClick={handleClear}
              title="Clear call sheet"
              className="inline-flex items-center gap-1.5 rounded-lg border border-stone-300 bg-white px-2.5 py-1.5 text-xs font-medium text-zinc-700 transition hover:bg-stone-50"
            >
              <Trash className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Clear</span>
            </button>

            <button
              type="button"
              onClick={handleShare}
              className="inline-flex items-center gap-1.5 rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-xs font-semibold text-zinc-800 transition hover:bg-stone-50"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-600" />
                  Copied Link
                </>
              ) : (
                <>
                  <Share2 className="h-3.5 w-3.5" />
                  Share
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 rounded-lg bg-zinc-900 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-zinc-800"
            >
              <Printer className="h-3.5 w-3.5" />
              Print
            </button>
          </div>
        </div>

        {/* Mobile View Switcher */}
        <div className="border-t border-stone-200 px-4 py-2 lg:hidden">
          <div
            role="tablist"
            aria-label="Call sheet mode"
            className="grid grid-cols-2 rounded-lg bg-stone-200/80 p-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={mobileTab === "preview"}
              onClick={() => setMobileTab("preview")}
              className={`inline-flex items-center justify-center gap-1.5 rounded-md py-1.5 text-xs font-semibold transition ${
                mobileTab === "preview"
                  ? "bg-white text-zinc-900 shadow-sm"
                  : "text-zinc-600 hover:text-zinc-900"
              }`}
            >
              <Eye className="h-3.5 w-3.5" />
              Call Sheet
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mobileTab === "edit"}
              onClick={() => setMobileTab("edit")}
              className={`inline-flex items-center justify-center gap-1.5 rounded-md py-1.5 text-xs font-semibold transition ${
                mobileTab === "edit"
                  ? "bg-white text-zinc-900 shadow-sm"
                  : "text-zinc-600 hover:text-zinc-900"
              }`}
            >
              <Pencil className="h-3.5 w-3.5" />
              Edit Details
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-5 sm:px-6 lg:py-7 print:max-w-none print:p-0">
        {loadedFromShare && (
          <div className="mb-4 flex items-center justify-between gap-3 rounded-lg border border-amber-300 bg-amber-50 px-3.5 py-2 text-xs text-amber-950 print:hidden">
            <span>
              Opened from a shared call sheet link. Any edits you make are saved
              locally in your browser.
            </span>
            <button
              type="button"
              onClick={() => setLoadedFromShare(false)}
              className="font-semibold underline"
            >
              Dismiss
            </button>
          </div>
        )}

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start print:block">
          <div
            className={`lg:col-span-5 ${
              mobileTab === "edit" ? "block" : "hidden lg:block"
            } print:hidden`}
          >
            <CallSheetEditor
              data={data}
              onShootDayChange={handleShootDayChange}
              onAddScene={handleAddScene}
              onUpdateScene={handleUpdateScene}
              onRemoveScene={handleRemoveScene}
              onAddCast={handleAddCast}
              onUpdateCast={handleUpdateCast}
              onRemoveCast={handleRemoveCast}
            />
          </div>

          <div
            className={`lg:col-span-7 lg:sticky lg:top-20 ${
              mobileTab === "preview" ? "block" : "hidden lg:block"
            } print:block print:static`}
          >
            <CallSheetPreview data={data} />
          </div>
        </div>
      </main>

      {isPasteOpen && (
        <PasteImportModal
          isOpen={isPasteOpen}
          onClose={() => setIsPasteOpen(false)}
          onApply={handleApplyParsed}
        />
      )}
    </div>
  );
}
