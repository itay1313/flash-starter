import { Avatar, Card, Container, Grid, Heading, Section, Stack, Text } from "@/components/flash";

export interface TestimonialsProps {
  eyebrow: string;
  title: string;
  items: { quote: string; name: string; role: string }[];
}

export function Testimonials({ eyebrow, title, items }: TestimonialsProps) {
  return (
    <Section name="testimonials" tone="surface" labelledBy="testimonials-title">
      <Container>
        <Stack gap={48}>
          <Stack gap={16} className="max-w-prose">
            <Text variant="overline" tone="accent">{eyebrow}</Text>
            <Heading level={2} id="testimonials-title">
              {title}
            </Heading>
          </Stack>
          <Grid columns="3">
            {items.map((t, i) => (
              <Card key={t.name} as="figure" variant={i === 1 ? "inverted" : "outline"} className="justify-between gap-32">
                <Text as="blockquote" variant="body-1">
                  {t.quote}
                </Text>
                <Stack as="div" direction="row" gap={12} align="center">
                  <Avatar name={t.name} variant={i === 1 ? "accent" : "neutral"} />
                  <Text as="figcaption" variant="body-2">
                    <Text as="span" variant="label" className="block">{t.name}</Text>
                    <Text as="span" variant="caption" tone="muted">{t.role}</Text>
                  </Text>
                </Stack>
              </Card>
            ))}
          </Grid>
        </Stack>
      </Container>
    </Section>
  );
}
