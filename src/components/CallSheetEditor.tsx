"use client";

import { Plus, Trash2 } from "lucide-react";
import type {
  CallSheetData,
  CastMember,
  SceneItem,
  ShootDay,
} from "@/types/call-sheet";

interface CallSheetEditorProps {
  data: CallSheetData;
  onShootDayChange: (shootDay: ShootDay) => void;
  onAddScene: () => void;
  onUpdateScene: (id: string, patch: Partial<SceneItem>) => void;
  onRemoveScene: (id: string) => void;
  onAddCast: () => void;
  onUpdateCast: (id: string, patch: Partial<CastMember>) => void;
  onRemoveCast: (id: string) => void;
}

const INPUT_CLASS =
  "w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-amber-600 focus:outline-none focus:ring-2 focus:ring-amber-600/20";

export function CallSheetEditor({
  data,
  onShootDayChange,
  onAddScene,
  onUpdateScene,
  onRemoveScene,
  onAddCast,
  onUpdateCast,
  onRemoveCast,
}: CallSheetEditorProps) {
  const { shootDay, scenes, cast } = data;

  const updateDayField = <K extends keyof ShootDay>(
    key: K,
    value: ShootDay[K]
  ) => {
    onShootDayChange({ ...shootDay, [key]: value });
  };

  return (
    <div className="space-y-5 print:hidden">
      {/* Shoot Day Section */}
      <section
        aria-labelledby="shoot-day-heading"
        className="rounded-xl border border-stone-300 bg-white p-4 shadow-sm sm:p-5"
      >
        <h2
          id="shoot-day-heading"
          className="text-sm font-bold uppercase tracking-wider text-zinc-700"
        >
          Shoot Day
        </h2>

        <div className="mt-3.5 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label
              htmlFor="production-title"
              className="mb-1 block text-xs font-medium text-zinc-600"
            >
              Production / Unit Name
            </label>
            <input
              id="production-title"
              type="text"
              placeholder="e.g. Last Light on 5th — Day 3"
              value={shootDay.productionTitle}
              onChange={(e) =>
                updateDayField("productionTitle", e.target.value)
              }
              className={INPUT_CLASS}
            />
          </div>

          <div>
            <label
              htmlFor="shoot-date"
              className="mb-1 block text-xs font-medium text-zinc-600"
            >
              Shoot Date
            </label>
            <input
              id="shoot-date"
              type="date"
              value={shootDay.date}
              onChange={(e) => updateDayField("date", e.target.value)}
              className={INPUT_CLASS}
            />
          </div>

          <div>
            <label
              htmlFor="general-call"
              className="mb-1 block text-xs font-medium text-zinc-600"
            >
              General Call Time
            </label>
            <input
              id="general-call"
              type="time"
              value={shootDay.generalCallTime}
              onChange={(e) =>
                updateDayField("generalCallTime", e.target.value)
              }
              className={`${INPUT_CLASS} font-mono tabular-nums`}
            />
          </div>

          <div className="sm:col-span-2">
            <label
              htmlFor="shoot-location"
              className="mb-1 block text-xs font-medium text-zinc-600"
            >
              Location
            </label>
            <input
              id="shoot-location"
              type="text"
              placeholder="e.g. Pier 27 & Ferry Terminal, San Francisco"
              value={shootDay.location}
              onChange={(e) => updateDayField("location", e.target.value)}
              className={INPUT_CLASS}
            />
          </div>
        </div>
      </section>

      {/* Scenes Section */}
      <section
        aria-labelledby="scenes-heading"
        className="rounded-xl border border-stone-300 bg-white p-4 shadow-sm sm:p-5"
      >
        <div className="flex items-center justify-between gap-2">
          <h2
            id="scenes-heading"
            className="text-sm font-bold uppercase tracking-wider text-zinc-700"
          >
            Scenes ({scenes.length})
          </h2>
          <button
            type="button"
            onClick={onAddScene}
            className="inline-flex items-center gap-1.5 rounded-lg bg-zinc-900 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-zinc-800 focus:outline-none focus:ring-2 focus:ring-amber-600"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Scene
          </button>
        </div>

        {scenes.length === 0 ? (
          <p className="mt-3 rounded-lg border border-dashed border-stone-300 bg-stone-50 px-3 py-4 text-center text-xs text-zinc-500">
            No scenes added yet. Click &ldquo;Add Scene&rdquo; to schedule one.
          </p>
        ) : (
          <div className="mt-3 space-y-3">
            {scenes.map((scene, index) => (
              <div
                key={scene.id}
                className="rounded-lg border border-stone-200 bg-stone-50/70 p-3"
              >
                <div className="grid grid-cols-12 gap-2.5">
                  <div className="col-span-4 sm:col-span-3">
                    <label
                      htmlFor={`scene-num-${scene.id}`}
                      className="mb-1 block text-[11px] font-medium text-zinc-600"
                    >
                      Scene #
                    </label>
                    <input
                      id={`scene-num-${scene.id}`}
                      type="text"
                      placeholder="1A"
                      value={scene.sceneNumber}
                      onChange={(e) =>
                        onUpdateScene(scene.id, { sceneNumber: e.target.value })
                      }
                      className={`${INPUT_CLASS} font-mono`}
                    />
                  </div>

                  <div className="col-span-6 sm:col-span-4">
                    <label
                      htmlFor={`scene-time-${scene.id}`}
                      className="mb-1 block text-[11px] font-medium text-zinc-600"
                    >
                      Time
                    </label>
                    <input
                      id={`scene-time-${scene.id}`}
                      type="time"
                      value={scene.time}
                      onChange={(e) =>
                        onUpdateScene(scene.id, { time: e.target.value })
                      }
                      className={`${INPUT_CLASS} font-mono tabular-nums`}
                    />
                  </div>

                  <div className="col-span-2 flex items-end justify-end sm:col-span-5">
                    <button
                      type="button"
                      onClick={() => onRemoveScene(scene.id)}
                      aria-label={`Remove scene ${scene.sceneNumber || index + 1}`}
                      className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-stone-300 bg-white text-zinc-500 transition hover:border-red-300 hover:bg-red-50 hover:text-red-600 focus:outline-none focus:ring-2 focus:ring-red-500"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="col-span-12">
                    <label
                      htmlFor={`scene-desc-${scene.id}`}
                      className="mb-1 block text-[11px] font-medium text-zinc-600"
                    >
                      Description
                    </label>
                    <input
                      id={`scene-desc-${scene.id}`}
                      type="text"
                      placeholder="INT. COFFEE SHOP - MORNING"
                      value={scene.description}
                      onChange={(e) =>
                        onUpdateScene(scene.id, { description: e.target.value })
                      }
                      className={INPUT_CLASS}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Cast Section */}
      <section
        aria-labelledby="cast-heading"
        className="rounded-xl border border-stone-300 bg-white p-4 shadow-sm sm:p-5"
      >
        <div className="flex items-center justify-between gap-2">
          <h2
            id="cast-heading"
            className="text-sm font-bold uppercase tracking-wider text-zinc-700"
          >
            Cast ({cast.length})
          </h2>
          <button
            type="button"
            onClick={onAddCast}
            className="inline-flex items-center gap-1.5 rounded-lg bg-zinc-900 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-zinc-800 focus:outline-none focus:ring-2 focus:ring-amber-600"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Cast
          </button>
        </div>

        {cast.length === 0 ? (
          <p className="mt-3 rounded-lg border border-dashed border-stone-300 bg-stone-50 px-3 py-4 text-center text-xs text-zinc-500">
            No cast added yet. Click &ldquo;Add Cast&rdquo; to assign a call
            time.
          </p>
        ) : (
          <div className="mt-3 space-y-3">
            {cast.map((member, index) => (
              <div
                key={member.id}
                className="rounded-lg border border-stone-200 bg-stone-50/70 p-3"
              >
                <div className="grid grid-cols-12 gap-2.5">
                  <div className="col-span-12 sm:col-span-5">
                    <label
                      htmlFor={`cast-name-${member.id}`}
                      className="mb-1 block text-[11px] font-medium text-zinc-600"
                    >
                      Actor Name
                    </label>
                    <input
                      id={`cast-name-${member.id}`}
                      type="text"
                      placeholder="Maya Lin"
                      value={member.name}
                      onChange={(e) =>
                        onUpdateCast(member.id, { name: e.target.value })
                      }
                      className={INPUT_CLASS}
                    />
                  </div>

                  <div className="col-span-6 sm:col-span-4">
                    <label
                      htmlFor={`cast-char-${member.id}`}
                      className="mb-1 block text-[11px] font-medium text-zinc-600"
                    >
                      Character
                    </label>
                    <input
                      id={`cast-char-${member.id}`}
                      type="text"
                      placeholder="ELENA"
                      value={member.character}
                      onChange={(e) =>
                        onUpdateCast(member.id, { character: e.target.value })
                      }
                      className={INPUT_CLASS}
                    />
                  </div>

                  <div className="col-span-4 sm:col-span-2">
                    <label
                      htmlFor={`cast-time-${member.id}`}
                      className="mb-1 block text-[11px] font-medium text-zinc-600"
                    >
                      Call
                    </label>
                    <input
                      id={`cast-time-${member.id}`}
                      type="time"
                      value={member.callTime}
                      onChange={(e) =>
                        onUpdateCast(member.id, { callTime: e.target.value })
                      }
                      className={`${INPUT_CLASS} font-mono tabular-nums`}
                    />
                  </div>

                  <div className="col-span-2 flex items-end justify-end sm:col-span-1">
                    <button
                      type="button"
                      onClick={() => onRemoveCast(member.id)}
                      aria-label={`Remove cast member ${member.name || index + 1}`}
                      className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-stone-300 bg-white text-zinc-500 transition hover:border-red-300 hover:bg-red-50 hover:text-red-600 focus:outline-none focus:ring-2 focus:ring-red-500"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
