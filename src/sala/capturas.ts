/**
 * MATERIAL DE PRUEBA. Capturas de los seis sitios publicados, sacadas con Chrome headless el
 * 2026-10-26 a 1280×800, para poder juzgar la sala con previews de verdad. No son el formato de la
 * ficha: ADR-0010 pide que cada app sirva su loop en `vista`, y ninguna lo sirve todavía.
 */

const archivos = import.meta.glob<string>('./capturas/*.webp', {eager: true, import: 'default'});

/** La luz que tira cada pantalla prendida, elegida a ojo de lo más vivo de cada captura. */
const LUCES: Record<string, string> = {
  bot_discord: '#9b6cf0',
  portafolio: '#ff6a50',
  neonduel: '#22d3ee',
  'bhop-surf': '#ff8a1f',
  museo: '#3b82f6',
  nonograma: '#3d6be0',
};

export interface Captura {
  src: string;
  luz: string;
}

export function captura(stack: string): Captura | undefined {
  const src = archivos[`./capturas/${stack}.webp`];
  return src ? {src, luz: LUCES[stack] ?? '#edeef0'} : undefined;
}
