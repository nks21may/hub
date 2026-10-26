import type {Escalera, Local, Plano} from './plano.ts';
import {MURO} from './plano.ts';

/** Módulos por segundo: la galería de escritorio se cruza en unos tres segundos. */
export const VELOCIDAD = 7;
/** Lo que tarda la escalera mecánica de un piso al otro. */
export const VIAJE_S = 1.1;
/** El cuadro más largo que se simula de una vez: al volver de otra pestaña no hay saltos. */
const CUADRO_MAXIMO = 0.25;

export type Direccion = -1 | 0 | 1;

export interface Caminante {
  nivel: number;
  x: number;
  mirando: 1 | -1;
  /** Si caminó en el último cuadro. En la escalera no camina: lo lleva ella. */
  andando: boolean;
  /** Va en una escalera; `progreso` de 0 a 1. */
  viaje?: {escalera: Escalera; subiendo: boolean; progreso: number};
  /** Un lugar pedido con un toque o con ↑↓, al que va solo. */
  destino?: {nivel: number; x: number};
}

export function nuevoCaminante(plano: Plano): Caminante {
  return {nivel: plano.inicio.nivel, x: plano.inicio.x, mirando: 1, andando: false};
}

function entreMuros(x: number, plano: Plano): number {
  return Math.min(Math.max(x, MURO), plano.ancho - MURO);
}

/** El piso en el que va a quedar: el de llegada si está en la escalera. */
function nivelEfectivo(caminante: Caminante): number {
  const {viaje} = caminante;
  if (!viaje) return caminante.nivel;
  return viaje.subiendo ? viaje.escalera.desde + 1 : viaje.escalera.desde;
}

/** Camina hacia `x` en el piso donde está. Devuelve si llegó. */
function caminarHacia(caminante: Caminante, x: number, dt: number): boolean {
  const distancia = x - caminante.x;
  const paso = VELOCIDAD * dt;
  if (Math.abs(distancia) <= paso) {
    caminante.x = x;
    return true;
  }
  caminante.mirando = distancia > 0 ? 1 : -1;
  caminante.x += Math.sign(distancia) * paso;
  caminante.andando = true;
  return false;
}

/**
 * Un cuadro de la simulación. Una flecha sostenida camina y cancela el lugar pedido; sin flecha,
 * va solo al lugar pedido, escaleras incluidas. En la escalera, las flechas no hacen nada.
 */
export function avanzar(
  anterior: Caminante,
  plano: Plano,
  direccion: Direccion,
  segundos: number,
): Caminante {
  const dt = Math.min(Math.max(segundos, 0), CUADRO_MAXIMO);
  const caminante: Caminante = {...anterior, andando: false};

  if (caminante.viaje) {
    const {escalera, subiendo} = caminante.viaje;
    const progreso = caminante.viaje.progreso + dt / VIAJE_S;
    if (progreso < 1) {
      caminante.viaje = {...caminante.viaje, progreso};
      return caminante;
    }
    delete caminante.viaje;
    caminante.nivel = subiendo ? escalera.desde + 1 : escalera.desde;
    caminante.x = subiendo ? escalera.cabeza : escalera.pie;
    return caminante;
  }

  if (direccion !== 0) {
    delete caminante.destino;
    caminante.mirando = direccion;
    const x = entreMuros(caminante.x + direccion * VELOCIDAD * dt, plano);
    caminante.andando = x !== caminante.x;
    caminante.x = x;
    return caminante;
  }

  const {destino} = caminante;
  if (!destino) return caminante;

  if (destino.nivel === caminante.nivel) {
    if (caminarHacia(caminante, destino.x, dt)) delete caminante.destino;
    return caminante;
  }

  const subiendo = destino.nivel > caminante.nivel;
  const escalera = plano.escaleras.find(
    (candidata) => candidata.desde === (subiendo ? caminante.nivel : caminante.nivel - 1),
  );
  if (!escalera) {
    delete caminante.destino;
    return caminante;
  }
  const subida = subiendo ? escalera.pie : escalera.cabeza;
  if (caminarHacia(caminante, subida, dt)) {
    const bajada = subiendo ? escalera.cabeza : escalera.pie;
    caminante.mirando = bajada > subida ? 1 : -1;
    caminante.viaje = {escalera, subiendo, progreso: 0};
  }
  return caminante;
}

/** Pide ir a un punto de la galería; lo que cae afuera se corrige al piso y al muro más cercanos. */
export function irA(caminante: Caminante, plano: Plano, nivel: number, x: number): Caminante {
  const piso = Math.min(Math.max(Math.round(nivel), 0), plano.niveles - 1);
  return {...caminante, destino: {nivel: piso, x: entreMuros(x, plano)}};
}

/**
 * Pide el piso de arriba (`1`) o el de abajo (`-1`): lo deja donde termina la escalera. Se cuenta
 * desde el piso al que ya iba, así dos ↑ seguidos suben dos pisos aunque todavía esté caminando.
 */
export function cambiarDePiso(caminante: Caminante, plano: Plano, paso: 1 | -1): Caminante {
  const desde = caminante.destino?.nivel ?? nivelEfectivo(caminante);
  const escalera = plano.escaleras.find(
    (candidata) => candidata.desde === (paso === 1 ? desde : desde - 1),
  );
  if (!escalera) return caminante;
  const x = paso === 1 ? escalera.cabeza : escalera.pie;
  return {...caminante, destino: {nivel: desde + paso, x}};
}

/** El local que tiene enfrente, si está parado en el piso (no en la escalera). */
export function localEnfrente(caminante: Caminante, plano: Plano): Local | undefined {
  if (caminante.viaje) return undefined;
  return plano.locales.find(
    (local) =>
      local.nivel === caminante.nivel && local.desde <= caminante.x && caminante.x < local.hasta,
  );
}

/** Dónde dibujarlo: en la escalera, el piso es fraccionario y va de un piso al otro. */
export function posicion(caminante: Caminante): {nivel: number; x: number} {
  const {viaje} = caminante;
  if (!viaje) return {nivel: caminante.nivel, x: caminante.x};
  const {escalera, subiendo, progreso} = viaje;
  const desde = subiendo ? escalera.pie : escalera.cabeza;
  const hasta = subiendo ? escalera.cabeza : escalera.pie;
  const avance = subiendo ? progreso : 1 - progreso;
  return {nivel: escalera.desde + avance, x: desde + (hasta - desde) * progreso};
}

/** El atajo de una tecla: el dígito es el número del local. Un local que se alquila no cuenta. */
export function localPorTecla(tecla: string, plano: Plano): Local | undefined {
  if (!/^[1-9]$/.test(tecla)) return undefined;
  const numero = Number(tecla);
  return plano.locales.find((local) => local.maquina?.numero === numero);
}
