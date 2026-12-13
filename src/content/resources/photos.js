/**
 * Las fotos de los articulos de recursos: archivo en `public/photos/` y credito.
 *
 * Todas son de Unsplash, con licencia libre para uso comercial. La licencia no
 * obliga a dar credito, pero se da igual: hay autores que lo piden en la propia
 * foto. Se sirven desde el sitio y no desde Unsplash porque `next.config.mjs`
 * no acepta hosts externos de imagenes, y es a proposito.
 *
 * **Para sumar una:** recortarla a 1600x900 (la proporcion que reservan la
 * tarjeta del indice, la portada y `<Photo>`), guardarla en `.jpg` (la portada
 * es tambien la tarjeta que se ve al compartir, y el `.webp` no lo leen todas
 * las redes) y agregar aca su entrada. Que no se vea la marca de nadie ni un
 * idioma que no sea el del sitio.
 *
 * El `alt` NO va aca: depende del idioma. El de la portada vive en la entrada
 * del articulo (`nav.js`) y el de las fotos del cuerpo, en el `.mdx`.
 */
export const PHOTO_WIDTH = 1600;
export const PHOTO_HEIGHT = 900;

export const PHOTOS = {
  warehouse_talk: {
    author: "Centre for Ageing Better",
    href: "https://unsplash.com/photos/women-walking-through-warehouse-aisle-ZlOlRnWk8zU",
  },
  two_colleagues: {
    author: "Christina @ wocintechchat.com",
    href: "https://unsplash.com/photos/two-women-taking-to-each-other-while-holding-pens-4PU-OC8sW98",
  },
  packing_line: {
    author: "Arno Senoner",
    href: "https://unsplash.com/photos/a-group-of-men-in-a-factory-oLS6IxceVNs",
  },
  monthly_planner: {
    author: "Eric Rothermel",
    href: "https://unsplash.com/photos/open-monthly-planner-on-wooden-desk-FoKO4DpXamQ",
  },
  full_warehouse: {
    author: "Adrian Sulyok",
    href: "https://www.sulyokimaging.ro",
  },
  sticky_notes: {
    author: "Vitaly Gariev",
    href: "https://unsplash.com/photos/woman-analyzes-sticky-notes-on-glass-jfYazFxTqTQ",
  },
};

/** La ruta publica de una foto del registro. */
export function photo_src(id) {
  return `/photos/${id}.jpg`;
}
