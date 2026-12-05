"use client";

import { ArrowRight, Check, Mail } from "lucide-react";
import { useEffect, useId, useState } from "react";
import { motion, useSpring, useTransform } from "motion/react";

import { useReducedMotionSafe } from "@/components/motion/use_reduced_motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import { fill, format_exact_price } from "@/lib/pricing";
import {
  MAX_TYPED_PEOPLE,
  STUDY_MAX_PEOPLE,
  clamp_people,
  study_breakdown,
  study_price,
} from "@/lib/study_price";
import { cn } from "@/lib/utils";

/**
 * Los valores por los que pasa la barra. Cada tramo de precio ocupa un cuarto,
 * con 20 valores: en linea recta, los primeros 50 serian un 2% del recorrido.
 * Cada fila es un tramo y termina justo en su ultima persona. Cada par:
 * `[hasta, de a cuanto]`. Al final hay un paso mas, que ya es «A la medida».
 *
 * La barra guarda el INDICE y no las personas, para que cada paso del teclado
 * caiga en un valor distinto.
 */
const SLIDER_STEPS_PER_TIER = 20;
const SLIDER_VALUES = [
  [[10, 1], [50, 4]],
  [[250, 10]],
  [[500, 25], [1000, 50]],
  [[1500, 50], [STUDY_MAX_PEOPLE, 100]],
  [[STUDY_MAX_PEOPLE + 1, 1]],
]
  .flat()
  .reduce(
    (values, [to, step]) => {
      for (let value = values.at(-1) + step; value <= to; value += step) values.push(value);
      return values;
    },
    [0],
  )
  // El 0 es solo el arranque: cambiado por un 1 seria un paso repetido, y las
  // flechas del teclado no saldrian de ahi.
  .slice(1);
const SLIDER_LAST = SLIDER_VALUES.length - 1;
/** Donde termina cada tramo en la barra: 50, 250, 1.000 y 2.500. */
const SLIDER_MARKS = [1, 2, 3, 4].map((tier) => tier * SLIDER_STEPS_PER_TIER - 1);
const INITIAL_PEOPLE = 250;
/** El ancho del tirador (`.study-slider`): Radix lo mantiene dentro de la barra. */
const THUMB_SIZE = 22;

/** El punto de la barra donde queda el tirador al `ratio` del recorrido. */
function track_position(ratio) {
  return `calc(${ratio * 100}% + ${(THUMB_SIZE / 2) * (1 - 2 * ratio)}px)`;
}

/** La posicion de la barra mas cercana a una cantidad de personas. */
function slider_index(people) {
  const next = SLIDER_VALUES.findIndex((value) => value >= people);
  if (next === -1) return SLIDER_LAST;
  if (next === 0) return 0;
  return people - SLIDER_VALUES[next - 1] < SLIDER_VALUES[next] - people ? next - 1 : next;
}

/**
 * Sin rebote: un precio que se pasa y vuelve se lee como otro precio. `restDelta`
 * va en centavos: a medio dolar salta al valor exacto, para que la cola del
 * resorte no muestre un precio que no es.
 */
const PRICE_SPRING = { stiffness: 320, damping: 30, mass: 0.7, restDelta: 50, restSpeed: 5000 };

/**
 * Cuanto sale un año: la barra y el campo mueven la misma cantidad.
 *
 * El campo acepta cualquier numero: pasadas las 2.500 personas no hay precio
 * publicado y el panel pasa a «A la medida», con el correo de ventas. El campo
 * guarda el TEXTO aparte: atarlo al numero impediria vaciarlo para escribir otro.
 *
 * El panel del precio va en blanco (pedido del usuario, 2026-12-02). En el
 * precio maximo toma un poco de naranja (`data-full`): es CSS, `.study-panel`.
 */
export function StudyCalculator({ dict, lang, signup_href, sales_href }) {
  const copy = dict.study_price;
  const [people, set_people] = useState(INITIAL_PEOPLE);
  const [text, set_text] = useState(String(INITIAL_PEOPLE));
  const input_id = useId();
  const locale = lang === "es" ? "es-419" : "en-US";
  const price = study_price(people);

  const total = price.is_custom ? copy.custom : format_exact_price(price.total_cents, lang);
  const number = (value) => new Intl.NumberFormat(locale).format(value);
  // Al centavo: el por persona es una division y casi nunca da justo.
  const detail = price.is_custom
    ? fill(copy.custom_body, { people: number(STUDY_MAX_PEOPLE) })
    : fill(copy.per_person, { price: format_exact_price(Math.round(price.per_person_cents), lang) });

  const rows = study_breakdown(people).map((row) => ({
    ...row,
    range: fill(copy.range_to, { from: number(row.from), to: number(row.to) }),
    ...row_copy(row, copy, lang),
    // El tramo donde cae la ultima persona de la nomina.
    current: people >= row.from && people <= row.to,
  }));

  function type(event) {
    const digits = event.target.value.replace(/\D/g, "").slice(0, String(MAX_TYPED_PEOPLE).length);
    set_text(digits);
    if (digits !== "") set_people(clamp_people(digits));
  }

  function slide([index]) {
    const value = SLIDER_VALUES[index];
    set_people(value);
    set_text(String(value));
  }

  return (
    <div className="grid rounded-2xl border border-border bg-card p-2 text-card-foreground lg:grid-cols-[1fr_25rem]">
      <div className="p-5 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <label htmlFor={input_id} className="text-lg font-medium">
            {copy.people_label}
          </label>
          <Input
            id={input_id}
            type="text"
            inputMode="numeric"
            autoComplete="off"
            value={text}
            onChange={type}
            onFocus={(event) => event.target.select()}
            onBlur={() => set_text(String(people))}
            className={cn(
              "h-14 rounded-none border-0 border-b-2 border-border bg-transparent px-0 text-right text-4xl font-semibold tabular-nums focus-visible:border-foreground focus-visible:ring-0 md:text-4xl dark:bg-transparent",
              text.length > 5 ? "w-60" : "w-32",
            )}
          />
        </div>

        {/* Cuanto vale la persona en cada tramo, arriba de su pedazo de barra. El
            desglose de abajo dice lo mismo en texto: esto es solo visual. */}
        <div aria-hidden="true" className="mt-10 grid grid-cols-4 text-center text-xs tabular-nums sm:text-sm">
          {rows.map((row) => (
            <span
              key={row.from}
              className={cn(
                "whitespace-nowrap transition-colors",
                row.current ? "font-semibold text-foreground" : "text-muted-foreground",
              )}
            >
              {row.price}
              <span className="hidden sm:inline">
                {" "}
                {row.short}
              </span>
            </span>
          ))}
        </div>
        <div className="relative">
          <Slider
            value={[slider_index(people)]}
            min={0}
            max={SLIDER_LAST}
            step={1}
            onValueChange={slide}
            thumb_label={copy.people_label}
            thumb_value_text={number(people)}
            className="study-slider mt-3"
          />
          {/* Donde termina cada tramo, en la posicion real del tirador. */}
          <div aria-hidden="true" className="relative mt-3 h-8 text-sm text-muted-foreground tabular-nums">
            {SLIDER_MARKS.map((mark, index) => {
              const last = index === SLIDER_MARKS.length - 1;
              const value = SLIDER_VALUES[mark];
              return (
                <span
                  key={mark}
                  className={cn(
                    "absolute flex flex-col items-center gap-1.5 text-xs transition-colors sm:text-sm",
                    // En un celular no entra al lado del anterior.
                    last ? "right-0 hidden min-[380px]:flex" : "-translate-x-1/2",
                    people >= value && "text-foreground",
                  )}
                  style={last ? undefined : { left: track_position(mark / SLIDER_LAST) }}
                >
                  <span className={cn("h-2 w-px bg-border", last && "invisible")} />
                  {number(value)}
                  {last ? "+" : ""}
                </span>
              );
            })}
          </div>
        </div>

        <h3 className="mt-9 border-t border-border pt-7 font-medium">{copy.breakdown_title}</h3>
        <table className="mt-3 w-full text-left text-sm tabular-nums">
          <thead className="text-muted-foreground">
            <tr>
              <th scope="col" className="pb-2 font-normal">{copy.col_range}</th>
              <th scope="col" className="hidden pb-2 text-right font-normal sm:table-cell">{copy.col_people}</th>
              <th scope="col" className="pb-2 text-right font-normal">{copy.col_price}</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr
                key={row.from}
                className={cn(
                  "border-t border-border transition-colors",
                  row.people === 0 && "text-muted-foreground",
                )}
              >
                <th scope="row" className="py-2.5 pr-3 font-normal">
                  <span className={cn("block", row.current && "font-semibold")}>{row.range}</span>
                  <span className="block text-muted-foreground">
                    {row.rate}
                  </span>
                </th>
                <td className="hidden py-2.5 text-right sm:table-cell">
                  {row.people === 0 ? "—" : number(row.people)}
                </td>
                <td className="py-2.5 text-right font-medium">
                  {row.people === 0 ? "—" : format_exact_price(row.cents, lang)}
                </td>
              </tr>
            ))}
            <tr
              className={cn(
                "border-t border-border transition-colors",
                !price.is_custom && "text-muted-foreground",
              )}
            >
              <th scope="row" className="py-2.5 pr-3 font-normal">
                <span className={cn("block", price.is_custom && "font-semibold")}>
                  {fill(copy.range_over, { people: number(STUDY_MAX_PEOPLE) })}
                </span>
                <span className="block text-muted-foreground">{copy.custom}</span>
              </th>
              <td className="hidden py-2.5 text-right sm:table-cell">
                {price.is_custom ? number(people) : "—"}
              </td>
              <td className="py-2.5 text-right font-medium">
                <a
                  href={sales_href}
                  data-track="pricing_sales"
                  data-track-location="calculator"
                  className="inline-flex items-center gap-1.5 font-semibold text-brand underline-offset-4 hover:underline"
                >
                  <Mail aria-hidden="true" className="size-3.5" />
                  {copy.sales_button}
                </a>
              </td>
            </tr>
          </tbody>
          <tfoot>
            <tr className="border-t border-foreground text-base font-semibold">
              <th scope="row" className="pt-3">{copy.total_label}</th>
              <td className="hidden pt-3 text-right sm:table-cell">{number(people)}</td>
              <td data-testid="breakdown-total" className="pt-3 text-right">{total}</td>
            </tr>
          </tfoot>
        </table>
      </div>

      <div
        data-full={price.is_max || price.is_custom}
        className="study-panel flex flex-col rounded-xl p-6 sm:p-8"
      >
        <p className="text-sm text-muted-foreground">{copy.total_label}</p>

        {/* El numero que corre es solo visual: a un lector de pantalla le llega
            el total una vez, no cada paso intermedio. */}
        <p aria-live="polite" className="sr-only">
          {`${total}. ${detail}${price.is_custom ? "" : "."}`}
        </p>
        <div aria-hidden="true">
          <p
            data-testid="study-total"
            className={cn(
              "study-total mt-4 flex h-16 items-end font-medium tracking-tight tabular-nums sm:h-[4.5rem]",
              // La altura es fija y lo que cede es el cuerpo de la letra.
              total_size(total.length),
            )}
          >
            {price.is_custom ? total : <RollingPrice cents={price.total_cents} lang={lang} />}
          </p>
          <p className="mt-3 text-muted-foreground">{detail}</p>
        </div>

        <ul className="mt-8 space-y-3.5 border-t border-border pt-7">
          {copy.facts.map((fact) => (
            <li key={fact} className="flex gap-3">
              <Check aria-hidden="true" className="mt-1 size-4 shrink-0 text-muted-foreground" />
              <span className="text-[0.95rem]">{fact}</span>
            </li>
          ))}
        </ul>

        <div className="relative mt-auto pt-6">
          <Button asChild size="lg" className="h-12 w-full text-base">
            {price.is_custom ? (
              <a href={sales_href} data-track="pricing_sales" data-track-location="calculator">
                <Mail aria-hidden="true" />
                {copy.sales_button}
              </a>
            ) : (
              <a href={signup_href} data-track="pricing_calculator" data-track-location="pricing">
                {copy.button}
                <ArrowRight
                  aria-hidden="true"
                  className="transition-transform duration-200 group-hover/button:translate-x-0.5"
                />
              </a>
            )}
          </Button>
          <p className="mt-3 text-center text-sm text-muted-foreground">
            {price.is_custom ? copy.custom_note : copy.button_note}
          </p>
          {/* La salida a ventas, debajo y en texto: la accion principal del
              panel sigue siendo crear la cuenta. */}
          {price.is_custom ? null : (
            <a
              href={sales_href}
              data-track="pricing_sales"
              data-track-location="calculator_panel"
              className="mt-4 flex items-center justify-center gap-1.5 border-t border-border pt-4 text-sm font-medium text-brand underline-offset-4 hover:underline"
            >
              {copy.sales.panel_link}
              <ArrowRight aria-hidden="true" className="size-3.5" />
            </a>
          )}
        </div>
      </div>
    </div>
  );
}

/** Los textos de un tramo: `price` y `short` sobre la barra, `rate` en el desglose. */
function row_copy(row, copy, lang) {
  if (row.flat_cents !== undefined) {
    const price = format_exact_price(row.flat_cents, lang);
    return { price, short: copy.short_flat, rate: fill(copy.rate_flat, { rate: price }) };
  }
  const price = format_exact_price(row.rate_cents, lang);
  return { price, short: copy.short_each, rate: fill(copy.rate_each, { rate: price }) };
}

function total_size(length) {
  if (length > 11) return "text-3xl sm:text-4xl";
  if (length > 8) return "text-4xl sm:text-5xl";
  if (length > 7) return "text-5xl sm:text-6xl";
  return "text-6xl sm:text-7xl";
}

/** El precio que corre hasta el nuevo valor. Con movimiento reducido, salta. */
function RollingPrice({ cents, lang }) {
  const reduced_motion = useReducedMotionSafe();
  const spring = useSpring(cents, PRICE_SPRING);
  // De paso va redondeado a dolares, que los centavos no significan nada. El
  // valor final es un entero de centavos y se muestra exacto.
  const label = useTransform(spring, (value) =>
    format_exact_price(Number.isInteger(value) ? value : Math.round(value / 100) * 100, lang),
  );

  useEffect(() => {
    if (reduced_motion) spring.jump(cents);
    else spring.set(cents);
  }, [cents, reduced_motion, spring]);

  return <motion.span>{label}</motion.span>;
}
