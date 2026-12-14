import Image from "next/image";

import { AccentTitle } from "@/components/home/accent_title";
import { HEADING_PASS, ScrollPass } from "@/components/motion/scroll_pass";
import { Container } from "@/components/site/container";
import { format_date } from "@/lib/resources";
import { cn } from "@/lib/utils";

/**
 * Cuantas veces se repite la lista de clientes dentro de CADA mitad del riel.
 *
 * Con tres clientes una vuelta mide ~730px (tres placas de 224px y su aire), y
 * la mitad del riel tiene que ser mas ancha que la pantalla mas ancha que se
 * espera (2560px) o, al llegar al final del ciclo, se ve el hueco antes de que
 * la segunda mitad entre. Cuatro vueltas son ~2900px. Si se suman clientes,
 * este numero se puede bajar.
 */
const RAIL_REPEAT = 4;

/**
 * «Nuestra familia»: los logos de los clientes, pasando solos, y debajo una
 * reseña de cada uno (`TestimonialCard`, 2026-11-27).
 *
 * > **Contradice a proposito el «sin carrusel de logos» de `AGENTS.md`.** Esa
 * > regla era contra la tira de logos generica pegada al hero; esta es una
 * > seccion propia con los clientes reales, pedida por el usuario el
 * > 2026-11-19. Va justo despues del problema (2026-11-27; antes estaba entre
 * > los reportes y el FAQ y quedaba muy abajo): al problema le sigue quien ya
 * > lo resolvio.
 *
 * **Es un Server Component: el movimiento es CSS.** El riel es una
 * `@keyframes` sobre `transform` (`clients-marquee`, en `globals.css`), que el
 * navegador compone sin un frame de JavaScript. Se detiene al pasar el mouse.
 *
 * **Hay dos copias de la lista, y cada una tiene su publico.**
 * - El riel animado lleva `aria-hidden` y `alt=""`: son los mismos logos
 *   repetidos una decena de veces, y un lector de pantalla los leeria todos.
 * - La lista real —un logo por cliente, con su `alt`— esta SIEMPRE en el arbol
 *   de accesibilidad. Con movimiento permitido va en `sr-only`; con
 *   `prefers-reduced-motion` se vuelve visible y el riel desaparece. O sea que
 *   quien pidio menos movimiento ve los logos quietos, uno al lado del otro, y
 *   no un riel congelado a mitad de camino.
 *
 * **La placa es blanca en los dos temas** (`--logo-plate`): los logos son
 * archivos de terceros con fondo blanco y no hay version para fondo oscuro. En
 * oscuro la placa y el logo bajan juntos al 92% del brillo, el mismo trato que
 * las capturas de los reportes, para que no encandilen.
 */
export function Clients({ lang, dict }) {
  const rail_half = Array.from({ length: RAIL_REPEAT }, () => dict.clients_items).flat();

  return (
    <section
      id="clients"
      data-section="clients"
      className="scroll-mt-24 overflow-x-clip py-20 sm:py-32"
    >
      <Container>
        <ScrollPass {...HEADING_PASS}>
          <div className="max-w-2xl">
            <AccentTitle segments={dict.clients_title_segments} />
            <p className="mt-5 text-lg leading-relaxed text-muted-foreground text-pretty sm:text-xl">
              {dict.clients_body}
            </p>
          </div>
        </ScrollPass>

        {/* El margen va en un envoltorio porque `not-sr-only` pone
            `margin: 0` y, en la misma lista, le ganaria al `mt-12`. */}
        <div className="motion-reduce:mt-12">
          <ul className="sr-only motion-reduce:not-sr-only motion-reduce:flex motion-reduce:flex-wrap motion-reduce:gap-5">
            {dict.clients_items.map((client) => (
              <li key={client.name}>
                <LogoPlate client={client} alt={client.name} />
              </li>
            ))}
          </ul>
        </div>
      </Container>

      {/* A sangre, sin `Container`: el riel entra y sale por los bordes de la
          ventana, y la mascara lo desvanece en los costados para que no se
          corte en seco. No define ancho maximo, asi que no le disputa nada al
          `Container`. */}
      <div aria-hidden="true" className="clients-rail mt-12 motion-reduce:hidden">
        <div className="clients-track flex w-max">
          {[0, 1].map((half) => (
            // `pe-5` igual al `gap-5`: sin ese aire final, la juntura entre las
            // dos mitades quedaria mas apretada que el resto y el `-50%` no
            // caeria justo sobre el comienzo de la segunda.
            <ul key={half} className="flex gap-5 pe-5">
              {rail_half.map((client, index) => (
                <li key={`${client.name}-${index}`}>
                  <LogoPlate client={client} alt="" />
                </li>
              ))}
            </ul>
          ))}
        </div>
      </div>

      {/* Las reseñas van DESPUES del riel: primero quienes son, despues que
          dicen. Dos columnas desde `md`; en movil, una debajo de la otra.
          Con una sola reseña no hay grilla: la tarjeta ocupa el ancho, que si
          no quedaria media fila vacia al lado.
          **La introduccion va con la letra del cuerpo, no como titular**
          (pedido del usuario, 2026-11-27): la seccion ya tiene su titular
          arriba y un segundo `h` competiria con el. */}
      <Container>
        <p className="mt-16 text-lg leading-relaxed text-muted-foreground text-pretty sm:mt-20 sm:text-xl">
          {dict.clients_testimonials_intro}
        </p>
        <ul
          className={cn(
            "mt-6 grid gap-5",
            dict.clients_testimonials.length > 1 && "md:grid-cols-2",
          )}
        >
          {dict.clients_testimonials.map((testimonial) => (
            <li key={testimonial.company} className="flex">
              <TestimonialCard
                testimonial={testimonial}
                lang={lang}
                sample_label={dict.clients_sample_label}
              />
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}

/**
 * Una reseña: la cita arriba y, al pie, quien la dice con el logo de su
 * empresa en chico.
 *
 * **`sample` muestra una etiqueta visible**, no un comentario: mientras la
 * cita sea de ejemplo tiene que notarse en la pagina, para que nadie la
 * publique creyendo que es real. Al cargar la cita real se borra `sample` del
 * diccionario y la etiqueta desaparece sola.
 *
 * **La fecha va arriba a la derecha**, en `<time>`: cuando se dijo la cita.
 * Una reseña sin fecha no dice si sigue vigente.
 *
 * `figure` + `blockquote` + `figcaption` es el marcado de una cita atribuida:
 * el lector de pantalla anuncia la cita y despues quien la firma.
 */
function TestimonialCard({ testimonial, lang, sample_label }) {
  return (
    <figure className="graded-face flex w-full flex-col justify-between gap-8 rounded-xl bg-card p-6 shadow-[0_10px_28px_-20px_rgb(0_0_0/0.45)] ring-1 ring-inset ring-foreground/10 sm:p-8 dark:ring-background/60">
      <div>
        <div className="mb-3 flex items-start justify-between gap-4">
          <span aria-hidden="true" className="text-4xl leading-none text-primary">
            &ldquo;
          </span>
          <div className="flex flex-wrap items-center justify-end gap-2 text-xs text-muted-foreground">
            {testimonial.sample && (
              <span className="rounded-full border border-dashed border-foreground/25 px-2.5 py-0.5">
                {sample_label}
              </span>
            )}
            <time dateTime={testimonial.date}>{format_date(testimonial.date, lang)}</time>
          </div>
        </div>
        <blockquote className="text-lg leading-relaxed text-pretty sm:text-xl">
          <p>{testimonial.quote}</p>
        </blockquote>
      </div>

      <figcaption className="flex items-center gap-4">
        <div className="relative h-12 w-20 shrink-0 overflow-hidden rounded-lg bg-logo-plate ring-1 ring-foreground/10">
          <Image
            src={testimonial.logo}
            alt=""
            fill
            sizes="80px"
            className={cn("object-contain dark:brightness-[0.92]", testimonial.round ? "p-0.5" : "p-1.5")}
          />
        </div>
        <div className="min-w-0">
          <p className="font-medium">{testimonial.name}</p>
          <p className="text-sm text-muted-foreground">
            {[testimonial.role, testimonial.company].filter(Boolean).join(" · ")}
          </p>
        </div>
      </figcaption>
    </figure>
  );
}

/**
 * Un logo sobre su placa. Medida fija para que logos de proporciones distintas
 * —GACH es 2:1, Right People es un circulo— ocupen lo mismo en el riel;
 * `object-contain` los encaja sin recortar.
 *
 * **`round` saca casi todo el relleno.** Un logo redondo encajado en una placa
 * apaisada queda limitado por el alto, y con el `p-3` de los demas el texto de
 * adentro del circulo salia a la mitad del tamaño que el de GACH. Sin relleno
 * el circulo toca casi el borde de arriba y de abajo, que en una forma redonda
 * no se ve apretado.
 */
function LogoPlate({ client, alt }) {
  return (
    <div className="relative h-24 w-48 overflow-hidden rounded-xl bg-logo-plate ring-1 ring-foreground/10 sm:h-28 sm:w-56">
      <Image
        src={client.logo}
        alt={alt}
        fill
        sizes="224px"
        className={cn("object-contain dark:brightness-[0.92]", client.round ? "p-1" : "p-3")}
      />
    </div>
  );
}
