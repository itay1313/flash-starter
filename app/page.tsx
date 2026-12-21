import { Container, Heading, Section, Text, TextLink } from "@/components/flash";
import { CommandLine } from "@/components/flash/CommandLine";
import { Proof } from "@/components/flash/Proof";
import { LineUp } from "@/components/flash/fx/LineUp";
import { Marquee } from "@/components/flash/fx/Marquee";
import { Register } from "@/components/flash/fx/Register";
import { footer, header } from "@/content/site";
import { Footer, Header } from "@/sections";

/*
 * The starter's own page, composed the way /compose-page asks.
 * Who and the one thing: a developer who just made a project, and the proof
 * that a pulled Genome gives a site in that brand's own language.
 * The object: a two-colour print proof. The move: the headline prints in ink
 * and a pink pass settles nearly into register.
 * The feel: inky, editorial, exact. Effects: Register, LineUp, Marquee.
 */

const command = "npx github:itay1313/flash-starter my-site";

const steps = [
  {
    n: "01",
    verb: "Pull",
    run: "pnpm flash pull --genome 46",
    says: "tokens.css, the Genome's components and its DESIGN.md land in the repo. Tailwind's own palette and spacing switch off, so only the Genome's values exist.",
  },
  {
    n: "02",
    verb: "Compose",
    run: "/compose-page",
    says: "Claude writes a brief from the Brand DNA: who the page is for, the one thing, an object from the product's world. Then it builds from the Genome's components and effects.",
  },
  {
    n: "03",
    verb: "Check",
    run: "pnpm flash check && pnpm flash look",
    says: "A hook checks every edit against the Genome. look screenshots phone and desktop in both modes, runs axe, and finds anything wider than the phone.",
  },
];

const findings = `app/page.tsx:42  unknown-class  bg-blue-500
    -> the Genome has no colour \`blue-500\`. Use one of its
       roles: bg-background, bg-surface, bg-primary, bg-accent
app/page.tsx:57  off-system-value  padding: 13
    -> use p-12 (space-12, 12px)

2 findings. Fix each with the suggested token or component.`;

export default function Home() {
  return (
    <>
      <Header {...header} />
      <main id="main">
        <Section labelledBy="hero-title" name="hero" className="pb-64 pt-48 md:pt-96">
          <Container>
            <div className="flex flex-col gap-48">
              <Text variant="overline" tone="accent">
                Next.js starter for Claude Code
              </Text>
              <Heading level={1} id="hero-title" className="fx-giant max-w-container text-[calc(var(--type-display)*0.9)] md:text-[calc(var(--type-display)*1.45)]">
                <Register>Your design system, printed as a site.</Register>
              </Heading>
              <div className="grid gap-32 md:grid-cols-12 md:items-end">
                <Text tone="muted" className="min-w-0 max-w-prose md:col-span-6">
                  Pull a Genome from Flash. Claude reads its Brand DNA and composes the first page in that brand&apos;s own
                  language, then checks every value against it. No template to reskin.
                </Text>
                <div id="start" className="flex min-w-0 flex-col gap-12 md:col-span-6">
                  <CommandLine command={command} />
                  <Text variant="caption" tone="muted">
                    Without a Genome id it runs on this built-in one. <TextLink href="#examples">See two pulled Genomes</TextLink>
                  </Text>
                </div>
              </div>
            </div>
          </Container>
        </Section>

        <Section id="examples" labelledBy="examples-title" name="examples" className="py-64 md:py-96">
          <Container>
            <div className="flex flex-col gap-16 pb-48 md:flex-row md:items-end md:justify-between">
              <Heading level={2} id="examples-title" className="max-w-prose">
                Two Genomes, two sites. The same starter.
              </Heading>
              <Text variant="body-2" tone="muted" className="max-w-prose md:text-right">
                Neither page started from a section library. Each came from its Genome&apos;s Brand DNA.
              </Text>
            </div>
            <div className="grid gap-48 md:grid-cols-12 md:gap-24">
              <Proof
                className="md:col-span-7"
                src="/proofs/oree.webp"
                alt="Orée, a jewellery house: a black page in giant serif type, a gold brilliant cut drawn in line, a private viewing button."
                genome="Flash1"
                note="jewellery house, a lit vitrine"
                path="examples/flash1"
              />
              <Proof
                className="md:col-span-5 md:mt-128"
                src="/proofs/aurum.webp"
                alt="Aurum, parcel tracking: a dark page with a cream departures board counting down to the delivery, in orange and black."
                genome="Aurum"
                note="parcel tracking, a departures board"
                path="examples/aurum"
              />
            </div>
          </Container>
        </Section>

        <div className="dark bg-background py-24 text-foreground" aria-label="The loop" role="group">
          <Marquee>
            {["pull", "compose", "check", "look", "ship"].map((w) => (
              <span key={w} className="flex items-center gap-32 pr-32 font-heading text-h1 font-bold tracking-tight">
                {w}
                <span aria-hidden="true" className="text-accent">
                  ✦
                </span>
              </span>
            ))}
          </Marquee>
        </div>

        <Section id="how" labelledBy="how-title" name="how" className="py-64 md:py-96">
          <Container>
            <Heading level={2} id="how-title" className="pb-48">
              <LineUp lines={["Three commands.", "One source for every value."]} />
            </Heading>
            <ol className="border-t border-border-strong">
              {steps.map((s) => (
                <li key={s.n} className="grid gap-16 border-b border-border py-32 md:grid-cols-12 md:gap-24">
                  <span className="font-mono text-caption text-muted-foreground md:col-span-1">{s.n}</span>
                  <Heading level={3} size="h2" className="md:col-span-3">
                    {s.verb}
                  </Heading>
                  <code className="self-start font-mono text-body-2 text-accent-text md:col-span-3">{s.run}</code>
                  <Text tone="muted" className="md:col-span-5">
                    {s.says}
                  </Text>
                </li>
              ))}
            </ol>
          </Container>
        </Section>

        <Section tone="surface" labelledBy="check-title" name="check" className="py-64 md:py-96">
          <Container>
            <div className="grid gap-48 md:grid-cols-12 md:gap-24">
              <div className="flex flex-col gap-16 md:col-span-5">
                <Text variant="overline" tone="accent">
                  On every edit
                </Text>
                <Heading level={2} id="check-title">
                  An off-system value never reaches the page.
                </Heading>
                <Text tone="muted">
                  The hook runs <code className="font-mono text-body-2">flash check</code> after each file Claude writes. A
                  finding goes straight back to Claude with the token to use instead, and it fixes the file in the same
                  turn.
                </Text>
              </div>
              <pre tabIndex={0} aria-label="flash check output" className="min-w-0 overflow-x-auto outline-none focus-visible:shadow-focus rounded-card border border-border bg-background p-24 font-mono text-body-2 leading-normal text-foreground md:col-span-7">
                {findings}
              </pre>
            </div>
          </Container>
        </Section>
      </main>
      <Footer {...footer} />
    </>
  );
}
