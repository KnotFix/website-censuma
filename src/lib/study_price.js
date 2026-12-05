/**
 * El precio de UN AÑO, con estudios ilimitados, segun las personas en nomina
 * (decision del usuario, 2026-12-03; el dia anterior era por estudio). Todo en
 * centavos de USD. Cuenta la nomina cargada ENTERA.
 *
 * **Por tramos marginales**, como un impuesto: cada persona paga la tarifa del
 * tramo donde cae, nunca la de todas. Con una tarifa unica por cantidad, 251
 * personas (a $10) costarian menos que 250 (a $15).
 *
 * El primer tramo se cobra entero aunque haya menos gente: es el PISO. 2.500
 * personas son $19,000, el precio maximo publicado: si se toca un tramo, se
 * recalcula `STUDY_MAX_CENTS`. Con mas, el precio es a la medida y lo arma
 * ventas. Ningun tramo es gratis.
 *
 * **Provisorio**: los numeros viven aca mientras el producto no tenga este
 * cobro. El dia que lo tenga, salen de su API, como salia el catalogo de planes
 * (`lib/pricing.js`): dos copias de una lista de precios son una desactualizada.
 */
export const STUDY_FLOOR_CENTS = 100_000;

/** El primero es el piso: `flat_cents` es lo que vale entero. */
export const STUDY_TIERS = [
  { from: 1, to: 50, flat_cents: STUDY_FLOOR_CENTS },
  { from: 51, to: 250, rate_cents: 1500 },
  { from: 251, to: 1000, rate_cents: 1000 },
  { from: 1001, to: 2500, rate_cents: 500 },
];

/** Lo mas que cuesta un año con precio publicado. */
export const STUDY_MAX_CENTS = 1_900_000;

/** Hasta cuantas personas cubre. Con mas, es a la medida. */
export const STUDY_MAX_PEOPLE = STUDY_TIERS.at(-1).to;

/** Lo que cabe en el campo: nueve cifras, para que un texto pegado no rompa nada. */
export const MAX_TYPED_PEOPLE = 999_999_999;

/** Personas validas: un entero de 1 en adelante. Lo demas cae a 1. */
export function clamp_people(value) {
  const people = Math.floor(Number(value));
  if (!Number.isFinite(people) || people < 1) return 1;
  return Math.min(people, MAX_TYPED_PEOPLE);
}

/**
 * Cuanto se paga en cada tramo: el tramo mas `{ people, cents }`. `people: 0`
 * es que la nomina no llega hasta ahi. A la medida no hay desglose: todo en cero.
 */
export function study_breakdown(value) {
  const people = clamp_people(value);
  if (people > STUDY_MAX_PEOPLE) return STUDY_TIERS.map((tier) => ({ ...tier, people: 0, cents: 0 }));
  return STUDY_TIERS.map((tier) => {
    const inside = Math.max(0, Math.min(people, tier.to) - tier.from + 1);
    return { ...tier, people: inside, cents: tier.flat_cents ?? inside * tier.rate_cents };
  });
}

/**
 * `{ people, total_cents, per_person_cents, is_max, is_custom }`. A la medida
 * (`is_custom`) los importes son `null`: no hay un numero que mostrar.
 */
export function study_price(value) {
  const people = clamp_people(value);
  if (people > STUDY_MAX_PEOPLE) {
    return { people, total_cents: null, per_person_cents: null, is_max: false, is_custom: true };
  }

  const total_cents = study_breakdown(people).reduce((total, tier) => total + tier.cents, 0);

  return {
    people,
    total_cents,
    per_person_cents: total_cents / people,
    is_max: total_cents >= STUDY_MAX_CENTS,
    is_custom: false,
  };
}
