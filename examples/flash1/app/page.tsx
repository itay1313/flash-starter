import Link from "next/link";
import { Brilliant, Pendant, Riviere, Solitaire } from "@/components/art/Jewels";
import { Heading, Text } from "@/components/flash";
import { cx, focusRing } from "@/components/flash/cx";
import { CountUp } from "@/components/flash/fx/CountUp";
import { Cursor } from "@/components/flash/fx/Cursor";
import { LineUp } from "@/components/flash/fx/LineUp";
import { Marquee } from "@/components/flash/fx/Marquee";
import { Roll } from "@/components/flash/fx/Roll";
import { ThemeToggle } from "@/components/flash/fx/ThemeToggle";
import { WordFill } from "@/components/flash/fx/WordFill";
import { GildedButton } from "@/components/flash/GildedButton";
import { InquiryField } from "@/components/flash/InquiryField";
import { PieceTile } from "@/components/flash/PieceTile";
import { SectionHead } from "@/components/flash/SectionHead";
import "./fx-flash1.css";

/*
 * The idea: a vitrine at night. Monochrome, giant serif and small mono, one
 * curve for every movement. Gold only where the eye should land: the stone
 * and the one action.
 */

const outline = cx(
  "fx-outline fx-roll-host inline-flex h-control-md items-center gap-12 rounded-button border border-foreground px-24",
  "font-mono text-caption uppercase tracking-wide text-foreground",
  focusRing,
);

const pieces = [
  { art: <Solitaire />, name: "Solitaire No. 14", detail: "2.04 ct · platinum", number: "014", n: "01", place: "md:col-span-6" },
  { art: <Pendant />, name: "Larme", detail: "3.01 ct pear · platinum", number: "021", n: "02", place: "md:col-span-4 md:col-start-9 md:mt-128" },
  { art: <Riviere />, name: "Rivière", detail: "9.40 ct · white gold", number: "018", n: "03", place: "md:col-span-4 md:col-start-2 md:mt-96" },
  { art: <Brilliant />, name: "Étoile", detail: "1.10 ct · yellow gold", number: "009", n: "04", place: "md:col-span-6 md:col-start-7 md:-mt-64" },
];

const giant = "fx-giant font-heading font-regular tracking-tight";

export default function Maison() {
  return (
    <>
      <Cursor />
      <header className="sticky top-0 z-30 border-b border-border bg-background">
        <Link href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-16 focus:top-16 focus:bg-background focus:p-8">
          Skip to content
        </Link>
        <div className="grid grid-cols-2 items-center gap-24 px-24 py-16 md:grid-cols-3">
          <Link href="/" className={cx("font-heading text-h3 text-foreground", focusRing)}>
            Orée
          </Link>
          <Text variant="body-2" tone="muted" className="hidden md:block">
            Collections /{" "}
            {["Rings", "Necklaces", "Archive"].map((c, i) => (
              <span key={c}>
                <Link href="#collection" className={cx("fx-roll-host text-foreground", focusRing)}>
                  <Roll text={c} />
                </Link>
                {i < 2 ? ", " : ""}
              </span>
            ))}
          </Text>
          <div className="flex items-center justify-end gap-16">
            <span className="hidden font-mono text-caption uppercase tracking-wide text-muted-foreground sm:block">Maison · Paris</span>
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main id="main">
        {/* Hero: a small headline, the stone as the media, a running ledger, then the name at full width. */}
        <section aria-labelledby="piece" className="px-24 pt-48">
          <div className="grid gap-48 md:grid-cols-12">
            <div className="flex flex-col justify-between gap-48 md:col-span-5">
              <div className="flex flex-col gap-24">
                <span className="font-mono text-caption uppercase tracking-wide text-muted-foreground">(No. 014) The Solitaire</span>
                <Heading level={1} size="h1" weight="regular" id="piece" className="max-w-prose leading-tight">
                  <LineUp lines={["One stone.", "Forty hours at the wheel.", "Shown by appointment."]} />
                </Heading>
              </div>
              <div className="flex flex-wrap items-center gap-16">
                <Link href="#viewing" className={outline}>
                  <Roll text="Private viewing" />
                </Link>
                <span className="font-mono text-caption uppercase tracking-wide text-muted-foreground">
                  <CountUp to={2.04} decimals={2} /> ct · D · VVS1
                </span>
              </div>
            </div>
            <div className="md:col-span-6 md:col-start-7">
              <div data-fx="vitrine" data-cursor="Turn" className="fx-bare relative grid aspect-square place-items-center">
                <div className="fx-stone w-3/4 text-primary">
                  <div className="fx-turn">
                    <Brilliant />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <Marquee className="mt-64 bg-foreground py-12 text-background">
          {["Botswana", "Round brilliant", "2.04 carat", "Colour D", "Clarity VVS1", "Cut in Antwerp", "Set in Paris"].map((w) => (
            <span key={w} className="flex items-center gap-24 pr-24 font-mono text-caption uppercase tracking-wide">
              {w} <span aria-hidden="true">✦</span>
            </span>
          ))}
        </Marquee>

        <div className="overflow-hidden border-b border-border px-24 pt-24">
          <div aria-hidden="true" className={cx(giant, "-mb-[calc(var(--type-display)*0.12)] md:-mb-[calc(var(--type-display)*0.35)] text-[calc(var(--type-display)*2.2)] text-foreground md:text-[calc(var(--type-display)*6.4)]")}>
            Orée
          </div>
        </div>

        {/* (01) The house: one statement that fills as it is read. */}
        <section aria-label="The house" className="px-24 pt-128">
          <SectionHead n="01" name="The house" holds="Cut · Set · Shown" note="Since 1998" />
          <WordFill
            className="pt-48 font-heading text-h2 leading-tight md:text-[calc(var(--type-display)*1.4)]"
            text="We cut one stone at a time and do not hurry it. Every piece is made once, carries its cutter's name, and is shown at a table, never behind glass. Gold is where the eye should land, and nowhere else."
          />
        </section>

        {/* (02) The collection: a giant running word, then pieces at their own heights. */}
        <section id="collection" aria-labelledby="collection-title" className="pt-128">
          <div className="px-24">
            <SectionHead n="02" name="The collection" holds="Rings · Necklaces · Archive" note="Eleven pieces" />
          </div>
          <Heading level={2} id="collection-title" className="sr-only">
            The collection
          </Heading>
          <Marquee slow className="py-32">
            {["Rings", "Necklaces", "Archive"].map((w) => (
              <span key={w} className={cx(giant, "flex items-center gap-48 pr-48 text-[calc(var(--type-display)*1.8)] text-foreground md:text-[calc(var(--type-display)*3.2)]")}>
                {w}
                <span aria-hidden="true" className="text-primary">
                  ✦
                </span>
              </span>
            ))}
          </Marquee>
          <div className="grid gap-48 px-24 pt-48 md:grid-cols-12 md:items-start md:gap-24">
            {pieces.map((p) => (
              <div key={p.number} className={cx("fx-piece", p.place)} data-cursor="View">
                <PieceTile art={<div className="fx-piece-media">{p.art}</div>} name={p.name} detail={p.detail} number={`${p.number} / ${p.n}`} />
              </div>
            ))}
          </div>
        </section>

        {/* (03) The certificate: a ledger with hairlines, three columns. */}
        <section aria-labelledby="certificate" className="px-24 pt-128">
          <SectionHead n="03" name="The certificate" holds="Issued with every piece" note="No. 014" />
          <div className="grid gap-48 pt-48 md:grid-cols-12">
            <Heading level={2} weight="regular" id="certificate" className="leading-tight md:col-span-5 md:text-h1">
              Every piece leaves with its certificate, and its cutter&apos;s name.
            </Heading>
            <dl className="md:col-span-6 md:col-start-7">
              {[
                ["Stone", "Round brilliant", "Botswana, 2019"],
                ["Weight", "2.04 ct", "Before setting"],
                ["Colour", "D", "Graded in Antwerp"],
                ["Clarity", "VVS1", "Ten times loupe"],
                ["Setting", "Four claws", "Platinum 950"],
              ].map(([k, v, note]) => (
                <div key={k} className="grid grid-cols-3 items-baseline gap-16 border-t border-border py-16 last:border-b">
                  <dt className="font-mono text-caption uppercase tracking-wide text-muted-foreground">{k}</dt>
                  <dd className="font-heading text-h4 text-foreground">{v}</dd>
                  <dd className="text-right font-text text-body-2 text-muted-foreground">{note}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        {/* (04) Private viewing: the one gold action on the page. */}
        <section id="viewing" aria-labelledby="viewing-title" className="px-24 py-128">
          <SectionHead n="04" name="Private viewing" holds="One hour · One table" note="Paris" />
          <div className="grid gap-64 pt-48 md:grid-cols-12">
            <Heading level={2} weight="regular" id="viewing-title" className={cx(giant, "text-[calc(var(--type-display)*1.6)] md:col-span-6 md:text-[calc(var(--type-display)*2.6)]")}>
              By appoint&shy;ment.
            </Heading>
            <form className="grid gap-32 md:col-span-5 md:col-start-8" action="#viewing">
              <InquiryField label="Name" autoComplete="name" />
              <InquiryField label="Email" type="email" autoComplete="email" />
              <InquiryField label="The piece, if you know it" />
              <Text variant="caption" tone="muted">
                We write back within a day with two times. Nothing is shared.
              </Text>
              <div>
                <GildedButton>Request a time</GildedButton>
              </div>
            </form>
          </div>
        </section>
      </main>

      <footer className="grid grid-cols-2 gap-16 border-t border-border px-24 py-24 font-mono text-caption uppercase tracking-wide text-muted-foreground md:grid-cols-3">
        <span>© Orée 2026</span>
        <span className="hidden md:block">14 rue de la Paix, Paris</span>
        <span className="text-right">By appointment</span>
      </footer>
    </>
  );
}
