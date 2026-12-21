/**
 * The React components this starter implements, and the variants each one
 * draws. `flash generate` compares this list with the Genome's component
 * registry: a Genome variant with no recipe here is reported, and a Genome
 * component with no implementation is listed for the agent to build.
 *
 * When you add a component under components/flash/, add it here.
 */
export interface Implementation {
  id: string;
  file: string;
  variants: readonly string[];
  sizes?: readonly string[];
}

export const IMPLEMENTED: Record<string, Implementation> = {
  Button: {
    id: "button",
    file: "components/flash/Button.tsx",
    variants: ["primary", "secondary", "ghost", "accent"],
    sizes: ["sm", "md", "lg"],
  },
  TextLink: { id: "text-link", file: "components/flash/TextLink.tsx", variants: ["default", "muted"] },
  Badge: {
    id: "badge",
    file: "components/flash/Badge.tsx",
    variants: ["neutral", "accent", "success", "warning"],
  },
  Card: {
    id: "card",
    file: "components/flash/Card.tsx",
    variants: ["outline", "filled", "raised", "inverted"],
  },
  Input: { id: "input", file: "components/flash/Input.tsx", variants: ["default", "error"] },
  Accordion: { id: "accordion", file: "components/flash/Accordion.tsx", variants: ["default"] },
  Avatar: { id: "avatar", file: "components/flash/Avatar.tsx", variants: ["neutral", "accent"] },
  Heading: {
    id: "heading",
    file: "components/flash/Heading.tsx",
    variants: ["display", "h1", "h2", "h3", "h4"],
  },
  Text: {
    id: "text",
    file: "components/flash/Text.tsx",
    variants: ["body-1", "body-2", "label", "caption", "overline", "mono"],
  },
  Container: { id: "container", file: "components/flash/Container.tsx", variants: ["page", "prose"] },
  Section: {
    id: "section",
    file: "components/flash/Section.tsx",
    variants: ["default", "surface", "inverted"],
  },
  Stack: { id: "stack", file: "components/flash/Stack.tsx", variants: ["column", "row"] },
  Grid: { id: "grid", file: "components/flash/Grid.tsx", variants: ["2", "3", "4"] },
  // Built for the starter's own page; not in the built-in Genome's catalogue yet.
  CommandLine: { id: "command-line", file: "components/flash/CommandLine.tsx", variants: ["default"] },
  Proof: { id: "proof", file: "components/flash/Proof.tsx", variants: ["default"] },
};
