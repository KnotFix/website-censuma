/**
 * Precios PUBLICOS de otras herramientas, para la comparacion de `/pricing`
 * (pedido del usuario, 2026-12-02).
 *
 * Solo entra lo que su dueño publica y se puede enlazar: precio por persona,
 * como se cobra y el minimo si lo hay. Sin estimados de terceros. Los que no
 * publican (Culture Amp, Qualtrics, Great Place To Work en la region) no van.
 *
 * ⚠️ Publicidad comparativa: cada numero tiene que poder comprobarse. Al tocar
 * uno, volver a leer su pagina y mover `COMPETITORS_CHECKED_ON`.
 */
export const COMPETITORS_CHECKED_ON = "2026-12-02";

export const COMPETITORS = [
  {
    id: "viva_glint",
    name: "Microsoft Viva Glint",
    url: "https://www.microsoft.com/en-us/microsoft-viva/glint",
    monthly_cents: 200,
    min_people: 50,
  },
  {
    id: "lattice",
    name: "Lattice Engagement",
    url: "https://lattice.com/pricing",
    monthly_cents: 400,
    min_year_cents: 400_000,
  },
  {
    id: "15five",
    name: "15Five Engage",
    url: "https://www.15five.com/pricing",
    monthly_cents: 400,
  },
];

/** Los tamaños de empresa de la tabla: hasta donde Censuma publica precio. */
export const COMPARED_SIZES = [50, 100, 250, 500, 1000, 2500];

/** Un año para `people` personas, a precio de lista y con su minimo. */
export function competitor_year_cents(competitor, people) {
  const billed = Math.max(people, competitor.min_people ?? 0);
  return Math.max(billed * competitor.monthly_cents * 12, competitor.min_year_cents ?? 0);
}
