import { Button, Heading, Input, Text, TextLink } from "@/components/flash";
import { cx } from "@/components/flash/cx";
import { DataTable } from "@/components/flash/DataTable";
import { EtaCard } from "@/components/flash/EtaCard";
import { ProgressIndicator, type Stop } from "@/components/flash/ProgressIndicator";
import { StatusChip, type Status } from "@/components/flash/StatusChip";
import { CountUp } from "@/components/flash/fx/CountUp";
import { Scramble } from "@/components/flash/fx/Scramble";
import { ThemeToggle } from "@/components/flash/fx/ThemeToggle";
import "./fx-aurum.css";

/*
 * Aurum: parcel tracking. The idea: a departures board. The one thing a
 * reader came for is when the parcel arrives, so that is the hero, on the
 * one large inverted area, flipping as it counts. Everything else is the
 * evidence that the time can be trusted.
 */

const route: Stop[] = [
  { label: "Collected", place: "Pantin depot", time: "06:12", state: "done" },
  { label: "Sorted", place: "Paris 11e hub", time: "07:40", state: "done" },
  { label: "Out for delivery", place: "Rue Oberkampf", time: "Since 13:05", state: "active" },
  { label: "Your door", place: "12 Rue Saint-Maur", time: "14:32 to 14:38", state: "next" },
];

const board: { code: string; to: string; status: Status; eta: string }[] = [
  { code: "AU-7Q4-K19", to: "Rue Saint-Maur", status: "transit", eta: "14:35" },
  { code: "AU-2M8-P04", to: "Boulevard Voltaire", status: "transit", eta: "14:41" },
  { code: "AU-9F1-T77", to: "Rue de la Roquette", status: "delayed", eta: "15:20" },
  { code: "AU-3C6-R12", to: "Passage Saint-Ambroise", status: "arrived", eta: "13:58" },
  { code: "AU-5H2-W30", to: "Avenue Parmentier", status: "transit", eta: "14:52" },
  { code: "AU-8K7-D45", to: "Rue Jean-Pierre Timbaud", status: "transit", eta: "15:04" },
];

const cities = [
  { city: "Paris", drops: "184,220", within: "92.4", error: "1.8" },
  { city: "Lyon", drops: "61,905", within: "93.1", error: "1.6" },
  { city: "Marseille", drops: "48,317", within: "89.7", error: "2.4" },
  { city: "Lille", drops: "27,044", within: "91.2", error: "2.0" },
];

const nav = ["Track", "Business", "Drivers", "Status"];
const eyebrow = "font-mono text-caption uppercase tracking-wide text-muted-foreground";

export default function Home() {
  return (
    <>
      <header className="sticky top-0 z-40 border-b border-border bg-background">
        <div className="mx-auto flex max-w-container items-center justify-between gap-24 px-page-x py-16">
          <div className="flex items-center gap-24">
            <span className="font-heading text-xl font-bold tracking-tight text-foreground">Aurum</span>
            <span className="hidden items-center gap-8 font-mono text-caption uppercase tracking-wide text-muted-foreground md:flex">
              <span className="fx-live" aria-hidden="true" />
              <span>
                <CountUp to={2418} /> parcels moving
              </span>
            </span>
          </div>
          <nav aria-label="Main" className="hidden md:block">
            <ul className="flex gap-32">
              {nav.map((n) => (
                <li key={n}>
                  <TextLink href={`#${n.toLowerCase()}`} variant="muted" className="inline-block py-8">
                    {n}
                  </TextLink>
                </li>
              ))}
            </ul>
          </nav>
          <div className="flex items-center gap-12">
            <ThemeToggle />
            <Button href="#track" variant="ghost" size="sm" className="border border-border-strong">
              Track a parcel
            </Button>
          </div>
        </div>
      </header>

      <main id="main">
        {/* The one thing: when it arrives. */}
        <section id="track" aria-labelledby="hero-title" className="mx-auto max-w-container px-page-x pb-32 pt-48 md:pt-80">
          <div className="grid items-end gap-32 pb-48 md:grid-cols-12 md:gap-24">
            <div className="flex flex-col gap-24 md:col-span-7">
              <Text variant="overline" tone="muted">
                <Scramble text="AU-7Q4-K19 · Out for delivery" />
              </Text>
              <Heading level={1} id="hero-title" size="display" className="md:text-[calc(var(--text-5xl)*1.5)]">
                Your parcel is nine stops away.
              </Heading>
            </div>
            <div className="flex flex-col gap-24 md:col-span-4 md:col-start-9">
              <Text tone="muted">
                Mira is on Rue Oberkampf. We redraw the time every 30 seconds from her route and the traffic ahead, and say
                how often the window holds.
              </Text>
              <form action="#track" className="flex items-end gap-12">
                <Input label="Tracking number" name="code" placeholder="AU-7Q4-K19" className="flex-1 [&_input]:font-mono [&_input]:uppercase" />
                <Button type="submit" data-fx="snap">
                  Track <span className="fx-arrow" aria-hidden="true">→</span>
                </Button>
              </form>
            </div>
          </div>
          <EtaCard parcel="AU-7Q4-K19" seconds={41 * 60 + 52} window="14:32 to 14:38" confidence="92 in 100" stops={9} />
        </section>

        <section aria-labelledby="route-title" className="mx-auto max-w-container px-page-x py-64">
          <div className="flex flex-col gap-8 pb-40">
            <Text variant="overline" tone="muted">Route</Text>
            <Heading level={2} id="route-title" className="text-2xl md:text-4xl">
              Two legs done, one moving, then you.
            </Heading>
          </div>
          <ProgressIndicator stops={route} />
        </section>

        {/* The board: every parcel nearby, read like departures. */}
        <section id="business" aria-labelledby="board-title" className="mx-auto max-w-container px-page-x py-64">
          <div className="flex flex-col justify-between gap-16 pb-32 md:flex-row md:items-end">
            <div className="flex flex-col gap-8">
              <Text variant="overline" tone="muted">Paris 11e · now</Text>
              <Heading level={2} id="board-title" className="text-2xl md:text-4xl">
                Every parcel on this round, as it moves.
              </Heading>
            </div>
            <Text variant="caption" tone="muted">Times refresh every 30 seconds.</Text>
          </div>
          <DataTable
            caption="Parcels on the Paris 11e round, with status and arrival time"
            columns={[
              { key: "code", label: "Parcel" },
              { key: "to", label: "Going to", className: "hidden md:table-cell" },
              { key: "status", label: "Status" },
              { key: "eta", label: "Arrives", align: "end" },
            ]}
            rows={board.map((b, i) => ({
              code: <Scramble text={b.code} delay={i * 90} className="font-mono text-body-2" />,
              to: b.to,
              status: <StatusChip status={b.status} />,
              eta: <span className={cx("font-heading text-xl font-semibold", b.status === "delayed" && "text-warning")}>{b.eta}</span>,
            }))}
          />
        </section>

        {/* The evidence: the claim first, then the numbers for whoever checks. */}
        <section id="drivers" aria-labelledby="proof-title" className="mx-auto max-w-container px-page-x py-64">
          <div className="grid gap-32 border-t border-border-strong pt-48 md:grid-cols-12">
            <div className="flex flex-col gap-16 md:col-span-6">
              <Text variant="overline" tone="muted">Last 30 days</Text>
              <Heading level={2} id="proof-title" className="text-2xl md:text-4xl">
                92% of our windows are right to within three minutes.
              </Heading>
              <Text tone="muted" className="max-w-prose">
                Marseille is lowest, at 89.7%, because of the port traffic after 16:00. We show a wider window there rather
                than a confident wrong one.
              </Text>
            </div>
            <dl className="grid grid-cols-3 gap-16 self-end md:col-span-5 md:col-start-8">
              {[
                { n: 321486, d: 0, unit: "", label: "drops" },
                { n: 92.1, d: 1, unit: "%", label: "within 3 min" },
                { n: 1.9, d: 1, unit: "min", label: "median miss" },
              ].map((s) => (
                <div key={s.label} className="flex flex-col gap-4">
                  <dt className={eyebrow}>{s.label}</dt>
                  <dd className="font-heading text-2xl font-semibold tabular-nums text-foreground md:text-3xl">
                    <CountUp to={s.n} decimals={s.d} />
                    <span className="pl-2 font-text text-body-2 font-regular text-muted-foreground">{s.unit}</span>
                  </dd>
                </div>
              ))}
            </dl>
          </div>
          <div className="pt-48">
            <DataTable
              caption="Delivery window accuracy by city, last 30 days"
              columns={[
                { key: "city", label: "City" },
                { key: "drops", label: "Drops", align: "end" },
                { key: "within", label: "Within 3 min (%)", align: "end" },
                { key: "error", label: "Median miss (min)", align: "end" },
              ]}
              rows={cities.map((c) => ({ ...c, city: <span className="font-heading font-semibold">{c.city}</span> }))}
            />
            <Text variant="caption" tone="muted" className="pt-12">
              Source: Aurum driver scans, 21 Nov to 20 Dec 2026. A window counts as right when the scan lands inside it.
            </Text>
          </div>
        </section>

        <section id="status" aria-labelledby="alert-title" className="mx-auto max-w-container px-page-x py-96">
          <div className="grid gap-32 md:grid-cols-12">
            <Heading level={2} id="alert-title" className="text-2xl md:col-span-5 md:text-4xl">
              One message, ten minutes before the door.
            </Heading>
            <form action="#status" className="flex flex-col gap-16 md:col-span-5 md:col-start-8">
              <Input label="Phone number" name="phone" type="tel" autoComplete="tel" placeholder="+33 6 12 34 56 78" />
              <Button type="submit" data-fx="snap" className="self-start">
                Text me the time <span className="fx-arrow" aria-hidden="true">→</span>
              </Button>
              <Text variant="caption" tone="muted">
                We send it when Mira is ten minutes away, and nothing else. The number is deleted when the parcel is signed for.
              </Text>
            </form>
          </div>
        </section>
      </main>

      <footer className="border-t border-border">
        <div className={cx("mx-auto flex max-w-container flex-wrap justify-between gap-16 px-page-x py-24", eyebrow)}>
          <span>Aurum 2026</span>
          <span>Paris · Lyon · Marseille · Lille</span>
          <span>Status: all rounds running</span>
        </div>
      </footer>
    </>
  );
}
