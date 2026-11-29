import type {Punto} from './puntero.ts';

/**
 * A qué distancia está una mota (ADR-0020): la mayoría lejos, finas y tenues; algunas en el medio; y
 * muy pocas cerca, grandes y desenfocadas.
 */
export type Plano = 'lejano' | 'medio' | 'cercano';

/** Una mota del polvo del cielo. `energia` va de 0 (apagada) a 1 (recién encendida por el mouse). */
export interface Particula {
  x: number;
  y: number;
  tam: number;
  /** Cuánto se ve apagada: casi nada, salvo las estrellas brillantes. */
  base: number;
  energia: number;
  fase: number;
  plano: Plano;
  /** Una estrella brillante, con núcleo y halo. */
  brillante: boolean;
  /** Una de las brillantes que además lleva picos de difracción finos, como en una foto. */
  destello: boolean;
  /** El tinte frío: 0 es el hielo de `--particula`, 1 el blanco y 2 el lavanda. */
  tinte: number;
}

/** La distancia entre motas, en píxeles: una por celda de esta medida, corrida al azar adentro. */
const SEPARACION = 28;
/** Qué parte de las celdas lleva mota: el resto queda vacío, para que no se lea como una grilla. */
const OCUPACION = 0.62;
/** Qué parte de las motas va en el plano cercano y en el medio; el resto, lejos. */
const CERCANAS = 0.018;
const MEDIAS = 0.25;
/** Qué parte de las motas lejanas y medias es una estrella brillante, y de ellas cuáles llevan destello. */
const BRILLANTES = 0.018;
const DESTELLOS = 0.25;
/** Hasta dónde llega el mouse, en píxeles. */
export const RADIO = 190;
/** Cuánto tarda una mota en perder dos tercios de su luz: la estela. */
const TAU_APAGADO = 1.2;
/** Cuánto corre el mouse a una mota que tiene encima, en píxeles. */
const FUERZA = 8;
/** Hacia dónde deriva el polvo: abajo a la izquierda, a 35° de la horizontal (ADR-0013). */
const ANGULO_DERIVA = (35 * Math.PI) / 180;
/** A cuántos píxeles por segundo deriva una mota de tamaño medio. */
const VELOCIDAD = 16;
/** Cuánto sale una mota por un borde antes de entrar por el opuesto: así no aparece de golpe. */
const MARGEN = 4;
/**
 * Dónde está la fuente de luz del cielo, en fracciones de la ventana: arriba a la derecha y un poco
 * afuera (ADR-0020). Es la misma que dibuja el CSS.
 */
const FUENTE = {x: 1.04, y: -0.1};
/** Hasta dónde llega la luz, en fracciones de la diagonal de la ventana. */
const ALCANCE = 0.62;
/** Cuánto se ve una mota apagada en lo oscuro, comparada con la misma junto a la luz. */
const PISO = 0.45;

/**
 * Cuánta luz del cielo llega a un punto de la ventana: casi 1 arriba a la derecha, junto a la fuente,
 * y cae suave hacia abajo a la izquierda, sin llegar a cero.
 */
export function iluminacion(x: number, y: number, ancho: number, alto: number): number {
  if (ancho <= 0 || alto <= 0) return 1;
  const distancia = Math.hypot(x - FUENTE.x * ancho, y - FUENTE.y * alto) / Math.hypot(ancho, alto);
  return Math.exp(-((distancia / ALCANCE) ** 2));
}

/**
 * Cuánto se ve una mota: apagada, según la luz que le llega (y su titilar); encendida por el mouse,
 * igual en cualquier lado.
 */
export function alfa(p: Particula, luz: number, titilo = 1): number {
  return Math.min(1, p.base * titilo * (PISO + (1 - PISO) * luz) + p.energia);
}

/** Un azar con semilla (mulberry32): el mismo cielo en cada visita. */
export function azarConSemilla(semilla: number): () => number {
  let estado = semilla >>> 0;
  return () => {
    estado = (estado + 0x6d2b79f5) >>> 0;
    let t = estado;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Elige el plano de una mota: muy pocas cerca, un cuarto en el medio y el resto lejos. */
function plano(tirada: number): Plano {
  if (tirada < CERCANAS) return 'cercano';
  if (tirada < CERCANAS + MEDIAS) return 'medio';
  return 'lejano';
}

/** El tamaño de cada plano, en radios de píxel: no se pisan, así cada plano es más grande que el anterior. */
const TAMANOS: Record<Plano, [number, number]> = {
  lejano: [0.4, 0.75],
  medio: [0.8, 1.3],
  cercano: [3, 6],
};
/** Cuánto se ve apagada una mota común de cada plano; las cercanas, desenfocadas, apenas. */
const BASES: Record<Plano, [number, number]> = {
  lejano: [0.08, 0.22],
  medio: [0.16, 0.32],
  cercano: [0.08, 0.16],
};

/** Un número entre los dos de un rango. */
function entre([desde, hasta]: [number, number], azar: () => number): number {
  return desde + azar() * (hasta - desde);
}

/** El tinte de una mota: las brillantes, casi siempre blancas; el resto, sobre todo hielo. */
function tinte(brillante: boolean, tirada: number): number {
  if (brillante) return tirada < 0.7 ? 1 : tirada < 0.85 ? 0 : 2;
  return tirada < 0.6 ? 0 : tirada < 0.82 ? 1 : 2;
}

/**
 * Siembra el polvo en una ventana: una mota en la mayoría de las celdas, corrida al azar, en uno de
 * los tres planos y con su tinte; algunas son estrellas brillantes y unas pocas de ellas, destellos.
 */
export function sembrar(ancho: number, alto: number, azar: () => number): Particula[] {
  if (ancho <= 0 || alto <= 0) return [];
  const particulas: Particula[] = [];
  for (let celdaY = 0; celdaY < alto; celdaY += SEPARACION) {
    for (let celdaX = 0; celdaX < ancho; celdaX += SEPARACION) {
      if (azar() > OCUPACION) continue;
      const donde = plano(azar());
      const brillante = donde !== 'cercano' && azar() < BRILLANTES;
      const destello = brillante && azar() < DESTELLOS;
      particulas.push({
        x: Math.min(celdaX + azar() * SEPARACION, ancho),
        y: Math.min(celdaY + azar() * SEPARACION, alto),
        tam: entre(TAMANOS[donde], azar),
        base: brillante ? entre([0.75, 1], azar) : entre(BASES[donde], azar),
        energia: 0,
        fase: azar() * Math.PI * 2,
        plano: donde,
        brillante,
        destello,
        tinte: tinte(brillante, azar()),
      });
    }
  }
  return particulas;
}

/**
 * Enciende las motas cerca del mouse, más cuanto más cerca. `intensidad` es cuánto se movió el mouse
 * (de 0 a 1): quieto no enciende nada, y así queda una estela por donde pasó. Las cercanas no se
 * encienden: están fuera de foco.
 */
export function encender(
  particulas: Particula[],
  cursor: Punto,
  intensidad: number,
  radio = RADIO,
): void {
  if (intensidad <= 0) return;
  for (const p of particulas) {
    if (p.plano === 'cercano') continue;
    const distancia = Math.hypot(p.x - cursor.x, p.y - cursor.y);
    if (distancia >= radio) continue;
    const cercania = 1 - distancia / radio;
    p.energia = Math.min(1, Math.max(p.energia, cercania * cercania * (2 - cercania) * intensidad));
  }
}

/** Las motas se apagan solas, de a poco: con suavizado exponencial, que depende del tiempo. */
export function apagar(particulas: Particula[], segundos: number): void {
  const factor = Math.exp(-Math.max(segundos, 0) / TAU_APAGADO);
  for (const p of particulas) {
    p.energia *= factor;
    if (p.energia < 0.001) p.energia = 0;
  }
}

/**
 * El polvo deriva solo, abajo a la izquierda, sin el mouse. Las motas grandes van más rápido, como si
 * estuvieran más cerca, y la que sale por un borde entra por el opuesto.
 */
export function derivar(particulas: Particula[], segundos: number, ancho: number, alto: number): void {
  const paso = Math.max(segundos, 0) * VELOCIDAD;
  const haciaX = -Math.cos(ANGULO_DERIVA);
  const haciaY = Math.sin(ANGULO_DERIVA);
  for (const p of particulas) {
    // La velocidad crece con el tamaño: de 0,6 veces la media para la mota lejana más chica a casi
    // el doble para las cercanas más grandes.
    const cercania = 0.45 + 0.35 * Math.min(p.tam, 4);
    p.x = envolver(p.x + haciaX * paso * cercania, ancho);
    p.y = envolver(p.y + haciaY * paso * cercania, alto);
  }
}

/** Lleva una coordenada de vuelta a la ventana, con su margen, por el lado opuesto. */
function envolver(valor: number, largo: number): number {
  const total = largo + MARGEN * 2;
  return ((((valor + MARGEN) % total) + total) % total) - MARGEN;
}

/** Cuánto corre el mouse a una mota: hacia afuera, más cuanto más cerca, nada si está lejos. */
export function empuje(p: Particula, cursor: Punto | undefined, radio = RADIO): Punto {
  if (!cursor) return {x: 0, y: 0};
  const dx = p.x - cursor.x;
  const dy = p.y - cursor.y;
  const distancia = Math.hypot(dx, dy);
  if (distancia >= radio || distancia === 0) return {x: 0, y: 0};
  const fuerza = (1 - distancia / radio) ** 2 * FUERZA;
  return {x: (dx / distancia) * fuerza, y: (dy / distancia) * fuerza};
}
