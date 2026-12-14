import { AccentTitle } from "@/components/home/accent_title";
import { HEADING_PASS, ScrollPass } from "@/components/motion/scroll_pass";
import { Container } from "@/components/site/container";
import { IncludedList } from "@/components/site/included_list";

/**
 * «Todo lo que incluye Censuma»: el indice de funciones.
 *
 * El resto de la home muestra el producto con capturas y animaciones; esta
 * seccion es la que lo DICE, con la descripcion de cada funcion plegada (ver
 * `IncludedList`). Las filas no entran con el scroll, por lo mismo
 * que las del FAQ: es un indice que se recorre con la vista.
 */
export function Included({ dict }) {
  return (
    <section
      id="included"
      data-section="included"
      className="scroll-mt-24 overflow-x-clip py-20 sm:py-32"
    >
      <Container>
        <ScrollPass {...HEADING_PASS}>
          <div className="max-w-2xl">
            <AccentTitle segments={dict.included_title_segments} />
            <p className="mt-5 text-lg leading-relaxed text-muted-foreground text-pretty sm:text-xl">
              {dict.included_body}
            </p>
          </div>
        </ScrollPass>

        <IncludedList groups={dict.included_groups} class_name="mt-12" />
      </Container>
    </section>
  );
}
