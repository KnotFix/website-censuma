import {
  ArrowRight,
  ChartColumn,
  Check,
  ClipboardList,
  FileDown,
  Mail,
  Play,
  Send,
  Target,
  TrendingUp,
  Users,
} from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";

import { GoldenBackdrop } from "@/components/effects/golden_backdrop";
import { ScrollLift } from "@/components/motion/scroll_lift";
import { PriceComparison } from "@/components/pricing/price_comparison";
import { StudyCalculator } from "@/components/pricing/study_calculator";
import { Container } from "@/components/site/container";
import { FOOTER_LIFT, FOOTER_SPAN, Footer } from "@/components/site/footer";
import { JsonLd } from "@/components/site/json_ld";
import { Navbar } from "@/components/site/navbar";
import { Button } from "@/components/ui/button";
import { get_dictionary } from "@/lib/dictionaries";
import { signup_url_for } from "@/lib/pricing";
import { page_metadata } from "@/lib/seo";
import { LOCALES, is_locale, site_config } from "@/lib/site_config";
import { breadcrumb_ld, graph_ld } from "@/lib/structured_data";

/** Uno por punto de `study_price.offer`, en el mismo orden. */
const OFFER_ICONS = [ClipboardList, Send, ChartColumn, TrendingUp, Target, FileDown];

export function generateStaticParams() {
  return LOCALES.map((lang) => ({ lang }));
}

export async function generateMetadata({ params }) {
  const { lang } = await params;
  if (!is_locale(lang)) return {};

  const dict = await get_dictionary(lang);

  return page_metadata({
    lang,
    path: "/pricing",
    title: dict.study_price.meta_title,
    description: dict.study_price.meta_description,
  });
}

/**
 * Precios: una pagina del sitio, fuera de la home.
 *
 * Hasta el 2026-10-12 «Precios» llevaba a la pantalla de registro de la app,
 * que es una SPA en otro dominio y no la indexa nadie. El usuario quiere que la
 * lista de planes sea parte del sitio para que el buscador la encuentre, pero
 * NO en el scroll de la home: es una ruta propia, como las docs.
 *
 * Los botones siguen yendo a la app (el registro, con el idioma), porque ahi
 * es donde se contrata; lo que cambio es que la lista se lee aca.
 *
 * Sin `Product` ni `SoftwareApplication` en el JSON-LD, a proposito: los dos
 * piden campos que no tenemos (reseñas, calificacion) y un tipo incompleto es
 * un rojo permanente en Search Console. Solo la miga. Ver
 * `lib/structured_data.js`.
 */
export default async function PricingPage({ params }) {
  const { lang } = await params;
  if (!is_locale(lang)) notFound();

  const dict = await get_dictionary(lang);
  const copy = dict.study_price;
  const sales_href = `mailto:${site_config.contact.email}?subject=${encodeURIComponent(copy.sales_subject)}`;

  return (
    <>
      <JsonLd
        data={graph_ld(
          breadcrumb_ld(lang, [
            { name: dict.meta_title, path: "" },
            { name: dict.nav_pricing, path: null },
          ]),
        )}
      />
      <Navbar lang={lang} dict={dict} section_base={`/${lang}`} />

      {/* El mismo envoltorio que el changelog: `bg-background` opaco para que
          los destellos de fondo no le peleen a la tabla, y el destape del pie
          con `ScrollLift`. Ver `changelog/page.js`. */}
      <ScrollLift
        lift={FOOTER_LIFT}
        span={FOOTER_SPAN}
        class_name="flex flex-1 flex-col"
        inner_class_name="flex flex-1 flex-col"
      >
        <main id="main" className="relative isolate flex flex-1 flex-col overflow-x-clip bg-background">
          {/* La geometria del hero de la home, desvanecida: es lo que hace que
              esta pagina se lea como del mismo sitio. */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 -z-10 hidden aspect-[210/340] opacity-50 [mask-image:linear-gradient(to_bottom,#000_30%,transparent_80%)] md:block md:aspect-[340/210]"
          >
            <GoldenBackdrop />
          </div>
          {/* `pt-28` despeja la isla del navbar, que es fija. */}
          <Container class_name="pt-28 pb-16 lg:pt-36 lg:pb-24">
            <header className="max-w-3xl">
              <h1 className="text-4xl font-semibold tracking-tight text-balance sm:text-6xl">
                {copy.title_segments.map((segment, index) => (
                  <span
                    key={segment.text}
                    className={segment.tone === "muted" ? "text-hero-title-muted" : undefined}
                  >
                    {segment.text}
                    {index < copy.title_segments.length - 1 ? " " : null}
                  </span>
                ))}
              </h1>
              <p className="mt-6 max-w-2xl text-lg text-muted-foreground text-pretty sm:text-xl">
                {copy.body}
              </p>
            </header>

            {/* Primero que es y despues cuanto cuesta (pedido del usuario,
                2026-12-02). Corto a proposito: la lista entera vive en la home. */}
            <section aria-labelledby="pricing-offer" className="mt-20 lg:mt-28">
              <h2 id="pricing-offer" className="text-2xl font-semibold tracking-tight sm:text-3xl">
                {copy.offer_title}
              </h2>
              {/* Sin tarjetas: una linea arriba de cada punto y el icono al trazo,
                  en la misma fila que el titulo (pedido del usuario, 2026-12-05:
                  arriba del titulo ocupaba un renglon entero). */}
              <ul className="mt-8 grid gap-x-10 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
                {copy.offer.map((item, index) => {
                  const Icon = OFFER_ICONS[index];
                  return (
                    <li key={item.title} className="border-t border-box-edge pt-6">
                      <div className="flex items-center gap-3">
                        <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-brand/10 text-brand">
                          <Icon aria-hidden="true" className="size-4" strokeWidth={1.75} />
                        </span>
                        <h3 className="text-lg font-semibold tracking-tight">{item.title}</h3>
                      </div>
                      <p className="mt-2 leading-relaxed text-muted-foreground text-pretty">
                        {item.body}
                      </p>
                    </li>
                  );
                })}
              </ul>
              <Link
                href={`/${lang}#included`}
                className="mt-8 inline-flex items-center gap-1.5 font-medium underline-offset-4 hover:underline"
              >
                {copy.offer_link}
                <ArrowRight aria-hidden="true" className="size-4" />
              </Link>
            </section>

            <section aria-labelledby="pricing-calculator" className="mt-20 lg:mt-28">
              {/* A la par del titulo y no dentro del panel del precio: alla
                  competiria con «Crear cuenta gratis», que es la accion principal.
                  Abre un correo (decision del usuario, 2026-12-02; antes WhatsApp). */}
              <div className="flex flex-wrap items-center justify-between gap-4">
                <h2 id="pricing-calculator" className="text-2xl font-semibold tracking-tight sm:text-3xl">
                  {copy.calculator_title}
                </h2>
                {/* Naranja solido (pedido del usuario, 2026-12-04): hablar con
                    ventas tiene que verse. Abre un correo (decision del usuario,
                    2026-12-02; antes WhatsApp). */}
                <SalesButton href={sales_href} label={copy.sales_button} location="pricing" />
              </div>
              <div className="mt-8">
                <StudyCalculator
                  dict={{ study_price: copy }}
                  lang={lang}
                  signup_href={signup_url_for(lang, null)}
                  sales_href={sales_href}
                />
              </div>
              {/* Las tarifas las dice el desglose de la calculadora, que sale en
                  el HTML del servidor: un buscador o una IA las lee igual. */}
              <div className="mt-4 max-w-3xl space-y-2 text-sm text-muted-foreground">
                <p>{copy.rates_note}</p>
                {/* Las dos condiciones que cambian cuanto se paga: la nomina
                    entera y la diferencia si crece. Escritas, no en letra chica
                    de los Terminos (pedido del usuario, 2026-12-05). */}
                <ul className="list-disc space-y-1 pl-5">
                  {copy.conditions.map((condition) => (
                    <li key={condition}>{condition}</li>
                  ))}
                </ul>
                <p>
                  {copy.docs_hint}{" "}
                  <Link
                    href={`/${lang}/docs/account-and-plan`}
                    className="font-medium text-foreground underline underline-offset-4"
                  >
                    {copy.docs_link}
                  </Link>
                </p>
              </div>
            </section>

            <section aria-labelledby="pricing-comparison" className="mt-20 lg:mt-28">
              <h2 id="pricing-comparison" className="text-2xl font-semibold tracking-tight sm:text-3xl">
                {copy.comparison.title}
              </h2>
              <p className="mt-3 text-muted-foreground">{copy.comparison.body}</p>
              <PriceComparison copy={copy.comparison} lang={lang} />
            </section>

            {/* Negociar con ventas, en naranja (pedido del usuario, 2026-12-04).
                Absorbe la tarjeta «¿Preferís que lo hagamos nosotros?»: aplicar
                el estudio por el cliente es uno de los temas que se negocian, y
                conserva su propio boton y su asunto de correo. */}
            <section
              id="sales"
              aria-labelledby="pricing-sales"
              className="sales-band relative mt-20 overflow-hidden rounded-3xl p-8 sm:p-12 lg:mt-28 lg:p-14"
            >
              <div className="grid gap-10 lg:grid-cols-[1.2fr_1fr] lg:items-center">
                <div>
                  <span className="flex size-12 items-center justify-center rounded-2xl bg-brand/12 text-brand">
                    <Users aria-hidden="true" className="size-6" strokeWidth={1.75} />
                  </span>
                  <h2
                    id="pricing-sales"
                    className="mt-6 text-3xl font-semibold tracking-tight text-balance sm:text-4xl"
                  >
                    {copy.sales.title}
                  </h2>
                  <p className="mt-4 max-w-xl text-lg text-muted-foreground text-pretty">{copy.sales.body}</p>
                  <div className="mt-8 flex flex-wrap gap-3">
                    <Button
                      asChild
                      size="lg"
                      className="h-12 bg-brand px-6 text-base text-background shadow-[0_8px_24px_-12px_var(--brand)] hover:bg-brand/90"
                    >
                      <a href={sales_href} data-track="pricing_sales" data-track-location="sales_band">
                        <Mail aria-hidden="true" />
                        {copy.sales_button}
                      </a>
                    </Button>
                    <Button
                      asChild
                      size="lg"
                      variant="outline"
                      className="h-12 border-brand/30 bg-card/60 px-6 text-base hover:bg-card dark:border-brand/30 dark:bg-card/40 dark:hover:bg-card/70"
                    >
                      <a
                        href={`mailto:${site_config.contact.email}?subject=${encodeURIComponent(
                          dict.pricing_assisted_subject,
                        )}`}
                        data-track="pricing_assisted"
                        data-track-location="pricing"
                      >
                        {copy.sales.assisted_button}
                        <ArrowRight aria-hidden="true" />
                      </a>
                    </Button>
                  </div>
                  <p className="mt-5 text-sm text-muted-foreground">
                    {copy.sales.email_label}{" "}
                    <a
                      href={sales_href}
                      className="font-medium text-foreground underline underline-offset-4"
                      data-track="pricing_sales"
                      data-track-location="sales_band_email"
                    >
                      {site_config.contact.email}
                    </a>
                  </p>
                </div>
                <ul className="space-y-3">
                  {copy.sales.points.map((point) => (
                    <li
                      key={point}
                      className="flex items-start gap-3 rounded-2xl bg-card/70 p-4 ring-1 ring-brand/15 backdrop-blur-sm"
                    >
                      <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-brand text-background">
                        <Check aria-hidden="true" className="size-3.5" strokeWidth={3} />
                      </span>
                      <span className="text-base font-medium">{point}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </section>

            <aside className="mt-6 flex flex-col items-start justify-between gap-4 rounded-2xl border border-border bg-card p-6 sm:flex-row sm:items-center">
              <div>
                <h2 className="text-lg font-semibold tracking-tight">{dict.pricing_demo_title}</h2>
                <p className="mt-1 text-sm text-muted-foreground">{dict.pricing_demo_body}</p>
              </div>
              <Button asChild size="lg" variant="outline" className="shrink-0">
                <a
                  href={`${site_config.app_url}/demo`}
                  data-track="pricing_demo"
                  data-track-location="pricing"
                >
                  <Play aria-hidden="true" />
                  {dict.pricing_demo_button}
                </a>
              </Button>
            </aside>
          </Container>
        </main>
      </ScrollLift>

      <Footer lang={lang} dict={dict} section_base={`/${lang}`} />
    </>
  );
}

/** «Hablar con ventas» en naranja de marca. */
function SalesButton({ href, label, location }) {
  return (
    <Button
      asChild
      size="lg"
      className="h-11 bg-brand px-5 text-background shadow-[0_8px_24px_-10px_var(--brand)] hover:bg-brand/90"
    >
      <a href={href} data-track="pricing_sales" data-track-location={location}>
        <Mail aria-hidden="true" />
        {label}
      </a>
    </Button>
  );
}
