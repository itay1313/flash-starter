import { Button, Card, Container, Heading, Section, Stack, Text } from "@/components/flash";

export interface CtaProps {
  title: string;
  body: string;
  command: string;
  primary: { label: string; href: string };
  secondary?: { label: string; href: string };
}

export function Cta({ title, body, command, primary, secondary }: CtaProps) {
  return (
    <Section name="cta" tone="inverted" labelledBy="cta-title" id="start">
      <Container>
        <Stack gap={32} align="center" className="mx-auto max-w-prose text-center">
          <Heading level={2} size="h1" id="cta-title">
            {title}
          </Heading>
          <Text tone="muted">{body}</Text>
          <Card variant="filled" className="w-full items-center py-16">
            <Text variant="mono">
              <Text as="span" variant="mono" tone="accent">$ </Text>
              {command}
            </Text>
          </Card>
          <Stack direction="row" gap={12} wrap justify="center">
            <Button href={primary.href} variant="primary" size="lg">
              {primary.label}
            </Button>
            {secondary ? (
              <Button href={secondary.href} variant="ghost" size="lg">
                {secondary.label}
              </Button>
            ) : null}
          </Stack>
        </Stack>
      </Container>
    </Section>
  );
}
