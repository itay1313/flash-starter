import { Container, Grid, Section, Stack, Text } from "@/components/flash";

export interface LogosProps {
  title: string;
  names: string[];
}

/** Wordmarks set in the Genome's heading face. Swap in your customers' marks. */
export function Logos({ title, names }: LogosProps) {
  return (
    <Section name="logos" className="py-64">
      <Container>
        <Stack gap={32} align="center">
          <Text variant="caption" tone="muted">{title}</Text>
          <Grid columns="4" gap={32} as="ul" className="w-full lg:grid-cols-6">
            {names.map((name) => (
              <li key={name} className="text-center font-heading text-h4 font-bold tracking-snug text-muted-foreground">
                {name}
              </li>
            ))}
          </Grid>
        </Stack>
      </Container>
    </Section>
  );
}
