"use client";

import { useEffect, useRef, useState } from "react";
import { Sparkles, X } from "lucide-react";
import type { ParsedCallSheet } from "@/lib/parser";

interface PasteImportModalProps {
  isOpen: boolean;
  onClose: () => void;
  onApply: (parsed: ParsedCallSheet, replaceExisting: boolean) => void;
}

const EXAMPLE_TEXT = `Production: Midnight Espresso — Unit 1
Date: 2026-12-20
Location: 410 Townsend St, San Francisco
General Call: 06:30

CAST
06:30 - Elena Vance (BARISTA)
07:15 - Jordan Cole as DETECTIVE PARK

SCENES
07:45 - Scene 1A: INT. ESPRESSO BAR - MORNING
09:30 - Scene 2: EXT. SIDEWALK PATIO - DAY
1:15 PM - Scene 5B: INT. BACK ALLEY - AFTERNOON`;

export function PasteImportModal({
  isOpen,
  onClose,
  onApply,
}: PasteImportModalProps) {
  const [text, setText] = useState("");
  const [replaceExisting, setReplaceExisting] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (isOpen) {
      textareaRef.current?.focus();
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!text.trim()) {
      setError("Paste a plain-text scene or cast list first.");
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      const response = await fetch("/api/parse-sheet", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text }),
      });

      const payload = (await response.json()) as {
        error?: string;
        parsed?: ParsedCallSheet;
      };

      if (!response.ok || !payload.parsed) {
        setError(
          payload.error ||
            "Could not recognize scenes or cast in that text. Check the format examples below."
        );
        return;
      }

      const { parsed } = payload;
      if (
        !parsed.shootDay &&
        parsed.scenes.length === 0 &&
        parsed.cast.length === 0
      ) {
        setError(
          "No scenes, cast, or shoot details detected. Check the format examples below and try again."
        );
        return;
      }

      onApply(parsed, replaceExisting);
      setText("");
      onClose();
    } catch {
      setError("Network error while parsing text. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="paste-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/50 p-4 backdrop-blur-[1px] print:hidden"
    >
      <div className="w-full max-w-lg rounded-xl border border-stone-300 bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-stone-200 px-5 py-3.5">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-amber-600" />
            <h2
              id="paste-modal-title"
              className="text-sm font-bold text-zinc-900"
            >
              Paste Scene / Cast List
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close paste dialog"
            className="rounded-lg p-1.5 text-zinc-500 hover:bg-stone-100 hover:text-zinc-900"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5 p-5">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs text-zinc-600">
              Paste notes from email or WhatsApp to auto-fill your call sheet.
            </p>
            <button
              type="button"
              onClick={() => {
                setText(EXAMPLE_TEXT);
                setError(null);
              }}
              className="shrink-0 text-xs font-semibold text-amber-700 hover:underline"
            >
              Insert example
            </button>
          </div>

          <textarea
            ref={textareaRef}
            rows={7}
            value={text}
            onChange={(e) => {
              setText(e.target.value);
              if (error) setError(null);
            }}
            placeholder={`07:30 - Scene 1A: INT. DINER - MORNING\n2:30 PM - Scene 3: EXT. ROOFTOP\nMaya Lin (Elena) - 6:30am`}
            aria-label="Plain text schedule"
            className="w-full rounded-lg border border-stone-300 bg-stone-50 p-3 font-mono text-xs text-zinc-900 placeholder:text-zinc-400 focus:border-amber-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-600/20"
          />

          <div className="rounded-lg border border-stone-200 bg-stone-50 px-3 py-2.5 text-[11px] text-zinc-600">
            <p className="font-semibold text-zinc-800">
              Easy formats everyone can paste:
            </p>
            <ul className="mt-1 space-y-0.5 font-mono text-[11px] text-zinc-700">
              <li>07:30 - Scene 1A: INT. DINER - MORNING</li>
              <li>2B - EXT. ALLEYWAY - 2:30 PM</li>
              <li>Maya Lin (Elena) - 6:30am</li>
              <li>Date: 2026-12-20 &middot; Location: Pier 27 &middot; General Call: 06:30</li>
            </ul>
          </div>

          <label className="flex items-center gap-2 text-xs text-zinc-700">
            <input
              type="checkbox"
              checked={replaceExisting}
              onChange={(e) => setReplaceExisting(e.target.checked)}
              className="h-4 w-4 rounded border-stone-300 accent-amber-700"
            />
            Replace current scenes &amp; cast (uncheck to append)
          </label>

          {error && (
            <p
              role="alert"
              className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700"
            >
              {error}
            </p>
          )}

          <div className="flex items-center justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-stone-300 bg-white px-3.5 py-2 text-xs font-semibold text-zinc-700 hover:bg-stone-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="rounded-lg bg-zinc-900 px-4 py-2 text-xs font-semibold text-white transition hover:bg-zinc-800 disabled:opacity-50"
            >
              {isSubmitting ? "Parsing..." : "Fill Call Sheet"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
