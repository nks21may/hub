/**
 * Los sprites del polvo del cielo (ADR-0020): cada forma se dibuja una vez por tinte, en un canvas
 * chico, y el cielo la estampa con `drawImage` en cada cuadro. Así una mota de medio píxel se ve
 * suave, con su núcleo y su halo, y cuesta lo mismo que un círculo.
 */

/** El lado de cada sprite, en píxeles. Se estampa más chico, y así queda suave. */
const LADO = 32;
const MITAD = LADO / 2;

/** Una forma en los tres tintes, en el orden de `Particula.tinte`. */
export type PorTinte = HTMLCanvasElement[];

export interface Sprites {
  /** La mota: un núcleo duro, del tamaño de la mota, y un halo corto. */
  mota: PorTinte;
  /** La estrella brillante: un núcleo más chico, comparado con su halo, que es largo. */
  brillante: PorTinte;
  /** Las cercanas, fuera de foco: un disco blando, sin núcleo. */
  bokeh: PorTinte;
  /** Los picos de difracción de los destellos: una cruz fina que se apaga hacia las puntas. */
  destello: PorTinte;
}

/** Una parada de un degradé: dónde (de 0 a 1) y cuánto se ve ahí. */
type Parada = [donde: number, alfa: number];

const MOTA: Parada[] = [
  [0, 1],
  [0.25, 1],
  [0.36, 0.5],
  [0.52, 0.18],
  [0.72, 0.05],
  [1, 0],
];
const BRILLANTE: Parada[] = [
  [0, 1],
  [0.13, 1],
  [0.2, 0.55],
  [0.34, 0.2],
  [0.55, 0.07],
  [0.8, 0.02],
  [1, 0],
];
const BOKEH: Parada[] = [
  [0, 0.42],
  [0.6, 0.5],
  [0.8, 0.34],
  [0.94, 0.08],
  [1, 0],
];
const PICO: Parada[] = [
  [0, 0],
  [0.35, 0.12],
  [0.5, 0.9],
  [0.65, 0.12],
  [1, 0],
];
const NUCLEO_DEL_DESTELLO: Parada[] = [
  [0, 0.8],
  [0.06, 0.4],
  [0.16, 0],
];

/**
 * Las paradas van en una máscara de sólo alfa; el color lo pone después el tinte, con `source-in`.
 * Así el degradé no se ensucia hacia el negro al volverse transparente.
 */
function mascara(alfa: number): string {
  return `rgb(0 0 0 / ${alfa})`;
}

function radial(contexto: CanvasRenderingContext2D, paradas: Parada[]): void {
  const degrade = contexto.createRadialGradient(MITAD, MITAD, 0, MITAD, MITAD, MITAD);
  for (const [donde, alfa] of paradas) degrade.addColorStop(donde, mascara(alfa));
  contexto.fillStyle = degrade;
  contexto.fillRect(0, 0, LADO, LADO);
}

/** Los picos: una línea horizontal y una vertical, finas, que se apagan hacia las puntas. */
function cruz(contexto: CanvasRenderingContext2D): void {
  const grosor = 1;
  const horizontal = contexto.createLinearGradient(0, MITAD, LADO, MITAD);
  for (const [donde, alfa] of PICO) horizontal.addColorStop(donde, mascara(alfa));
  contexto.fillStyle = horizontal;
  contexto.fillRect(0, MITAD - grosor / 2, LADO, grosor);
  const vertical = contexto.createLinearGradient(MITAD, 0, MITAD, LADO);
  for (const [donde, alfa] of PICO) vertical.addColorStop(donde, mascara(alfa));
  contexto.fillStyle = vertical;
  contexto.fillRect(MITAD - grosor / 2, 0, grosor, LADO);
  radial(contexto, NUCLEO_DEL_DESTELLO);
}

/** Dibuja una forma en un canvas chico y la tiñe. Sin 2D, no hay sprite. */
function sprite(
  dibujar: (contexto: CanvasRenderingContext2D) => void,
  color: string,
): HTMLCanvasElement | undefined {
  const lienzo = document.createElement('canvas');
  lienzo.width = LADO;
  lienzo.height = LADO;
  const contexto = lienzo.getContext('2d');
  if (!contexto) return undefined;
  dibujar(contexto);
  contexto.globalCompositeOperation = 'source-in';
  contexto.fillStyle = color;
  contexto.fillRect(0, 0, LADO, LADO);
  return lienzo;
}

/** Una forma en cada tinte; si alguna no se pudo dibujar, ninguna. */
function enCadaTinte(
  dibujar: (contexto: CanvasRenderingContext2D) => void,
  tintes: string[],
): PorTinte | undefined {
  const sprites = tintes.map((color) => sprite(dibujar, color));
  return sprites.every((uno) => uno !== undefined) ? sprites : undefined;
}

/** Arma los sprites del polvo en los tintes dados, que son colores CSS de la paleta. */
export function crearSprites(tintes: string[]): Sprites | undefined {
  const mota = enCadaTinte((contexto) => radial(contexto, MOTA), tintes);
  const brillante = enCadaTinte((contexto) => radial(contexto, BRILLANTE), tintes);
  const bokeh = enCadaTinte((contexto) => radial(contexto, BOKEH), tintes);
  const destello = enCadaTinte(cruz, tintes);
  if (!mota || !brillante || !bokeh || !destello) return undefined;
  return {mota, brillante, bokeh, destello};
}
