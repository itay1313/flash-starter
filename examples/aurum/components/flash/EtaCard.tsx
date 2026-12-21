"use client";

import { useEffect, useState } from "react";
import { cx } from "./cx";
import { SplitFlap } from "./fx/SplitFlap";

/**
 * Card (Aurum), the package snapshot. The ETA is the hero: a live countdown
 * on a departures board, with the window and how often that window holds
 * next to it, never a false-precise single minute.
 */
export function EtaCard({
  parcel,
  seconds,
  window: range,
  confidence,
  stops,
  className,
}: {
  parcel: string;
  /** Seconds until the middle of the window, when the page loads. */
  seconds: number;
  window: string;
  confidence: string;
  stops: number;
  className?: string;
}) {
  const [left, setLeft] = useState(seconds);
  useEffect(() => {
    const t = window.setInterval(() => setLeft((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(t);
  }, []);
  const hh = String(Math.floor(left / 3600)).padStart(2, "0");
  const mm = String(Math.floor((left % 3600) / 60)).padStart(2, "0");
  const ss = String(left % 60).padStart(2, "0");
  const spoken = `${Math.floor(left / 60)} minutes`;

  return (
    <section
      data-flash-id="card"
      data-flash-variant="eta"
      aria-label={`Parcel ${parcel}`}
      className={cx("@container flex flex-col gap-24 rounded-[var(--rounded-md)] bg-foreground p-24 text-background md:gap-32 md:p-48", className)}
    >
      <div className="flex items-center justify-between gap-16 font-mono text-caption uppercase tracking-wide">
        <span>{parcel} · Arrives in</span>
        <span className="flex items-center gap-8">
          <span className="fx-live" aria-hidden="true" />
          Live
        </span>
      </div>
      <SplitFlap value={`${hh}:${mm}:${ss}`} label={`Arrives in ${spoken}`} className="fx-flap-xl" />
      <dl className="fx-board-rule grid grid-cols-2 gap-24 pt-24 md:grid-cols-3">
        <div className="flex flex-col gap-4">
          <dt className="font-text text-caption">Window</dt>
          <dd className="font-heading text-xl font-semibold tabular-nums md:text-2xl">{range}</dd>
        </div>
        <div className="flex flex-col gap-4">
          <dt className="font-text text-caption">How often it holds</dt>
          <dd className="font-heading text-xl font-semibold tabular-nums md:text-2xl">{confidence}</dd>
        </div>
        <div className="flex flex-col gap-4">
          <dt className="font-text text-caption">Stops before yours</dt>
          <dd className="font-heading text-xl font-semibold tabular-nums md:text-2xl">
            <SplitFlap value={String(stops).padStart(2, "0")} label={String(stops)} />
          </dd>
        </div>
      </dl>
    </section>
  );
}
