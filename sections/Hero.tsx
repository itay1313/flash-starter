import { Badge, Button, Card, Container, Heading, Section, Stack, Text } from "@/components/flash";

export interface HeroProps {
  eyebrow: string;
  title: string;
  body: string;
  primary: { label: string; href: string };
  secondary: { label: string; href: string };
  /** Lines shown in the terminal card beside the copy. */
  terminal: { title: string; lines: { text: string; tone?: "muted" | "accent" | "default" }[] };
}

export function Hero({ eyebrow, title, body, primary, secondary, terminal }: HeroProps) {
  return (
    <Section name="hero" labelledBy="hero-title">
      <Container>
        <div className="grid grid-cols-1 items-center gap-64 lg:grid-cols-12">
          <Stack gap={24} align="start" className="lg:col-span-7">
            <Badge variant="accent">{eyebrow}</Badge>
            <Heading level={1} size="display" id="hero-title">
              {title}
            </Heading>
            <Text tone="muted" className="max-w-prose">
              {body}
            </Text>
            <Stack direction="row" gap={12} wrap className="pt-8">
              <Button href={primary.href} variant="primary" size="lg">
                {primary.label}
              </Button>
              <Button href={secondary.href} variant="secondary" size="lg">
                {secondary.label}
              </Button>
            </Stack>
          </Stack>
          <Card variant="inverted" className="shadow-3 lg:col-span-5">
            <Stack direction="row" gap={8} align="center">
              <span aria-hidden="true" className="size-12 rounded-full bg-destructive" />
              <span aria-hidden="true" className="size-12 rounded-full bg-warning" />
              <span aria-hidden="true" className="size-12 rounded-full bg-success" />
              <Text as="span" variant="caption" tone="muted" className="ml-8">
                {terminal.title}
              </Text>
            </Stack>
            <Stack gap={4} className="pt-8">
              {terminal.lines.map((line, i) => (
                <Text key={i} variant="mono" tone={line.tone ?? "default"}>
                  {line.text}
                </Text>
              ))}
            </Stack>
          </Card>
        </div>
      </Container>
    </Section>
  );
}
