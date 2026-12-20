import { Badge, Button, Card, Container, Grid, Heading, Section, Stack, Text } from "@/components/flash";

export interface Plan {
  name: string;
  price: string;
  period?: string;
  body: string;
  features: string[];
  action: { label: string; href: string };
  /** The one plan to point at: drawn inverted, with a badge. */
  highlight?: string;
}

export interface PricingProps {
  eyebrow: string;
  title: string;
  plans: Plan[];
}

export function Pricing({ eyebrow, title, plans }: PricingProps) {
  return (
    <Section name="pricing" labelledBy="pricing-title" id="pricing">
      <Container>
        <Stack gap={48}>
          <Stack gap={16} align="center" className="mx-auto max-w-prose text-center">
            <Text variant="overline" tone="accent">{eyebrow}</Text>
            <Heading level={2} id="pricing-title">
              {title}
            </Heading>
          </Stack>
          <Grid columns="3" as="ul">
            {plans.map((plan) => (
              <Card key={plan.name} as="li" variant={plan.highlight ? "inverted" : "outline"} className="gap-24">
                <Stack direction="row" justify="between" align="center">
                  <Heading level={3} size="h4">
                    {plan.name}
                  </Heading>
                  {plan.highlight ? <Badge variant="accent">{plan.highlight}</Badge> : null}
                </Stack>
                <Stack direction="row" gap={8} align="end">
                  <span className="font-heading text-h1 leading-tight tracking-tight font-bold">{plan.price}</span>
                  {plan.period ? (
                    <Text as="span" variant="body-2" tone="muted" className="pb-8">
                      {plan.period}
                    </Text>
                  ) : null}
                </Stack>
                <Text variant="body-2" tone="muted">
                  {plan.body}
                </Text>
                <Stack as="ul" gap={12} className="flex-1 border-t border-border pt-24">
                  {plan.features.map((f) => (
                    <Text key={f} as="li" variant="body-2" className="flex gap-12">
                      <span aria-hidden="true" className="text-accent-text">+</span>
                      {f}
                    </Text>
                  ))}
                </Stack>
                <Button href={plan.action.href} variant={plan.highlight ? "primary" : "secondary"} className="w-full">
                  {plan.action.label}
                </Button>
              </Card>
            ))}
          </Grid>
        </Stack>
      </Container>
    </Section>
  );
}
