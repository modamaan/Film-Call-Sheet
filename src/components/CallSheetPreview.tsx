"use client";

import { Calendar, Clock, Clapperboard, MapPin, Users } from "lucide-react";
import {
  buildTimeline,
  formatShootDate,
  formatTime12h,
  parseTimeToMinutes,
} from "@/lib/schedule";
import type { CallSheetData, TimelineItem } from "@/types/call-sheet";

interface CallSheetPreviewProps {
  data: CallSheetData;
}

function TimelineBadge({ item }: { item: TimelineItem }) {
  if (item.kind === "general") {
    return (
      <span className="inline-flex items-center rounded bg-amber-100 px-2 py-0.5 text-[11px] font-semibold tracking-wide text-amber-900 uppercase">
        Crew Call
      </span>
    );
  }
  if (item.kind === "cast") {
    return (
      <span className="inline-flex items-center rounded bg-emerald-100 px-2 py-0.5 text-[11px] font-semibold tracking-wide text-emerald-900 uppercase">
        Cast Call
      </span>
    );
  }
  return (
    <span className="inline-flex items-center rounded bg-zinc-900 px-2 py-0.5 font-mono text-[11px] font-semibold tracking-wide text-white uppercase">
      Sc. {item.sceneNumber}
    </span>
  );
}

export function CallSheetPreview({ data }: CallSheetPreviewProps) {
  const { shootDay, scenes, cast } = data;
  const timeline = buildTimeline(data);

  const sortedCast = [...cast].sort(
    (a, b) => parseTimeToMinutes(a.callTime) - parseTimeToMinutes(b.callTime)
  );

  return (
    <article
      aria-label="Call sheet preview"
      className="rounded-xl border border-stone-300 bg-white shadow-sm print:rounded-none print:border-zinc-400 print:shadow-none"
    >
      {/* Masthead */}
      <header className="border-b border-stone-200 bg-zinc-900 px-5 py-5 text-white rounded-t-xl print:rounded-none print:bg-white print:text-zinc-900 print:border-b-2 print:border-zinc-900">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0 flex-1">
            <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-amber-400 print:text-zinc-600">
              Production Call Sheet
            </p>
            <h2 className="mt-1 text-xl font-semibold tracking-tight sm:text-2xl">
              {shootDay.productionTitle.trim() || "Untitled Shoot Day"}
            </h2>
          </div>

          <div className="rounded-lg border border-zinc-700 bg-zinc-800/90 px-3.5 py-2 text-right print:border-zinc-900 print:bg-zinc-100">
            <div className="text-[11px] font-medium uppercase tracking-wider text-zinc-300 print:text-zinc-600">
              General Call
            </div>
            <div className="font-mono text-lg font-bold tabular-nums text-amber-400 print:text-zinc-900">
              {formatTime12h(shootDay.generalCallTime)}
            </div>
          </div>
        </div>

        <dl className="mt-4 grid grid-cols-1 gap-2.5 border-t border-zinc-800 pt-3.5 text-sm sm:grid-cols-2 print:border-zinc-300">
          <div className="flex items-center gap-2 text-zinc-200 print:text-zinc-800">
            <Calendar className="h-4 w-4 shrink-0 text-amber-400 print:text-zinc-700" />
            <dt className="sr-only">Shoot Date</dt>
            <dd className="font-medium">{formatShootDate(shootDay.date)}</dd>
          </div>

          <div className="flex items-center gap-2 text-zinc-200 print:text-zinc-800">
            <MapPin className="h-4 w-4 shrink-0 text-amber-400 print:text-zinc-700" />
            <dt className="sr-only">Location</dt>
            <dd className="truncate font-medium">
              {shootDay.location.trim() || "Location TBD"}
            </dd>
          </div>
        </dl>
      </header>

      {/* Quick counts */}
      <div className="flex items-center justify-between border-b border-stone-200 bg-stone-50 px-5 py-2.5 text-xs font-medium text-zinc-600 print:bg-white">
        <span className="inline-flex items-center gap-1.5">
          <Clapperboard className="h-3.5 w-3.5 text-zinc-500" />
          {scenes.length} {scenes.length === 1 ? "Scene" : "Scenes"}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <Users className="h-3.5 w-3.5 text-zinc-500" />
          {cast.length} {cast.length === 1 ? "Cast Member" : "Cast Members"}
        </span>
      </div>

      {/* Chronological Timeline */}
      <section className="px-5 py-5" aria-labelledby="schedule-heading">
        <div className="mb-3 flex items-center justify-between">
          <h3
            id="schedule-heading"
            className="text-xs font-bold uppercase tracking-wider text-zinc-500"
          >
            Day Schedule (Time Order)
          </h3>
          <span className="inline-flex items-center gap-1 text-xs text-zinc-500">
            <Clock className="h-3.5 w-3.5" />
            Local Time
          </span>
        </div>

        {timeline.length === 0 ? (
          <div
            role="status"
            className="rounded-lg border border-dashed border-stone-300 bg-stone-50 px-4 py-8 text-center"
          >
            <p className="text-sm font-medium text-zinc-700">
              No schedule items yet
            </p>
            <p className="mt-1 text-xs text-zinc-500">
              Add a general call time, scenes, or cast members to build the
              chronological sheet.
            </p>
          </div>
        ) : (
          <ol className="divide-y divide-stone-200 rounded-lg border border-stone-200">
            {timeline.map((item) => (
              <li
                key={`${item.kind}-${item.id}`}
                className="flex items-start gap-3.5 px-3.5 py-3 sm:items-center sm:gap-4"
              >
                <div className="w-20 shrink-0 pt-0.5 sm:pt-0">
                  <div className="font-mono text-sm font-bold tabular-nums text-zinc-900">
                    {formatTime12h(item.time)}
                  </div>
                  {item.time ? (
                    <div className="font-mono text-[11px] tabular-nums text-zinc-400">
                      {item.time}
                    </div>
                  ) : null}
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <TimelineBadge item={item} />
                    {item.kind === "general" && (
                      <span className="text-sm font-semibold text-zinc-900">
                        {item.title}
                      </span>
                    )}
                    {item.kind === "cast" && (
                      <span className="text-sm font-semibold text-zinc-900">
                        {item.name}
                      </span>
                    )}
                  </div>

                  {item.kind === "general" && (
                    <p className="mt-1 text-xs text-zinc-600">{item.subtitle}</p>
                  )}
                  {item.kind === "cast" && (
                    <p className="mt-1 text-xs font-medium uppercase tracking-wide text-zinc-600">
                      Character: {item.character}
                    </p>
                  )}
                  {item.kind === "scene" && (
                    <p className="mt-1 text-sm font-medium text-zinc-800">
                      {item.description}
                    </p>
                  )}
                </div>
              </li>
            ))}
          </ol>
        )}
      </section>

      {/* Cast Summary */}
      {sortedCast.length > 0 && (
        <section
          className="border-t border-stone-200 px-5 py-4"
          aria-labelledby="cast-summary-heading"
        >
          <h3
            id="cast-summary-heading"
            className="mb-2.5 text-xs font-bold uppercase tracking-wider text-zinc-500"
          >
            Cast Roster
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-stone-200 text-xs text-zinc-500">
                  <th className="py-1.5 pr-3 font-medium">Actor</th>
                  <th className="py-1.5 pr-3 font-medium">Character</th>
                  <th className="py-1.5 text-right font-medium">Call Time</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {sortedCast.map((member) => (
                  <tr key={member.id}>
                    <td className="py-2 pr-3 font-medium text-zinc-900">
                      {member.name.trim() || "Unnamed"}
                    </td>
                    <td className="py-2 pr-3 text-xs uppercase tracking-wide text-zinc-600">
                      {member.character.trim() || "—"}
                    </td>
                    <td className="py-2 text-right font-mono text-xs font-semibold tabular-nums text-zinc-900">
                      {formatTime12h(member.callTime)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </article>
  );
}
