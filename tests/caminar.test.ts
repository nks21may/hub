import {describe, expect, it} from 'vitest';
import type {Maquina} from '../src/catalogo/tipos.ts';
import type {Caminante, Direccion} from '../src/mundo/caminar.ts';
import {
  avanzar,
  cambiarDePiso,
  irA,
  localEnfrente,
  localPorTecla,
  nuevoCaminante,
  posicion,
  VELOCIDAD,
} from '../src/mundo/caminar.ts';
import type {Plano} from '../src/mundo/plano.ts';
import {armarGaleria, MURO} from '../src/mundo/plano.ts';

const CUADRO = 1 / 60;

function maquina(numero: number): Maquina {
  return {
    stack: `p${numero}`,
    numero,
    nombre: `Proyecto ${numero}`,
    url: `https://p${numero}.example.dev/`,
    desde: '2026-01-01',
    descripcion: {es: 'algo'},
  };
}

/** Seis proyectos: con tres por piso son dos pisos; con dos, tres. */
function galeria(columnas = 3): Plano {
  return armarGaleria([1, 2, 3, 4, 5, 6].map(maquina), columnas);
}

/** Corre la simulación cuadro a cuadro, con la flecha sostenida (o sin tocar nada). */
function durante(
  segundos: number,
  caminante: Caminante,
  plano: Plano,
  direccion: Direccion = 0,
): Caminante {
  let actual = caminante;
  for (let t = 0; t < segundos; t += CUADRO) actual = avanzar(actual, plano, direccion, CUADRO);
  return actual;
}

describe('el caminante', () => {
  it('con la flecha a la derecha camina a paso constante y mira para ese lado', () => {
    const plano = galeria();
    const antes = nuevoCaminante(plano);
    const despues = avanzar(antes, plano, 1, 0.1);
    expect(despues.x - antes.x).toBeCloseTo(VELOCIDAD * 0.1);
    expect(despues.mirando).toBe(1);
    expect(despues.andando).toBe(true);
    expect(avanzar(despues, plano, -1, 0.1).mirando).toBe(-1);
  });

  it('quieto, no camina', () => {
    const plano = galeria();
    const quieto = avanzar(nuevoCaminante(plano), plano, 0, 0.1);
    expect(quieto.x).toBe(plano.inicio.x);
    expect(quieto.andando).toBe(false);
  });

  it('no atraviesa los muros de la galería, ni de un lado ni del otro', () => {
    const plano = galeria();
    const caminante = nuevoCaminante(plano);
    expect(durante(10, caminante, plano, 1).x).toBe(plano.ancho - MURO);
    expect(durante(10, caminante, plano, -1).x).toBe(MURO);
  });

  it('un cuadro largo, como al volver de otra pestaña, no lo hace saltar más de un cuarto de segundo', () => {
    const plano = galeria();
    const antes = nuevoCaminante(plano);
    const despues = avanzar(antes, plano, 1, 5);
    expect(despues.x - antes.x).toBeCloseTo(VELOCIDAD * 0.25);
  });

  it('frente a un local, ése es el de enfrente; en el hall de la entrada, ninguno', () => {
    const plano = galeria();
    const caminante = nuevoCaminante(plano);
    expect(localEnfrente(caminante, plano)).toBeUndefined();
    const tercero = plano.locales[2];
    const frente = irA(caminante, plano, 0, ((tercero?.desde ?? 0) + (tercero?.hasta ?? 0)) / 2);
    expect(localEnfrente(durante(5, frente, plano), plano)?.maquina?.numero).toBe(3);
  });

  it('pedir el piso de arriba lo lleva a la escalera, lo sube y lo deja en la llegada', () => {
    const plano = galeria();
    const [escalera] = plano.escaleras;
    const arriba = durante(8, cambiarDePiso(nuevoCaminante(plano), plano, 1), plano);
    expect(arriba.nivel).toBe(1);
    expect(arriba.x).toBe(escalera?.cabeza);
    expect(arriba.viaje).toBeUndefined();
    expect(arriba.destino).toBeUndefined();
  });

  it('bajando, la escalera lo deja al pie', () => {
    const plano = galeria();
    const [escalera] = plano.escaleras;
    const arriba = durante(8, cambiarDePiso(nuevoCaminante(plano), plano, 1), plano);
    const abajo = durante(8, cambiarDePiso(arriba, plano, -1), plano);
    expect(abajo.nivel).toBe(0);
    expect(abajo.x).toBe(escalera?.pie);
  });

  it('en el último piso no hay a dónde subir, y en la planta baja no hay a dónde bajar', () => {
    const plano = galeria();
    const caminante = nuevoCaminante(plano);
    expect(cambiarDePiso(caminante, plano, -1)).toEqual(caminante);
    const arriba = durante(8, cambiarDePiso(caminante, plano, 1), plano);
    expect(cambiarDePiso(arriba, plano, 1)).toEqual(arriba);
  });

  it('pedir dos veces el piso de arriba lo sube dos pisos', () => {
    const plano = galeria(2);
    let caminante = cambiarDePiso(nuevoCaminante(plano), plano, 1);
    caminante = durante(2, caminante, plano);
    caminante = cambiarDePiso(caminante, plano, 1);
    expect(durante(12, caminante, plano).nivel).toBe(2);
  });

  it('tocar un punto de otro piso lo lleva hasta ahí, escaleras incluidas', () => {
    const plano = galeria(2);
    const quinto = plano.locales.find((local) => local.maquina?.numero === 5);
    const centro = ((quinto?.desde ?? 0) + (quinto?.hasta ?? 0)) / 2;
    const llegada = durante(20, irA(nuevoCaminante(plano), plano, 2, centro), plano);
    expect(llegada.nivel).toBe(2);
    expect(llegada.x).toBeCloseTo(centro);
    expect(localEnfrente(llegada, plano)?.maquina?.numero).toBe(5);
  });

  it('un punto tocado fuera de la galería se corrige al piso y al muro más cercanos', () => {
    const plano = galeria();
    const caminante = irA(nuevoCaminante(plano), plano, 9, -40);
    expect(caminante.destino).toEqual({nivel: plano.niveles - 1, x: MURO});
  });

  it('en la escalera, las flechas no lo bajan', () => {
    const plano = galeria();
    let caminante = cambiarDePiso(nuevoCaminante(plano), plano, 1);
    while (!caminante.viaje) caminante = avanzar(caminante, plano, 0, CUADRO);
    const enViaje = avanzar(caminante, plano, -1, CUADRO);
    expect(enViaje.viaje).toBeDefined();
    expect(enViaje.x).toBe(caminante.x);
  });

  it('una flecha cancela el camino que se había tocado', () => {
    const plano = galeria();
    const tocado = irA(nuevoCaminante(plano), plano, 0, plano.ancho - MURO);
    const cancelado = avanzar(tocado, plano, -1, CUADRO);
    expect(cancelado.destino).toBeUndefined();
    expect(cancelado.mirando).toBe(-1);
  });

  it('en la escalera, la posición sube de a poco entre los dos pisos', () => {
    const plano = galeria();
    let caminante = cambiarDePiso(nuevoCaminante(plano), plano, 1);
    while (!caminante.viaje) caminante = avanzar(caminante, plano, 0, CUADRO);
    const alMedio = durante(0.55, caminante, plano);
    const {nivel, x} = posicion(alMedio);
    const [escalera] = plano.escaleras;
    expect(nivel).toBeGreaterThan(0.3);
    expect(nivel).toBeLessThan(0.7);
    expect(x).toBeGreaterThan(escalera?.pie ?? 0);
    expect(x).toBeLessThan(escalera?.cabeza ?? 0);
  });
});

describe('los atajos', () => {
  it('la tecla de un número es el local con ese número', () => {
    const plano = galeria();
    expect(localPorTecla('3', plano)?.maquina?.numero).toBe(3);
    expect(localPorTecla('6', plano)?.maquina?.numero).toBe(6);
  });

  it('un número sin local, una letra o un local que se alquila no son ningún local', () => {
    const plano = armarGaleria([maquina(1), maquina(3)], 3);
    expect(localPorTecla('2', plano)).toBeUndefined();
    expect(localPorTecla('0', plano)).toBeUndefined();
    expect(localPorTecla('a', plano)).toBeUndefined();
    expect(localPorTecla('Enter', plano)).toBeUndefined();
  });
});
