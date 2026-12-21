import { Container, Grid, Stack, Text, TextLink } from "@/components/flash";

export interface FooterProps {
  brand: string;
  tagline: string;
  columns: { title: string; links: { label: string; href: string }[] }[];
  legal: string;
}

export function Footer({ brand, tagline, columns, legal }: FooterProps) {
  return (
    <footer data-flash-section="footer" className="border-t border-border bg-background py-64">
      <Container>
        <Stack gap={48}>
          <div className="grid grid-cols-1 gap-48 lg:grid-cols-3">
            <Stack gap={12}>
              <span className="font-heading text-h4 font-bold tracking-snug">{brand}</span>
              <Text variant="body-2" tone="muted" className="max-w-prose">
                {tagline}
              </Text>
            </Stack>
            <Grid columns="2" gap={32} className="lg:col-span-2 md:grid-cols-3">
              {columns.map((col) => (
                <nav key={col.title} aria-label={col.title}>
                  <Stack gap={12}>
                    <Text as="span" variant="overline" tone="muted">{col.title}</Text>
                    <Stack as="ul" gap={8}>
                      {col.links.map((l) => (
                        <li key={l.label}>
                          <TextLink href={l.href} variant="muted" className="inline-block py-4">
                            <Text as="span" variant="body-2">{l.label}</Text>
                          </TextLink>
                        </li>
                      ))}
                    </Stack>
                  </Stack>
                </nav>
              ))}
            </Grid>
          </div>
          <Text variant="caption" tone="muted" className="border-t border-border pt-24">
            {legal}
          </Text>
        </Stack>
      </Container>
    </footer>
  );
}
