/**
 * El arbol de la documentacion. FUENTE UNICA del orden.
 *
 * De aca salen tres cosas y por eso no puede haber una segunda lista: el
 * sidebar, el `generateStaticParams` de la ruta catch-all, y el anterior/
 * siguiente del pie de cada pagina.
 *
 * **Un .mdx que no esta aca no existe**: no se rutea (con `dynamicParams =
 * false` responde 404) y no se linkea desde ningun lado. Es a proposito —
 * el orden de lectura es una decision, no el resultado de un `readdir`.
 *
 * **Los slugs van en INGLES en los dos idiomas.** Es la regla del proyecto
 * (la interfaz se traduce, los identificadores no) y ademas es lo que deja
 * funcionar a `swap_locale_in_path` sin tocarlo: /es/docs/org-tree y
 * /en/docs/org-tree son la misma ruta con otro idioma. Con slugs traducidos,
 * cambiar de idioma parado en una doc daria 404.
 *
 * El titulo vive ACA y no en el .mdx: el sidebar tiene que poder dibujar el
 * arbol entero sin abrir cuarenta archivos. El `.mdx` igual exporta su `meta`
 * para el <title> y la metadescripcion de esa pagina.
 *
 * **El `id` del grupo es una URL, no un adorno.** Es el ancla de su seccion en
 * `/docs` y el destino de ese escalon en la miga de pan de cada pagina. Para
 * Google, un `ListItem` sin `item` es error critico: lo reporto Search Console
 * el 2026-09-17 sobre «Interpretar» y «Para tu gente», que hasta entonces
 * eran escalones sin adonde apuntar. Va en ingles y no se traduce, por la
 * misma regla que los slugs: es un identificador, y ademas tiene que
 * sobrevivir al cambio de idioma parado en la misma pagina.
 *
 * **`published` y `updated` viven ACA y no en el `meta` del .mdx** por una
 * razon concreta: `sitemap.js` las necesita para el `lastmod` y no puede
 * compilar veintiun .mdx para leer dos fechas (ver el comentario de arriba de
 * ese archivo). De paso son una sola fecha por pagina y no una por idioma, que
 * es lo correcto: el español y el ingles son la MISMA pagina traducida, y
 * declarar que la version inglesa se actualizo tres dias despues seria decir
 * que son dos documentos distintos.
 *
 * Se sembraron el 2026-09-17 desde el historial de git de cada archivo
 * (primer commit y ultimo commit), y de ahi en adelante se mantienen a mano:
 * el dia que se reescribe una doc se le mueve el `updated`. Una fecha vieja es
 * peor que ninguna, asi que si se edita el contenido sin tocarla, mejor
 * borrarla. Salen en el JSON-LD (`datePublished`/`dateModified`), en el
 * `og:modified_time` y en el `lastmod` del sitemap: los tres campos con los
 * que un buscador decide cada cuanto vuelve a pasar.
 *
 * El 2026-11-25 se reescribieron las 21 paginas de una vez (redaccion mas
 * clara y sin raya larga, ver `docs/documentation.md`), y por eso ese dia
 * todas comparten el mismo `updated`.
 */
export const DOCS_NAV = [
  {
    // **Empezar va antes que Conceptos y Conceptos antes que Guias.** No es
    // alfabetico ni por importancia: es el recorrido. Poner las guias de clic
    // primero es el error clasico de un sitio de docs — la persona hace los
    // clics, no entiende el resultado, y escribe al formulario de soporte.
    id: "getting-started",
    title: { es: "Empezar", en: "Getting started" },
    items: [
      {
        slug: "what-is-censuma",
        title: { es: "Qué es Censuma", en: "What Censuma is" },
        published: "2026-09-11",
        updated: "2026-12-13",
      },
      {
        slug: "first-study",
        title: {
          es: "Tu primer estudio",
          en: "Your first study",
        },
        published: "2026-08-17",
        updated: "2026-11-25",
      },
      {
        slug: "kiosk",
        title: {
          es: "Aplicar la encuesta: el kiosco",
          en: "Running the survey: the kiosk",
        },
        published: "2026-08-17",
        updated: "2026-12-07",
      },
      {
        slug: "roles",
        title: { es: "Roles y permisos", en: "Roles and permissions" },
        published: "2026-08-17",
        // 2026-12-01: el gerente escribe los planes de accion de su rama.
        // 2026-12-08: consolidar estudios es de titular y administrador.
        updated: "2026-12-14",
      },
    ],
  },
  {
    id: "concepts",
    title: { es: "Conceptos", en: "Concepts" },
    items: [
      {
        slug: "org-tree",
        title: { es: "El árbol organizacional", en: "The org tree" },
        published: "2026-08-17",
        updated: "2026-12-13",
      },
      {
        slug: "questionnaires",
        title: {
          es: "Boletas y herencia",
          en: "Questionnaires and inheritance",
        },
        published: "2026-08-17",
        updated: "2026-12-13",
      },
      {
        slug: "models",
        title: { es: "Modelos teóricos", en: "Theoretical models" },
        published: "2026-08-17",
        updated: "2026-12-07",
      },
      {
        slug: "study-lifecycle",
        title: { es: "Los estados de un estudio", en: "A study's states" },
        published: "2026-08-17",
        updated: "2026-11-25",
      },
      {
        slug: "indices",
        title: { es: "Satisfacción y Clima", en: "Satisfaction and Climate" },
        published: "2026-08-17",
        updated: "2026-11-25",
      },
      {
        slug: "anonymity",
        title: { es: "Anonimato y N mínimo", en: "Anonymity and minimum N" },
        published: "2026-08-17",
        // 2026-12-18: habla del estudio ANONIMO y remite a "study-types".
        updated: "2026-12-18",
      },
      {
        // SIN PUBLICAR (escrita el 2026-12-18). Sale el dia que el estudio
        // confidencial se prenda para todas las cuentas, junto con los legales
        // nuevos. Ese dia se mueven las fechas de todas las paginas de esta
        // rama, sale el changelog y la app enlaza esta pagina desde la pregunta
        // `tipo_estudio` de Ayuda. Afirma lo de `confidencial.json`,
        // `estudios/tipos.py` y `services/mixto.py` del producto.
        slug: "study-types",
        title: { es: "Anónimo o confidencial", en: "Anonymous or confidential" },
        published: "2026-12-18",
        updated: "2026-12-18",
      },
      {
        slug: "targets",
        title: { es: "Metas de mejora", en: "Improvement targets" },
        published: "2026-08-17",
        updated: "2026-11-25",
      },
    ],
  },
  {
    id: "interpreting",
    title: { es: "Interpretar", en: "Interpreting" },
    items: [
      {
        slug: "reading-results",
        title: { es: "Cómo leer un resultado", en: "Reading a result" },
        published: "2026-08-17",
        // 2026-12-01: el cierre remite a "Planes de accion".
        updated: "2026-12-01",
      },
      {
        slug: "segments",
        title: { es: "Segmentos", en: "Segments" },
        published: "2026-08-17",
        updated: "2026-12-15",
      },
      {
        slug: "history",
        title: { es: "La serie histórica", en: "The historical series" },
        published: "2026-08-17",
        // 2026-12-08: el consolidado en la serie, sin contar doble.
        updated: "2026-12-13",
      },
      {
        // Va despues de "history" porque un consolidado es, sobre todo, una
        // forma de leer junto lo que se midio por separado, y su efecto en la
        // serie es lo primero que hay que entender.
        //
        // Lo que afirma sale de `estudios/cierre/consolidar.py`,
        // `services/consolidado.py` y `paginas/consolidar.tsx` del producto, y
        // de `estudios.consolidar` en sus catalogos (etiquetas de pantalla). En
        // produccion desde el 2026-12-05 (merge ce0331f); la pagina llego tarde.
        slug: "consolidated-studies",
        title: { es: "Consolidar estudios", en: "Consolidating studies" },
        published: "2026-12-08",
        updated: "2026-12-13",
      },
    ],
  },
  {
    // Lo que viene DESPUES de leer un resultado, y por eso va justo despues de
    // "Interpretar". Es un grupo propio y no una pagina mas de Interpretar
    // porque no explica como leer nada: explica que hacer con lo leido.
    //
    // Lo que afirma "action-plans" sale de `apps/planes` del producto (reglas
    // del backend) y de `planes.json` (etiquetas de pantalla). El resumen
    // semanal por correo NO se documenta a proposito: el comando existe, pero
    // su cron no esta programado en produccion (2026-12-01). Se agrega el dia
    // que corra de verdad.
    id: "taking-action",
    title: { es: "Actuar", en: "Taking action" },
    items: [
      {
        slug: "action-plans",
        title: { es: "Planes de acción", en: "Action plans" },
        published: "2026-12-01",
        updated: "2026-12-02",
      },
      {
        // Va en "Actuar" porque un pulso se manda DESPUES de un estudio, para ver
        // si lo que se hizo con su resultado esta cambiando algo.
        //
        // Lo que afirma sale de `apps/pulsos` del producto (minimo 5, espera de
        // cuatro semanas por persona, cierre solo a los 27 dias, area de menos de
        // 10 respuestas que se oculta un pulso, 5 puntos y 2 personas para decir
        // "subio") y de `pulsos.json` (etiquetas). La FAQ de `/ayuda` la enlaza.
        slug: "pulses",
        title: { es: "Pulsos", en: "Pulses" },
        published: "2026-12-14",
        updated: "2026-12-14",
      },
    ],
  },
  {
    // Material que el CLIENTE le reenvia a SUS empleados, no documentacion
    // del producto. Va en el sitio igual porque es lo que un comprador lee
    // antes de comprar: le resuelve el problema que viene despues de la compra.
    id: "for-your-people",
    title: { es: "Para tu gente", en: "For your people" },
    items: [
      {
        slug: "announcing",
        title: { es: "Cómo comunicar la encuesta", en: "Announcing the survey" },
        published: "2026-08-17",
        updated: "2026-12-01",
      },
      {
        slug: "employee-anonymity",
        title: {
          es: "Qué decirles sobre el anonimato",
          en: "What to tell them about anonymity",
        },
        published: "2026-08-17",
        // 2026-12-18: remite a la certificacion de anonimato.
        updated: "2026-12-18",
      },
      {
        // SIN PUBLICAR (escrita el 2026-12-18, antes de que la funcion llegue a
        // produccion). No se pushea a `main` hasta que la API de produccion sirva
        // el certificado: el sitio no describe lo que el cliente no tiene. El dia
        // que se publique, `published` y `updated` pasan a ESA fecha, tambien el
        // `updated` de "employee-anonymity" y "glossary", y sale la entrada del
        // changelog.
        //
        // Va en "Para tu gente" porque el documento existe para mostrarselo a los
        // empleados o a quien lo pida, igual que las dos paginas de arriba.
        //
        // Lo que afirma sale de `estudios/services/certificado.py` (cuando no se
        // puede emitir), `estudios/reportes/certificado.py` (que dice el PDF),
        // `estudios/views/certificado.py` (quien lo emite y la verificacion
        // publica) y `certificado.json` (etiquetas de pantalla) del producto.
        // Habla SOLO del anonimo: el certificado de confidencialidad se suma
        // cuando el estudio confidencial se le prenda a los clientes.
        //
        // El slug es `study-certificate` y no `anonymity-certificate` para que
        // sobreviva a ese dia sin renombrarse.
        slug: "study-certificate",
        title: {
          es: "Certificación de anonimato",
          en: "Certification of anonymity",
        },
        published: "2026-12-18",
        updated: "2026-12-18",
      },
    ],
  },
  {
    // Administracion, no producto. Va casi al final porque nadie la lee para
    // aprender a usar Censuma: se llega cuando hay que pagar, cuando la nomina
    // crece, o cuando el area de compras pregunta.
    id: "account",
    title: { es: "Cuenta", en: "Account" },
    items: [
      {
        slug: "account-and-plan",
        title: { es: "Cuenta y plan", en: "Account and plan" },
        published: "2026-08-17",
        updated: "2026-12-14",
      },
      {
        // La pagina de CONFIANZA: no la lee el usuario del producto sino el
        // area de seguridad, TI o legal que tiene que aprobar la herramienta
        // antes de que la compren. Por eso va en "Cuenta" y no en "Conceptos":
        // se lee en el mismo momento que "Cuenta y plan", no para aprender a
        // usar Censuma.
        //
        // Estuvo escrita en los dos idiomas y FUERA de esta lista hasta el
        // 2026-08-18, sin rutear (`dynamicParams = false` responde 404) y sin
        // enlazar, porque le faltaba "Continuidad y respaldos", y una pagina de
        // seguridad sin respuesta sobre respaldos es la que no conviene
        // publicar a medias. Ese es el fallo silencioso de este manifiesto: lo
        // que no se anota no existe y nadie se entera. Hoy esa clase de huerfano
        // la caza `test/content_parity.test.js`.
        slug: "security-and-data",
        title: { es: "Seguridad y datos", en: "Security and data" },
        // El archivo es del 17, pero la pagina no existio hasta el 18: es el
        // dia que entro a esta lista y empezo a rutear. Eso es `published`.
        published: "2026-08-18",
        // 2026-10-01: dejo de decir que el sitio no usa medicion (entro GTM con
        // consentimiento) y remite a la politica de privacidad.
        // 2026-11-05: Meta (WhatsApp) y Anthropic (asistente de importacion) en
        // el resumen de proveedores.
        updated: "2026-11-25",
      },
      {
        // La lee el area de TI DEL CLIENTE, como "Seguridad y datos", y por eso
        // va a su lado. RRHH se la reenvia antes de mandar las invitaciones:
        // la app la enlaza desde la pestaña «Encuestas» del estudio
        // (`Front-End/src/components/estudios/tab-encuestas.tsx`), asi que el
        // slug es un acoplamiento entre repos, como los de la FAQ.
        //
        // Lo que afirma sale del codigo del producto y del DNS: remitente
        // (`DEFAULT_FROM_EMAIL` de produccion), asunto (`correo_mensaje._ASUNTO`),
        // Reply-To (`correo_de_consultas`), el maximo por persona
        // (`reclamos.MAX_MENSAJES_POR_PERSONA` y `ESPERA_REENVIO`) y que abrir
        // el enlace no consume el token (solo el POST lo canjea). Si cambia el
        // remitente o se pasa a un subdominio, esta pagina cambia el mismo dia.
        slug: "email-delivery",
        title: {
          es: "Que la invitación llegue",
          en: "Getting invitations delivered",
        },
        published: "2026-12-01",
        updated: "2026-12-07",
      },
    ],
  },
  {
    // No se LEE, se CONSULTA. Por eso va ultima: nadie la recorre de arriba
    // abajo, se llega por busqueda o por un enlace de otra pagina.
    id: "reference",
    title: { es: "Referencia", en: "Reference" },
    items: [
      {
        slug: "glossary",
        title: { es: "Glosario", en: "Glossary" },
        published: "2026-08-17",
        // 2026-12-01: "Plan de accion" y el gerente que escribe sus planes.
        // 2026-12-08: "Consolidado".
        // 2026-12-18: "Certificacion de anonimato".
        updated: "2026-12-18",
      },
      {
        slug: "roster-format",
        title: { es: "El Excel de la nómina", en: "The roster spreadsheet" },
        published: "2026-08-17",
        // 2026-11-05: el asistente de importacion, los cuatro pasos y la casilla
        // de desactivar en vez de los modos Agregar y Sincronizar.
        updated: "2026-12-13",
      },
      {
        slug: "question-types",
        title: { es: "Tipos de pregunta", en: "Question types" },
        published: "2026-08-17",
        updated: "2026-11-25",
      },
    ],
  },
];

/**
 * `DOCS_NAV` aplanado al orden de lectura: la lista con la que se arman el
 * `generateStaticParams` y los vecinos de cada pagina.
 */
export function flatten_nav() {
  return DOCS_NAV.flatMap((group) =>
    group.items.map((entry) => ({
      ...entry,
      group_title: group.title,
      group_id: group.id,
    })),
  );
}

/** Los vecinos de una pagina en el recorrido plano. `null` en las puntas. */
export function neighbours_of(slug) {
  const flat = flatten_nav();
  const index = flat.findIndex((entry) => entry.slug === slug);

  if (index === -1) return { prev_doc: null, next_doc: null };

  return {
    prev_doc: flat[index - 1] ?? null,
    next_doc: flat[index + 1] ?? null,
  };
}
