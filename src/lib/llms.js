import { DOCS_NAV } from "@/content/docs/nav";
import { LEGAL_NAV } from "@/content/legal/nav";
import { RESOURCES, resource_paths } from "@/content/resources/nav";
import { fill, format_exact_price, format_number } from "@/lib/pricing";
import { DEFAULT_LOCALE, LOCALES, site_config } from "@/lib/site_config";
import { STUDY_MAX_PEOPLE, STUDY_TIERS, study_price } from "@/lib/study_price";

/**
 * El texto de `/llms.txt`: el sitio resumido en Markdown para un asistente.
 *
 * Un modelo que abre la home recibe 260 KB de HTML con animaciones, y de ahi
 * tiene que deducir que hay cuarenta y dos paginas de documentacion detras.
 * Este archivo le da el mapa en un solo pedido: que es el producto, y cada doc
 * con su titulo, su URL y su descripcion. Es la convencion de llmstxt.org
 * (un `# titulo`, un `> resumen` y secciones `##` con listas de enlaces).
 *
 * **Sale de los mismos manifiestos que el sitemap** (`DOCS_NAV`, `LEGAL_NAV`),
 * por la misma razon: una lista escrita a mano se desincroniza el dia que
 * alguien agrega una doc, y nadie se entera.
 *
 * **Lleva ademas lo que un asistente necesita para responder sin abrir nada
 * mas** (2026-12-02): el precio, las funciones y las preguntas frecuentes. Sale
 * de lo mismo que pinta el sitio (`study_price`, `included_groups`,
 * `faq_items`), asi que no puede decir otra cosa. Desde el 2026-12-05 el precio
 * es por nomina y sus tramos viven en `lib/study_price.js`: ya no se lee el
 * catalogo de planes de la API, y la ruta es estatica.
 *
 * Es una funcion pura y recibe las descripciones ya resueltas: quien abre los
 * `.mdx` es la ruta (`app/llms.txt/route.js`), y asi esto se puede probar sin
 * compilar MDX.
 *
 * @param {object} opts
 * @param {Record<string, object>} opts.dicts         diccionario por idioma
 * @param {Record<string, Record<string, string>>} opts.descriptions
 *        descripcion de cada doc: `descriptions[lang][slug]`
 */
export function llms_txt({ dicts, descriptions }) {
  const other_locales = LOCALES.filter((locale) => locale !== DEFAULT_LOCALE);
  const names = { en: "English" };
  const lines = [
    `# ${site_config.product}`,
    "",
    `> ${dicts[DEFAULT_LOCALE].meta_description}`,
    "",
    `Sitio: ${site_config.domain}/${DEFAULT_LOCALE} (español) y ` +
      other_locales.map((l) => `${site_config.domain}/${l} (${names[l] ?? l})`).join(", ") +
      `. La aplicación vive en ${site_config.app_url}. ` +
      `Contacto: ${site_config.contact.email}, ${site_config.contact.phone}.`,
    "",
    ...LOCALES.map(
      (l) =>
        `${l === DEFAULT_LOCALE ? "Documentación completa en un solo archivo" : "Full documentation in a single file"}: ` +
        `${site_config.domain}${llms_full_path(l)}`,
    ),
    "",
  ];

  for (const lang of LOCALES) {
    const tag = lang === DEFAULT_LOCALE ? "" : ` (${names[lang] ?? lang})`;
    const base = `${site_config.domain}/${lang}`;

    // Precios va primero: es lo que mas se le pregunta a un asistente sobre un
    // SaaS. Los montos salen de `lib/study_price.js`, nunca escritos aca.
    lines.push(`## ${dicts[lang].nav_pricing}${tag}`, "");
    lines.push(
      link_line(
        dicts[lang].study_price.meta_title,
        `${base}/pricing`,
        dicts[lang].study_price.meta_description,
      ),
    );
    lines.push("");
    lines.push(...pricing_lines(dicts[lang], lang));
    lines.push(`## ${plain_title(dicts[lang].included_title_segments)}${tag}`, "");
    lines.push(...included_lines(dicts[lang]));
    lines.push(`## ${plain_title(dicts[lang].faq_title_segments)}${tag}`, "");
    lines.push(...faq_lines(dicts[lang]));

    for (const group of DOCS_NAV) {
      lines.push(`## ${group.title[lang]}${tag}`, "");
      for (const entry of group.items) {
        lines.push(
          link_line(
            entry.title[lang],
            `${base}/docs/${entry.slug}`,
            descriptions[lang]?.[entry.slug],
          ),
        );
      }
      lines.push("");
    }

    // Los articulos de recursos, con el slug de su idioma.
    lines.push(`## ${dicts[lang].resources_title}${tag}`, "");
    for (const entry of RESOURCES) {
      lines.push(
        link_line(entry.title[lang], `${base}${resource_paths(entry)[lang]}`, entry.description[lang]),
      );
    }
    lines.push("");

    lines.push(`## Legal${tag}`, "");
    for (const entry of LEGAL_NAV) {
      lines.push(
        link_line(
          entry.title[lang],
          `${base}/legal/${entry.slug}`,
          entry.description?.[lang],
        ),
      );
    }
    lines.push("");
  }

  return lines.join("\n");
}

/** Donde vive la documentacion completa de cada idioma, en Markdown. */
export function llms_full_path(lang) {
  return lang === DEFAULT_LOCALE ? "/llms-full.txt" : `/llms-full-${lang}.txt`;
}

/**
 * Toda la documentacion de un idioma en un solo Markdown, con el precio
 * adelante: los tramos son codigo (`lib/study_price.js`), asi que armarlo una
 * sola vez en el build no deja un monto viejo.
 *
 * @param {object} opts
 * @param {string} opts.lang
 * @param {object} opts.dict
 * @param {{ title: string, slug: string, group: string, source: string }[]} opts.docs
 *        cada pagina con su `.mdx` crudo, en el orden del nav
 */
export function llms_full_txt({ lang, dict, docs }) {
  const base = `${site_config.domain}/${lang}`;
  const lines = [
    `# ${site_config.product}`,
    "",
    `> ${dict.meta_description}`,
    "",
    `- [${dict.study_price.meta_title}](${base}/pricing)`,
    `- [llms.txt](${site_config.domain}/llms.txt)`,
    "",
    `## ${dict.nav_pricing}`,
    "",
    ...pricing_lines(dict, lang),
    `## ${plain_title(dict.included_title_segments)}`,
    "",
    ...included_lines(dict),
    `## ${plain_title(dict.faq_title_segments)}`,
    "",
    ...faq_lines(dict),
  ];
  for (const doc of docs) {
    lines.push(
      "---",
      "",
      `# ${doc.title}`,
      "",
      `${doc.group} · ${base}/docs/${doc.slug}`,
      "",
      mdx_to_markdown(doc.source),
      "",
    );
  }
  return lines.join("\n");
}

/**
 * Un `.mdx` de las docs como Markdown: sin el `export const meta`, con cada
 * `<Shot>` reemplazado por su `alt` (que dice lo que la imagen muestra) y con
 * los enlaces internos absolutos.
 */
export function mdx_to_markdown(source) {
  return source
    .replace(/\r\n/g, "\n")
    .replace(/^export const meta = \{[\s\S]*?^\};\n+/m, "")
    .replace(/<Shot\b[\s\S]*?\/>/g, (tag) => {
      const alt = /\balt="([^"]*)"/.exec(tag)?.[1];
      return alt ? `_${alt}_` : "";
    })
    .replace(/\]\(\/(?!\/)/g, `](${site_config.domain}/`)
    .trim();
}

/** Los tamaños que se dan de ejemplo: el piso, los bordes de tramo y el maximo. */
const EXAMPLE_PEOPLE = [50, 100, 250, 500, 1000, 2500];

/**
 * El precio en Markdown: los tramos, ejemplos ya calculados y las condiciones.
 * Lo que en la pagina hace la calculadora, escrito para quien no la puede tocar.
 */
export function pricing_lines(dict, lang) {
  const copy = dict.study_price;
  const price = (cents) => format_exact_price(cents, lang);
  const tier_rows = STUDY_TIERS.map((tier) => {
    const range = fill(copy.range_to, {
      from: format_number(tier.from, lang),
      to: format_number(tier.to, lang),
    });
    const rate =
      tier.flat_cents !== undefined
        ? fill(copy.rate_flat, { rate: price(tier.flat_cents) })
        : fill(copy.rate_each, { rate: price(tier.rate_cents) });
    return `| ${range} | ${rate} |`;
  });
  const over = fill(copy.range_over, { people: format_number(STUDY_MAX_PEOPLE, lang) });

  return [
    `**${plain_title(copy.title_segments)}** ${copy.body}`,
    "",
    `### ${copy.breakdown_title}`,
    "",
    `| ${copy.col_range} | ${copy.col_price} |`,
    "|---|---|",
    ...tier_rows,
    `| ${over} | ${copy.custom} |`,
    "",
    copy.llms.marginal,
    fill(copy.custom_body, { people: format_number(STUDY_MAX_PEOPLE, lang) }),
    "",
    `### ${copy.llms.examples_title}`,
    "",
    ...EXAMPLE_PEOPLE.map(
      (people) =>
        `- ${fill(copy.llms.example, {
          people: format_number(people, lang),
          price: price(study_price(people).total_cents),
        })}`,
    ),
    "",
    `### ${copy.llms.conditions_title}`,
    "",
    `- ${copy.llms.free_account}`,
    ...copy.conditions.map((condition) => `- ${condition}`),
    ...copy.facts.map((fact) => `- ${fact}`),
    `- ${copy.llms.messages}`,
    `- ${copy.rates_note}`,
    "",
  ];
}

function included_lines(dict) {
  return dict.included_groups.flatMap((group) => [
    `### ${group.title}`,
    "",
    ...group.items.map((item) => `- **${item.title}.** ${item.body}`),
    "",
  ]);
}

function faq_lines(dict) {
  return dict.faq_items.flatMap((item) => [`**${item.question}** ${item.answer}`, ""]);
}

function plain_title(segments) {
  return segments.map((segment) => segment.text).join(" ");
}

function link_line(title, url, description) {
  return `- [${title}](${url})${description ? `: ${description}` : ""}`;
}
