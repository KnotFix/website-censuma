import { Plus } from "lucide-react";

import { cn } from "@/lib/utils";

/**
 * Las funciones de Censuma, agrupadas (`dict.included_groups`).
 *
 * Un indice: una columna por grupo con solo los nombres, y la descripcion se
 * abre al tocar cada uno (pedido del usuario, 2026-12-14: con las veintitantas
 * descripciones a la vista era mucho texto y media dos pantallas).
 *
 * **`<details>` nativo y no el acordeon del FAQ**: sigue siendo un Server
 * Component y todo el texto va en el HTML, asi lo lee un buscador o un
 * asistente de IA que no ejecuta JavaScript. Ademas el «buscar en la pagina»
 * del navegador abre solo la funcion que coincide.
 *
 * Abrir una no cierra las otras: en el celular las columnas se apilan, y cerrar
 * una de arriba correria de lugar la que se acaba de tocar.
 */
export function IncludedList({ groups, class_name }) {
  return (
    <div
      className={cn(
        "grid items-start gap-x-8 gap-y-10 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5",
        class_name,
      )}
    >
      {groups.map((group) => (
        <div key={group.title}>
          <h3 className="border-b border-border pb-3 text-lg font-semibold tracking-tight">
            {group.title}
          </h3>
          <ul className="mt-2">
            {group.items.map((item) => (
              <li key={item.title}>
                <details className="group">
                  <summary className="flex cursor-pointer list-none items-start justify-between gap-3 rounded-sm py-2 text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring group-open:text-foreground motion-reduce:transition-none [&::-webkit-details-marker]:hidden">
                    <h4 className="text-pretty">{item.title}</h4>
                    <Plus
                      aria-hidden="true"
                      strokeWidth={1.5}
                      className="mt-1 size-4 shrink-0 transition-transform duration-200 group-open:rotate-45 motion-reduce:transition-none"
                    />
                  </summary>
                  <p className="pb-3 text-sm leading-relaxed text-muted-foreground text-pretty">
                    {item.body}
                  </p>
                </details>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}
