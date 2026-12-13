import Image from "next/image";

import { PHOTOS, PHOTO_HEIGHT, PHOTO_WIDTH, photo_src } from "@/content/resources/photos";
import { cn } from "@/lib/utils";

/**
 * Una foto de un articulo de recursos, con el credito al pie.
 *
 * Se usa en los .mdx sin importarla, como `<Shot>`: `<Photo id="..." alt="..." />`.
 * El `id` es el de `content/resources/photos.js`; uno que no existe rompe el
 * build, que es lo que se quiere: una foto sin credito no se publica.
 *
 * `cover` es la portada: se pide de una vez y con prioridad porque es lo primero
 * que se ve (la candidata a LCP). Las del cuerpo esperan a que se llegue a ellas.
 */
export function Photo({ id, alt, cover = false, class_name }) {
  const photo = PHOTOS[id];
  if (!photo) throw new Error(`Foto sin registrar en content/resources/photos.js: ${id}`);

  return (
    <figure className={cn("mt-8", class_name)}>
      <Image
        src={photo_src(id)}
        alt={alt}
        width={PHOTO_WIDTH}
        height={PHOTO_HEIGHT}
        // El articulo mide `max-w-3xl` (768px); en movil, el ancho util.
        sizes="(min-width: 816px) 768px, 100vw"
        loading={cover ? "eager" : "lazy"}
        fetchPriority={cover ? "high" : undefined}
        className="h-auto w-full rounded-xl border border-border bg-panel"
      />
      <figcaption className="mt-2 text-xs text-muted-foreground">
        <a
          href={photo.href}
          target="_blank"
          rel="noreferrer noopener"
          className="transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          {photo.author}
        </a>
        {" / Unsplash"}
      </figcaption>
    </figure>
  );
}
