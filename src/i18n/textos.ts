/**
 * Los textos de la placa, en español e inglés (ADR-0008). Ningún texto visible se escribe en un
 * componente: sale de acá. `en` está tipado con las claves de `es`, así que a un idioma no le puede
 * faltar una clave sin que falle `tsc`. La voz es la del encargado del bar (PRODUCT.md).
 */

export type Idioma = 'es' | 'en';
export const IDIOMAS: readonly Idioma[] = ['es', 'en'];

const es = {
  'placa.titulo': '{n} EN 1',
  'placa.lista': 'Juegos',
  'placa.vacia': 'TODAVÍA NO HAY JUEGOS. VOLVÉ MAÑANA.',
  'arranque.placa': 'PLACA MULTIJUEGO V1.0',
  'arranque.ram': 'CHEQUEO DE RAM ....... OK',
  'arranque.catalogo': 'LEYENDO EL CATÁLOGO ...',
  'senal.titulo': 'SIN SEÑAL',
  'senal.detalle': 'ALGUIEN PISÓ EL CABLE. PROBÁ EN UN RATO.',
  'pie.flechas': 'Flechas arriba y abajo:',
  'pie.elegir': 'ELEGIR',
  'pie.enter': 'ENTER',
  'pie.jugar': 'JUGAR',
  'pie.tactil': 'TOCÁ UN JUEGO Y ADENTRO',

  // La galería del prototipo del mundo para caminar (.impeccable/surfaces/mundo-html.md).
  'galeria.nombre': 'GALERÍA D’ALESSANDRO',
  'galeria.locales': '{n} LOCALES ABIERTOS',
  'galeria.locales.uno': 'UN LOCAL ABIERTO',
  'galeria.locales.cero': 'TODOS LOS LOCALES SE ALQUILAN',
  'galeria.directorio': 'Directorio',
  'galeria.bienvenida': 'Todo lo que corre en nicolasdalessandro.dev, un local por proyecto.',
  'galeria.local': 'LOCAL',
  'galeria.alquila': 'SE ALQUILA',
  'galeria.alquila.detalle': 'ideal proyecto nuevo',
  'galeria.aca': 'ESTÁS ACÁ',
  'galeria.abriendo': 'LEVANTANDO LAS PERSIANAS…',
  'galeria.sin-luz': 'SE CORTÓ LA LUZ',
  'galeria.sin-luz.detalle': 'Ya la están arreglando. Volvé en un rato.',
  'galeria.cartel.bhop': 'PROHIBIDO HACER BHOP EN LA ESCALERA',
  'galeria.cartel.bano': 'BAÑO: PEDÍ LA LLAVE EN EL KIOSCO',
  'galeria.cartel.ascensor': 'NADA DE BHOP EN EL ASCENSOR',
  'galeria.cartel.traba': 'SI SE TRABA, GOLPEÁ FUERTE',
  'galeria.kiosco': 'KIOSCO',
  'galeria.horario': 'ABIERTA LAS 24 HS',
  'galeria.calle': '9 DE JULIO',
  'galeria.cartel.firma': 'la administración',
  'galeria.captura': 'captura de prueba',
  'galeria.ayuda.flechas': 'Flechas izquierda y derecha:',
  'galeria.ayuda.caminar': 'caminar',
  'galeria.ayuda.pisos': 'Flechas arriba y abajo:',
  'galeria.ayuda.piso': 'cambiar de piso',
  'galeria.ayuda.enter': 'ENTER',
  'galeria.ayuda.entrar': 'entrar',
  'galeria.ayuda.numero': '1–9',
  'galeria.ayuda.directo': 'directo al local',
  'galeria.ayuda.tactil': 'Tocá una vidriera y entrás. Tocá el piso y caminás.',
} as const;

export type ClaveDeTexto = keyof typeof es;
export type Textos = Record<ClaveDeTexto, string>;

const en: Textos = {
  'placa.titulo': '{n} IN 1',
  'placa.lista': 'Games',
  'placa.vacia': 'NO GAMES YET. COME BACK TOMORROW.',
  'arranque.placa': 'MULTIGAME BOARD V1.0',
  'arranque.ram': 'RAM CHECK ............ OK',
  'arranque.catalogo': 'READING THE CATALOG ...',
  'senal.titulo': 'NO SIGNAL',
  'senal.detalle': 'SOMEBODY TRIPPED ON THE CABLE. TRY AGAIN SOON.',
  'pie.flechas': 'Up and down arrows:',
  'pie.elegir': 'SELECT',
  'pie.enter': 'ENTER',
  'pie.jugar': 'PLAY',
  'pie.tactil': 'TAP A GAME AND YOU’RE IN',

  'galeria.nombre': 'GALERÍA D’ALESSANDRO',
  'galeria.locales': '{n} SHOPS OPEN',
  'galeria.locales.uno': 'ONE SHOP OPEN',
  'galeria.locales.cero': 'EVERY SHOP IS FOR RENT',
  'galeria.directorio': 'Directory',
  'galeria.bienvenida': 'Everything running on nicolasdalessandro.dev, one shop per project.',
  'galeria.local': 'SHOP',
  'galeria.alquila': 'FOR RENT',
  'galeria.alquila.detalle': 'perfect for a new project',
  'galeria.aca': 'YOU ARE HERE',
  'galeria.abriendo': 'ROLLING UP THE SHUTTERS…',
  'galeria.sin-luz': 'POWER’S OUT',
  'galeria.sin-luz.detalle': 'Someone’s on it. Come back in a bit.',
  'galeria.cartel.bhop': 'NO BHOPPING ON THE ESCALATOR',
  'galeria.cartel.bano': 'RESTROOM: ASK FOR THE KEY AT THE KIOSK',
  'galeria.cartel.ascensor': 'NO BHOPPING IN THE ELEVATOR',
  'galeria.cartel.traba': 'IF IT GETS STUCK, KNOCK HARD',
  'galeria.kiosco': 'KIOSK',
  'galeria.horario': 'OPEN 24 HOURS',
  'galeria.calle': '9 DE JULIO',
  'galeria.cartel.firma': 'the management',
  'galeria.captura': 'test capture',
  'galeria.ayuda.flechas': 'Left and right arrows:',
  'galeria.ayuda.caminar': 'walk',
  'galeria.ayuda.pisos': 'Up and down arrows:',
  'galeria.ayuda.piso': 'change floor',
  'galeria.ayuda.enter': 'ENTER',
  'galeria.ayuda.entrar': 'go in',
  'galeria.ayuda.numero': '1–9',
  'galeria.ayuda.directo': 'straight to the shop',
  'galeria.ayuda.tactil': 'Tap a window to go in. Tap the floor to walk.',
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
 * El primer idioma de las preferencias del navegador que la placa conoce. Si no conoce ninguno,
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
