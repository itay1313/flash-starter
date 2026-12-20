import { Accordion, Container, Heading, Section, Stack, Text, type AccordionItem } from "@/components/flash";

export interface FaqProps {
  eyebrow: string;
  title: string;
  items: AccordionItem[];
}

export function Faq({ eyebrow, title, items }: FaqProps) {
  return (
    <Section name="faq" tone="surface" labelledBy="faq-title" id="faq">
      <Container>
        <div className="grid grid-cols-1 gap-48 lg:grid-cols-3">
          <Stack gap={16}>
            <Text variant="overline" tone="accent">{eyebrow}</Text>
            <Heading level={2} id="faq-title">
              {title}
            </Heading>
          </Stack>
          <Accordion items={items} className="lg:col-span-2" />
        </div>
      </Container>
    </Section>
  );
}
