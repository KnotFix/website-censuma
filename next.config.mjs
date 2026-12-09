import createMDX from "@next/mdx";

/** @type {import('next').NextConfig} */
const nextConfig = {
  // `standalone`: el build deja en `.next/standalone` un `server.js` con el
  // recorte de `node_modules` que el servidor usa de verdad. Es lo que copia el
  // `Dockerfile` en su imagen final, que asi no lleva `npm` ni el arbol entero
  // de dependencias. Sin esto, la imagen pesaria lo que pesa `node_modules`.
  output: "standalone",
  reactCompiler: true,
  // Sin `X-Powered-By: Next.js`: no le regalamos a un escaner que framework
  // corre aca (SEG-C6-sitio-sin-encabezados-de-seguridad).
  poweredByHeader: false,
  // **Aca vivia `images.remotePatterns`** con `i.ytimg.com`, la miniatura del
  // video del hero. El video se retiro y el sitio no tiene host externo de
  // imagenes: next/image responde 400 a cualquier URL remota, y es lo que se
  // quiere.

  // **Los clips se cachean una semana.** Por defecto `public/` sale con
  // `max-age=0` y cada visita repetida revalida los videos. No es `immutable`
  // porque los nombres no llevan hash: una regrabacion se publica con el mismo
  // nombre, y una semana (mas un dia sirviendo la vieja mientras revalida) es
  // lo mas que alguien puede quedar viendo la anterior.
  // **`www` servia el sitio ENTERO con 200.** Las dos versiones responden
  // porque el hosting rutea los dos nombres al mismo contenedor, y aunque cada
  // pagina se auto-canonicaliza al dominio sin `www` (todas las URLs salen de
  // `site_config.domain`), para un buscador siguen siendo dos hosts que hay que
  // rastrear: gasta el doble de rastreo en el mismo contenido y llena Search
  // Console de «pagina alternativa con canonica adecuada». El 308 lo resuelve
  // antes de que se sirva nada.
  //
  // El host va escrito y no deducido a proposito: asi el redirect existe SOLO
  // para el dominio de produccion y no toca staging, que corre en otro nombre.
  async redirects() {
    return [
      {
        source: "/:path*",
        has: [{ type: "host", value: "www.censuma.com" }],
        destination: "https://censuma.com/:path*",
        permanent: true,
      },
      // **Los nombres que la gente y los asistentes adivinan para precios.** La
      // pagina vive solo en `/[lang]/pricing`, y quien no sigue el enlace del
      // menu prueba `/precios` o `/planes`: daban 404, y un asistente de IA
      // concluia que la pagina de planes no existia o tenia error.
      // Con idioma en la URL se respeta; sin el, manda el idioma de la palabra.
      // Estos corren ANTES que `proxy.js`, asi que es un solo salto.
      {
        source: "/:lang(es|en)/:alias(precios|precio|planes|tarifas|plans|prices)",
        destination: "/:lang/pricing",
        permanent: true,
      },
      {
        source: "/:alias(precios|precio|planes|tarifas)",
        destination: "/es/pricing",
        permanent: true,
      },
      {
        source: "/:alias(plans|prices)",
        destination: "/en/pricing",
        permanent: true,
      },
    ];
  },

  // **Encabezados de seguridad en TODO el sitio** (SEG-C6-sitio-sin-encabezados-
  // de-seguridad, auditoria del 2026-12-08). El sitio escribe en `.censuma.com`
  // las cookies de consentimiento y de UTM que la app lee para decidir que se
  // le informa a Google y a Meta: sin `frame-ancestors`, una pagina ajena metia
  // el sitio en un iframe invisible y le hacia apretar «Aceptar todo» a alguien
  // que no lo vio (clickjacking). Son los mismos de la app
  // (`Proyecto/Front-End/seguridad-headers.conf`):
  // - HSTS arranca en UN DIA, como la app: si el HTTPS fallara, quien ya lo
  //   recibio no podria entrar hasta que venza. Confirmado que todo anda, se
  //   sube a `max-age=31536000` (365 dias). Sin `includeSubDomains` ni `preload`
  //   hasta revisar que todos los subdominios tienen HTTPS.
  // - Nadie enmarca el sitio (`DENY` + `frame-ancestors 'none'`). El `<iframe>`
  //   de GTM del `<noscript>` (`tag_manager.jsx`) es un HIJO, no un ancestro: no
  //   lo afecta. El sitio no se enmarca a si mismo.
  // - `Permissions-Policy` apaga camara, microfono y ubicacion: el sitio no usa
  //   ninguna.
  // El CSP lleva solo esas tres directivas a proposito: uno completo (scripts,
  // conexiones) tendria que listar todo lo que corre por GTM, que se cambia
  // desde el panel de GTM sin tocar este repo.
  //
  // ⚠️ Next COMBINA las reglas: a `/clips/...` le tocan estas Y su
  // `Cache-Control` de abajo (claves distintas, no se pisan). Si dos reglas
  // pusieran la MISMA clave, gana la ultima. Red: `test/headers.test.js`.
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "Strict-Transport-Security", value: "max-age=86400" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          {
            key: "Content-Security-Policy",
            value: "frame-ancestors 'none'; base-uri 'self'; object-src 'none'",
          },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=()",
          },
        ],
      },
      {
        source: "/clips/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=604800, stale-while-revalidate=86400",
          },
        ],
      },
    ];
  },
};

// `pageExtensions` NO se toca a proposito. Agregarle "mdx" convierte en RUTA a
// cualquier .mdx que caiga dentro de `app/`, y las docs no se rutean asi: viven
// en `src/content/docs/` y las carga la ruta catch-all con un import dinamico.
// El loader de .mdx lo instala `createMDX` de todos modos, que es lo unico que
// hace falta para importarlos.
const withMDX = createMDX({
  options: {
    // Los plugins van como STRINGS y no como imports: Turbopack no puede
    // serializar una referencia a funcion para pasarsela a Rust. Con la
    // sintaxis vieja (`[remarkGfm]`) compila en dev y falla al construir.
    remarkPlugins: ["remark-gfm"],
    // rehype-slug le pone id a cada encabezado. Es lo que hace que las anclas
    // funcionen y lo que el indice de la pagina (`DocsToc`) apunta: los ids se
    // recalculan con el MISMO algoritmo en `lib/docs.js` — ver ahi.
    rehypePlugins: ["rehype-slug"],
  },
});

export default withMDX(nextConfig);
