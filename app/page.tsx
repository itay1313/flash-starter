import { cta, faq, features, footer, header, hero, logos, pricing, testimonials } from "@/content/site";
import { Cta, Faq, Features, Footer, Header, Hero, Logos, Pricing, Testimonials } from "@/sections";

export default function Home() {
  return (
    <>
      <Header {...header} />
      <main id="main">
        <Hero {...hero} />
        <Logos {...logos} />
        <Features {...features} />
        <Testimonials {...testimonials} />
        <Pricing {...pricing} />
        <Faq {...faq} />
        <Cta {...cta} />
      </main>
      <Footer {...footer} />
    </>
  );
}
