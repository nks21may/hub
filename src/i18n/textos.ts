/**
 * Los textos de la sala, en español e inglés (ADR-0008). Ningún texto visible se escribe en un
 * componente: sale de acá. `en` está tipado con las claves de `es`, así que a un idioma no le puede
 * faltar una clave sin que falle `tsc`. La voz es la del encargado del local (PRODUCT.md).
 */

export type Idioma = 'es' | 'en';
export const IDIOMAS: readonly Idioma[] = ['es', 'en'];

const es = {
  'sala.titulo': '{n} máquinas',
  'sala.titulo.una': '1 máquina',
  'sala.bajada': 'Todo lo que está enchufado en nicolasdalessandro.dev. Elegí una y metele.',
  'sala.lista': 'Máquinas',
  'sala.vacia': 'Todavía no hay máquinas. Volvé mañana.',
  'arranque.catalogo': 'Prendiendo las luces…',
  'senal.titulo': 'Se cortó la luz.',
  'senal.detalle': 'Alguien pisó el cable. Probá en un rato.',
  'ficha.entrar': 'Entrar',
  'pie.flechas': 'Flechas:',
  'pie.elegir': 'elegir',
  'pie.enter': 'Enter',
  'pie.jugar': 'jugar',
  'pie.tactil': 'Tocá una y adentro.',
} as const;

export type ClaveDeTexto = keyof typeof es;
export type Textos = Record<ClaveDeTexto, string>;

const en: Textos = {
  'sala.titulo': '{n} machines',
  'sala.titulo.una': '1 machine',
  'sala.bajada': 'Everything plugged in at nicolasdalessandro.dev. Pick one and go.',
  'sala.lista': 'Machines',
  'sala.vacia': 'No machines yet. Come back tomorrow.',
  'arranque.catalogo': 'Turning the lights on…',
  'senal.titulo': 'The power’s out.',
  'senal.detalle': 'Somebody tripped on the cable. Try again soon.',
  'ficha.entrar': 'Enter',
  'pie.flechas': 'Arrows:',
  'pie.elegir': 'pick',
  'pie.enter': 'Enter',
  'pie.jugar': 'play',
  'pie.tactil': 'Tap one and you’re in.',
};

export const TEXTOS: Record<Idioma, Textos> = {es, en};

/** El texto de una clave, con `{nombre}` reemplazado por su valor. */
export function texto(
  idioma: Idioma,
  clave: ClaveDeTexto,
  valores: Record<string, string | number> = {},
): string {
  return TEXTOS[idioma][clave].replace(/\{(\w+)\}/g, (marca, nombre: string) =>
    nombre in valores ? String(valores[nombre]) : marca,
  );
}

/**
 * El primer idioma de las preferencias del navegador que la sala conoce. Si no conoce ninguno,
 * inglés; si el navegador no dice nada, español.
 */
export function idiomaPreferido(preferencias: readonly string[]): Idioma {
  if (preferencias.length === 0) return 'es';
  for (const preferencia of preferencias) {
    const base = preferencia.toLowerCase().split('-')[0];
    const idioma = IDIOMAS.find((conocido) => conocido === base);
    if (idioma) return idioma;
  }
  return 'en';
}
