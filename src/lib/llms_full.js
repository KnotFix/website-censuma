import "server-only";

import { flatten_nav } from "@/content/docs/nav";
import { get_dictionary } from "@/lib/dictionaries";
import { doc_source } from "@/lib/docs";
import { llms_full_txt } from "@/lib/llms";

/**
 * La respuesta de `/llms-full.txt` (y su par en ingles): ver `lib/llms.js`.
 *
 * Aparte de `llms.js` porque abre los `.mdx` con `fs`, y aquel es puro para
 * poder probarlo. **Las rutas son `force-static` SIN `revalidate`**: los `.mdx`
 * estan en el build y no en la imagen final (`output: "standalone"`).
 */
export async function llms_full_response(lang) {
  const docs = [];
  for (const entry of flatten_nav()) {
    const source = await doc_source(lang, entry.slug);
    if (source === null) continue;
    docs.push({
      title: entry.title[lang],
      slug: entry.slug,
      group: entry.group_title[lang],
      source,
    });
  }

  return new Response(llms_full_txt({ lang, dict: await get_dictionary(lang), docs }), {
    headers: { "Content-Type": "text/markdown; charset=utf-8" },
  });
}
