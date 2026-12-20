import { Card, Container, Grid, Heading, Section, Stack, Text } from "@/components/flash";

export interface FeaturesProps {
  eyebrow: string;
  title: string;
  body?: string;
  items: { title: string; body: string }[];
}

export function Features({ eyebrow, title, body, items }: FeaturesProps) {
  return (
    <Section name="features" tone="surface" labelledBy="features-title" id="how">
      <Container>
        <Stack gap={48}>
          <Stack gap={16} className="max-w-prose">
            <Text variant="overline" tone="accent">{eyebrow}</Text>
            <Heading level={2} id="features-title">
              {title}
            </Heading>
            {body ? <Text tone="muted">{body}</Text> : null}
          </Stack>
          <Grid columns="3" as="ul">
            {items.map((item, i) => (
              <Card key={item.title} as="li" variant="outline">
                <Text variant="overline" tone="muted">{String(i + 1).padStart(2, "0")}</Text>
                <Heading level={3} size="h4">
                  {item.title}
                </Heading>
                <Text variant="body-2" tone="muted">
                  {item.body}
                </Text>
              </Card>
            ))}
          </Grid>
        </Stack>
      </Container>
    </Section>
  );
}
