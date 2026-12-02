import { flatten_nav } from "@/content/docs/nav";
import { get_dictionary } from "@/lib/dictionaries";
import { resolve_doc } from "@/lib/docs";
import { llms_txt } from "@/lib/llms";
import { fetch_plans, pricing_cards } from "@/lib/pricing";
import { LOCALES } from "@/lib/site_config";

/**
 * `/llms.txt`: el mapa del sitio para asistentes de IA. Ver `lib/llms.js`.
 *
 * Va en la raiz y con extension por lo mismo que `robots.js`: el matcher de
 * `proxy.js` deja pasar todo lo que tiene un punto, asi que no se come el
 * redirect al idioma.
 *
 * **Se regenera cada hora**, como `/pricing` y por lo mismo: lleva los precios
 * del catalogo. Literal porque Next lo lee al compilar.
 */
export const dynamic = "force-static";
export const revalidate = 3600;

export async function GET() {
  const dicts = {};
  const descriptions = {};
  const cards = {};
  const plans = await fetch_plans();

  for (const lang of LOCALES) {
    dicts[lang] = await get_dictionary(lang);
    descriptions[lang] = {};
    if (plans) cards[lang] = pricing_cards(plans, dicts[lang], lang);
    for (const entry of flatten_nav()) {
      const doc = await resolve_doc(lang, entry.slug);
      descriptions[lang][entry.slug] = doc?.meta.description;
    }
  }

  return new Response(llms_txt({ dicts, descriptions, cards }), {
    headers: { "Content-Type": "text/markdown; charset=utf-8" },
  });
}
