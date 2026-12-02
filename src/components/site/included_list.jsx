import { Check } from "lucide-react";

import { cn } from "@/lib/utils";

/**
 * Las funciones de Censuma, agrupadas (`dict.included_groups`).
 *
 * La comparten la home y la pagina de precios. Server Component y todo el texto
 * en el HTML, sin pestañas ni acordeon: existe para que se LEA entero, tambien
 * por un buscador o un asistente de IA que no ejecuta JavaScript.
 *
 * Cada grupo es una fila con su nombre a la izquierda. Sin cajas: son casi
 * veinte entradas, y veinte rectangulos iguales no se recorren con la vista.
 */
export function IncludedList({ groups, class_name }) {
  return (
    <div className={cn("divide-y divide-border border-y border-border", class_name)}>
      {groups.map((group) => (
        <div key={group.title} className="grid gap-6 py-8 lg:grid-cols-[12rem_1fr] lg:gap-10">
          <h3 className="text-lg font-semibold tracking-tight">{group.title}</h3>
          <ul className="grid gap-x-8 gap-y-6 sm:grid-cols-2">
            {group.items.map((item) => (
              <li key={item.title} className="flex gap-3">
                <Check aria-hidden="true" className="mt-1 size-4 shrink-0 text-foreground" />
                <div>
                  <h4 className="font-medium">{item.title}</h4>
                  <p className="mt-1 text-sm leading-relaxed text-muted-foreground text-pretty">
                    {item.body}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}
