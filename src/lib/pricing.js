import { is_locale, site_config } from "@/lib/site_config";

/**
 * Ayudas de texto de la pagina de precios: plantillas, importes y el enlace al
 * registro. Los numeros del precio viven en `lib/study_price.js`.
 *
 * Hasta el 2026-12-05 este modulo tambien leia el catalogo de planes del
 * producto (`GET /api/planes-publicos/`) y armaba las tarjetas de Starter,
 * Profesional y Corporativo con la prueba de 30 dias adelante. Ese modelo se
 * retiro con el precio por nomina (un pago al año, estudios ilimitados) y se
 * fue con el: `fetch_plans`, `pricing_cards`, los topes y el excedente.
 */

/** Rellena `{clave}` en una plantilla del diccionario. */
export function fill(template, vars = {}) {
  return String(template).replace(/\{(\w+)\}/g, (match, key) =>
    key in vars ? String(vars[key]) : match,
  );
}

/**
 * Un importe en centavos de USD, con centavos SOLO cuando los hay: el promedio
 * por persona casi nunca da justo y redondearlo mostraria un precio que no es.
 *
 * `es-419` y no `es`: el `es` a secas de Intl escribe «2500 US$», que en
 * Latinoamerica no lo escribe nadie. `narrowSymbol` deja el `$` solo, y la
 * pagina aclara la moneda una vez en vez de repetir «USD» en cada importe.
 */
export function format_exact_price(cents, lang) {
  const digits = Math.round(cents) % 100 === 0 ? 0 : 2;
  return new Intl.NumberFormat(lang === "es" ? "es-419" : "en-US", {
    style: "currency",
    currency: "USD",
    currencyDisplay: "narrowSymbol",
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(cents / 100);
}

/** Un numero entero con los separadores del idioma: «2,500». */
export function format_number(value, lang) {
  return new Intl.NumberFormat(lang === "es" ? "es-419" : "en-US").format(value);
}

/**
 * El registro del producto, con el idioma del sitio. El `?plan=` no lo lee la
 * app; lo lee la medicion del sitio, que lo manda en `begin_sign_up`
 * (`classify_link`). Hoy ningun boton lo pasa: hay un solo precio.
 */
export function signup_url_for(lang, plan_code) {
  const base = site_config.register_url(is_locale(lang) ? lang : undefined);
  return plan_code ? `${base}&plan=${encodeURIComponent(plan_code)}` : base;
}
