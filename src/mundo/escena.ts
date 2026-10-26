import type {Local, Medidas, Plano} from './plano.ts';

/*
 * Las alturas del corte, en módulos, de arriba hacia abajo: el cielo con el cartel de la azotea,
 * la losa del techo, los pisos y el subsuelo. El plano (plano.ts) sabe del largo de cada piso; esto
 * sabe de las alturas, y es sólo dibujo: el caminante no lo necesita.
 */
export const CIELO = 2;
export const CARTEL = 2;
export const PISO = 4.8;
export const LOSA = 0.4;
export const SUBSUELO = 0;
/** Lo que se ve de la calle a cada lado de la galería, como mínimo. */
export const VEREDA = {amplia: 0.6, angosta: 0.35};

/** El espesor de los muros de las puntas, cortados. */
export const MURO_CORTADO = 0.35;

export function altoEscena(plano: Plano): number {
  return suelo(plano, 0) + LOSA + SUBSUELO;
}

/** La altura del piso de un nivel (puede ser fraccionario, en la escalera). */
export function suelo(plano: Plano, nivel: number): number {
  return CIELO + CARTEL + LOSA + (plano.niveles - nivel) * PISO - LOSA;
}

/** Donde empieza el interior de un nivel, bajo la losa de arriba. */
export function techo(plano: Plano, nivel: number): number {
  return suelo(plano, nivel) - (PISO - LOSA);
}

/** El frente de un local: la marquesina arriba, la vidriera 4:3 y la puerta al lado. */
export function frente(local: Local, medidas: Medidas, plano: Plano) {
  const hueco = 0.1;
  const margen = (medidas.local - medidas.vidriera - medidas.puerta - hueco) / 2;
  const arriba = techo(plano, local.nivel);
  const vidrio = {
    x: local.desde + margen,
    y: arriba + 1.3,
    ancho: medidas.vidriera,
    alto: medidas.vidriera * 0.75,
  };
  return {
    marquesina: {x: local.desde + margen, y: arriba + 0.35, ancho: medidas.local - margen * 2, alto: 0.72},
    vidrio,
    puerta: {
      x: vidrio.x + vidrio.ancho + hueco,
      y: vidrio.y,
      ancho: medidas.puerta,
      alto: suelo(plano, local.nivel) - vidrio.y,
    },
  };
}
