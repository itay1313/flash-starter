import { Button, Container, Stack, Text, TextLink } from "@/components/flash";
import { focusRing } from "@/components/flash/cx";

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
                  <TextLink href={l.href} variant="muted" className="inline-block py-4">
                    <Text as="span" variant="body-2">{l.label}</Text>
                  </TextLink>
                </li>
              ))}
            </Stack>
          </nav>
          <Stack direction="row" align="center" gap={8}>
            <Button href={action.href} size="sm">
              {action.label}
            </Button>
            {/* On a phone the links live behind Menu. details needs no JavaScript and is announced as expanded or collapsed. */}
            <details className="group relative md:hidden">
              <summary
                className={`flex h-control-md cursor-pointer list-none items-center rounded-button px-12 font-text text-label font-medium text-foreground [&::-webkit-details-marker]:hidden ${focusRing}`}
              >
                Menu
              </summary>
              <nav aria-label="Main" className="absolute right-0 top-full z-10 mt-8 w-max rounded-card border border-border bg-surface-raised p-8 shadow-2">
                <ul className="flex flex-col">
                  {links.map((l) => (
                    <li key={l.href}>
                      <TextLink href={l.href} variant="muted" className="block px-12 py-12">
                        <Text as="span" variant="body-2">{l.label}</Text>
                      </TextLink>
                    </li>
                  ))}
                </ul>
              </nav>
            </details>
          </Stack>
        </Stack>
      </Container>
    </header>
  );
}
