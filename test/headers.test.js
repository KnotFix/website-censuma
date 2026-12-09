import { getPathMatch } from "next/dist/shared/lib/router/utils/path-match";
import { describe, expect, it } from "vitest";

import config from "../next.config.mjs";

// SEG-C6-sitio-sin-encabezados-de-seguridad (auditoria del 2026-12-08). Sin
// estos encabezados una pagina ajena metia el sitio en un iframe y le hacia
// apretar «Aceptar todo» del banner de cookies a alguien que no lo veia.

const ESPERADOS = {
  "Strict-Transport-Security": "max-age=86400",
  "X-Content-Type-Options": "nosniff",
  "X-Frame-Options": "DENY",
  "Content-Security-Policy":
    "frame-ancestors 'none'; base-uri 'self'; object-src 'none'",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "Permissions-Policy": "camera=(), microphone=(), geolocation=()",
};

/**
 * Los encabezados que Next le pone a `ruta`, combinando TODAS las reglas que
 * la matchean en orden (si dos ponen la misma clave, gana la ultima: es lo que
 * hace Next). El matcher es el de Next y no uno escrito aca, para que el test
 * diga lo mismo que el servidor.
 */
async function encabezados_de(ruta) {
  const reglas = await config.headers();
  const resultado = {};
  for (const regla of reglas) {
    const coincide = getPathMatch(regla.source, { removeUnnamedParams: true });
    if (coincide(ruta) === false) continue;
    for (const { key, value } of regla.headers) resultado[key] = value;
  }
  return resultado;
}

describe("encabezados de seguridad del sitio", () => {
  it("no publica el framework", () => {
    expect(config.poweredByHeader).toBe(false);
  });

  it("los seis van en una regla que cubre todo el sitio", async () => {
    const reglas = await config.headers();
    const todo = reglas.find((r) => r.source === "/:path*");
    expect(todo).toBeDefined();
    const puestos = Object.fromEntries(todo.headers.map((h) => [h.key, h.value]));
    expect(puestos).toEqual(ESPERADOS);
  });

  it.each(["/", "/es", "/en/pricing", "/es/docs/roster-format", "/llms.txt"])(
    "%s sale con los seis",
    async (ruta) => {
      expect(await encabezados_de(ruta)).toMatchObject(ESPERADOS);
    },
  );

  it("los clips conservan su cache ademas de los de seguridad", async () => {
    const puestos = await encabezados_de("/clips/demo.mp4");
    expect(puestos).toMatchObject(ESPERADOS);
    expect(puestos["Cache-Control"]).toBe(
      "public, max-age=604800, stale-while-revalidate=86400",
    );
  });

  it("la cache de los clips no se le pone al resto", async () => {
    expect((await encabezados_de("/es"))["Cache-Control"]).toBeUndefined();
  });
});
