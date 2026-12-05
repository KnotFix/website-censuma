import { ExternalLink } from "lucide-react";

import {
  COMPARED_SIZES,
  COMPETITORS,
  COMPETITORS_CHECKED_ON,
  competitor_year_cents,
} from "@/lib/competitor_prices";
import { fill, format_exact_price } from "@/lib/pricing";
import { study_price } from "@/lib/study_price";
import { cn } from "@/lib/utils";

/**
 * Cuanto sale un año con Censuma y con otras herramientas de precio publico.
 *
 * Las cuatro filas son un año entero, asi que se comparan directo. La nota es
 * corta: fecha de los datos y que pueden cambiar (decision del usuario,
 * 2026-12-02).
 */
export function PriceComparison({ copy, lang }) {
  const locale = lang === "es" ? "es-419" : "en-US";
  const number = (value) => new Intl.NumberFormat(locale).format(value);
  const money = (cents) => format_exact_price(cents, lang);
  const date = new Intl.DateTimeFormat(locale, { dateStyle: "long", timeZone: "UTC" }).format(
    new Date(COMPETITORS_CHECKED_ON),
  );

  const ours = {
    id: "censuma",
    name: "Censuma",
    detail: copy.unlimited,
    own: true,
    cents: (people) => study_price(people).total_cents,
  };
  const others = COMPETITORS.map((competitor) => ({
    id: competitor.id,
    name: competitor.name,
    url: competitor.url,
    detail: [
      fill(copy.per_month, { price: money(competitor.monthly_cents) }),
      competitor.min_people && fill(copy.min_people, { people: number(competitor.min_people) }),
      competitor.min_year_cents && fill(copy.min_year, { price: money(competitor.min_year_cents) }),
    ]
      .filter(Boolean)
      .join(". "),
    cents: (people) => competitor_year_cents(competitor, people),
  }));

  return (
    <>
      {/* En pantallas chicas se desplaza de lado, con la primera columna fija. Es
          alcanzable con el teclado porque desplaza contenido. */}
      <div
        role="region"
        aria-label={copy.title}
        tabIndex={0}
        className="mt-8 overflow-x-auto rounded-2xl border border-border bg-card outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <table className="w-full min-w-3xl text-left tabular-nums">
          <caption className="sr-only">{copy.body}</caption>
          <thead className="text-sm text-muted-foreground">
            <tr>
              <th scope="col" className="sticky left-0 bg-card px-4 py-4 font-normal sm:px-6">
                {copy.people}
              </th>
              {COMPARED_SIZES.map((people) => (
                <th key={people} scope="col" className="px-4 py-4 text-right font-normal sm:px-6">
                  {number(people)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {[ours, ...others].map((row) => (
              <tr key={row.id} className="border-t border-border">
                <th
                  scope="row"
                  className={cn(
                    "sticky left-0 w-40 px-4 py-4 align-top font-normal sm:w-72 sm:px-6",
                    row.own ? "compare-own shadow-[inset_3px_0_0_var(--brand)]" : "bg-card",
                  )}
                >
                  <span className={cn("block", row.own && "font-semibold text-brand")}>
                    {row.url ? (
                      <a
                        href={row.url}
                        target="_blank"
                        rel="noopener noreferrer nofollow"
                        className="underline-offset-4 hover:underline"
                      >
                        {row.name}
                        <ExternalLink aria-hidden="true" className="ml-1.5 inline size-3.5 align-[-0.1em] text-muted-foreground" />
                        <span className="sr-only"> ({copy.source})</span>
                      </a>
                    ) : (
                      row.name
                    )}
                  </span>
                  <span className="mt-0.5 block text-sm text-muted-foreground">{row.detail}</span>
                </th>
                {COMPARED_SIZES.map((people) => (
                  <td
                    key={people}
                    className={cn(
                      "px-4 py-4 text-right align-top sm:px-6",
                      row.own ? "compare-own font-semibold" : "text-muted-foreground",
                    )}
                  >
                    {money(row.cents(people))}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-4 text-sm text-muted-foreground">{fill(copy.note, { date })}</p>
    </>
  );
}
