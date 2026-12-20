/**
 * The demo site's copy, in one place. Sections take their words as props,
 * so editing this file changes the page without touching a component.
 */
import type {
  CtaProps,
  FaqProps,
  FeaturesProps,
  FooterProps,
  HeaderProps,
  HeroProps,
  LogosProps,
  PricingProps,
  TestimonialsProps,
} from "@/sections";

const repo = "https://github.com/itay1313/flash-starter";

export const header: HeaderProps = {
  brand: "Flash Starter",
  links: [
    { label: "How it works", href: "#how" },
    { label: "Pricing", href: "#pricing" },
    { label: "FAQ", href: "#faq" },
  ],
  action: { label: "Start a project", href: "#start" },
};

export const hero: HeroProps = {
  eyebrow: "Next.js starter for Claude Code",
  title: "Claude builds on your design system, not around it.",
  body: "Flash Starter pulls your tokens, components and guidance from one Genome. Claude Code reads it before it writes a line, and a check after every edit catches anything off the system.",
  primary: { label: "Start a project", href: "#start" },
  secondary: { label: "See how it works", href: "#how" },
  terminal: {
    title: "claude code",
    lines: [
      { text: "> build a pricing page", tone: "muted" },
      { text: "reading AGENTS.md: 13 components, 31 colour roles" },
      { text: "wrote app/pricing/page.tsx" },
      { text: "flash check: 1 finding", tone: "accent" },
      // flash-check-ignore: the demo shows a finding as text
      { text: "  p-[13px] -> p-12 (12px)", tone: "muted" },
      { text: "fixed. flash check: all on the Genome" },
    ],
  },
};

export const features: FeaturesProps = {
  eyebrow: "How it works",
  title: "One source for the design, the code and the agent.",
  body: "The Genome is the graph of your system in Flash. The starter pulls it and turns it into what each reader needs.",
  items: [
    {
      title: "Pull the Genome",
      body: "Tokens arrive as CSS variables and a typed object. Tailwind's own palette and scale are switched off, so only your values exist.",
    },
    {
      title: "Typed components",
      body: "Each component's variants come from the Genome's registry and carry a data-flash-id that points back to its node in the graph.",
    },
    {
      title: "Guidance for agents",
      body: "AGENTS.md and CLAUDE.md are written from the Genome: which components exist, when to use each one, and every token name.",
    },
    {
      title: "A check after every edit",
      body: "flash check finds raw colours, stray pixels and unknown components, and names the token or component to use instead.",
    },
    {
      title: "Sections that compose",
      body: "Eight marketing sections built only from Genome components. Change the Genome and every page follows.",
    },
    {
      title: "Accessible by default",
      body: "Labels, focus rings and contrast pairs that meet WCAG 2.1 AA come with the components, so pages start compliant.",
    },
  ],
};

export const logos: LogosProps = {
  title: "Placeholder marks. Put your customers here.",
  names: ["Northwind", "Halcyon", "Meridian", "Oakline", "Parallel", "Quarry"],
};

export const testimonials: TestimonialsProps = {
  eyebrow: "Sample quotes",
  title: "What it feels like to build on the system.",
  items: [
    {
      quote: "The agent stopped inventing greys. Every screen it writes now looks like it came from the same team.",
      name: "Dana Levi",
      role: "Design engineer (sample)",
    },
    {
      quote: "We changed the brand colour once in Flash, ran a pull, and the whole site followed. No search and replace.",
      name: "Omer Katz",
      role: "Founder (sample)",
    },
    {
      quote: "Review got shorter. The check already caught the stray pixels, so we talk about the product instead.",
      name: "Noa Ben Ami",
      role: "Product designer (sample)",
    },
  ],
};

export const pricing: PricingProps = {
  eyebrow: "Pricing",
  title: "The starter is free. Your own Genome lives in Flash.",
  plans: [
    {
      name: "Starter",
      price: "Free",
      body: "The template, the built-in Genome and the check.",
      features: ["Next.js App Router template", "Built-in Genome", "flash check and the Claude Code hook", "Eight marketing sections"],
      action: { label: "Use the template", href: repo },
    },
    {
      name: "Pro",
      price: "$15",
      period: "per month",
      body: "Your own Genome in Flash, pulled into every project.",
      features: ["Everything in Starter", "Your own Genome", "Pull from Flash into any repo", "Flash connector for Claude"],
      action: { label: "Start with Pro", href: "https://flashdsm.com/pricing" },
      highlight: "Popular",
    },
    {
      name: "Team",
      price: "$25",
      period: "per seat a month",
      body: "One Genome for the whole team and every codebase.",
      features: ["Everything in Pro", "Shared Genome", "Every codebase on one source", "Review what changed"],
      action: { label: "Talk to us", href: "https://flashdsm.com/pricing" },
    },
  ],
};

export const faq: FaqProps = {
  eyebrow: "FAQ",
  title: "Questions before you start.",
  items: [
    {
      question: "Do I need a Flash account?",
      answer: "No. The starter ships with a built-in Genome, so you can build right away. Run pnpm flash pull --genome <id> when you want your own.",
    },
    {
      question: "What does the check look for?",
      answer: "Colour literals, pixel and rem values, Tailwind classes the Genome does not define, unknown CSS variables, raw HTML controls and components from outside the system. Each finding names what to use instead.",
    },
    {
      question: "Can I still write my own components?",
      answer: "Yes. Build them in components/flash from tokens only, give the root a data-flash-id, and list them in flash/implemented.ts. Then propose them back to the Genome.",
    },
    {
      question: "Does it work with Cursor and other agents?",
      answer: "Yes. AGENTS.md is read by Cursor, Codex and most coding agents. CLAUDE.md adds the Claude Code hook on top.",
    },
    {
      question: "What happens when the Genome changes?",
      answer: "pnpm dev and pnpm build pull first when the project is linked. The generated files are rewritten and the type checker points at anything that no longer exists.",
    },
  ],
};

export const cta: CtaProps = {
  title: "Start on the system.",
  body: "One command makes a project, pulls the Genome and writes the guidance for Claude.",
  command: "npx github:itay1313/flash-starter my-app",
  primary: { label: "Open the template", href: repo },
  secondary: { label: "Read the docs", href: `${repo}#readme` },
};

export const footer: FooterProps = {
  brand: "Flash Starter",
  tagline: "A Next.js starter powered by a Flash Genome. Code stays the source of truth; the Genome keeps it on the system.",
  columns: [
    {
      title: "Product",
      links: [
        { label: "How it works", href: "#how" },
        { label: "Pricing", href: "#pricing" },
        { label: "FAQ", href: "#faq" },
      ],
    },
    {
      title: "Flash",
      links: [
        { label: "flashdsm.com", href: "https://flashdsm.com" },
        { label: "Genome on npm", href: "https://www.npmjs.com/package/@flashdsm/genome" },
      ],
    },
    {
      title: "Template",
      links: [
        { label: "GitHub", href: repo },
        { label: "README", href: `${repo}#readme` },
      ],
    },
  ],
  legal: "Built with Flash Starter on the built-in Genome.",
};
