import { Button, Container, Stack, Text, TextLink } from "@/components/flash";

export interface HeaderProps {
  brand: string;
  links: { label: string; href: string }[];
  action: { label: string; href: string };
}

export function Header({ brand, links, action }: HeaderProps) {
  return (
    <header data-flash-section="header" className="border-b border-border bg-background">
      <TextLink href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-16 focus:top-16 focus:z-10 focus:bg-background focus:p-8">
        Skip to content
      </TextLink>
      <Container>
        <Stack direction="row" align="center" justify="between" gap={24} className="py-16">
          <TextLink href="/" variant="muted" className="no-underline">
            <span className="font-heading text-h4 font-bold tracking-snug text-foreground">{brand}</span>
          </TextLink>
          <nav aria-label="Main" className="hidden md:block">
            <Stack as="ul" direction="row" gap={32}>
              {links.map((l) => (
                <li key={l.href}>
                  <TextLink href={l.href} variant="muted">
                    <Text as="span" variant="body-2">{l.label}</Text>
                  </TextLink>
                </li>
              ))}
            </Stack>
          </nav>
          <Button href={action.href} size="sm">
            {action.label}
          </Button>
        </Stack>
      </Container>
    </header>
  );
}
