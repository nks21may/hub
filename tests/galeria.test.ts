import {describe, expect, it} from 'vitest';
import type {Maquina} from '../src/catalogo/tipos.ts';
import {armarGaleria, MEDIDAS_AMPLIAS, MEDIDAS_ANGOSTAS} from '../src/mundo/plano.ts';

function maquina(numero: number, nombre = `Proyecto ${numero}`): Maquina {
  return {
    stack: nombre.toLowerCase().replace(/\s+/g, '-'),
    numero,
    nombre,
    url: `https://p${numero}.example.dev/`,
    desde: '2026-01-01',
    descripcion: {es: 'algo'},
  };
}

function seis(): Maquina[] {
  return [1, 2, 3, 4, 5, 6].map((numero) => maquina(numero));
}

/** El número de cada local por piso, de izquierda a derecha; `null` es un local que se alquila. */
function pisos(maquinas: Maquina[], columnas: number): (number | null)[][] {
  const plano = armarGaleria(maquinas, columnas);
  return Array.from({length: plano.niveles}, (_, nivel) =>
    plano.locales
      .filter((local) => local.nivel === nivel)
      .sort((a, b) => a.columna - b.columna)
      .map((local) => local.maquina?.numero ?? null),
  );
}

describe('la galería', () => {
  it('con seis proyectos y tres locales por piso, son dos pisos llenos, del 1 al 3 abajo', () => {
    expect(pisos(seis(), 3)).toEqual([
      [1, 2, 3],
      [4, 5, 6],
    ]);
  });

  it('en el celular, con dos locales por piso, los mismos seis ocupan tres pisos', () => {
    expect(pisos(seis(), 2)).toEqual([
      [1, 2],
      [3, 4],
      [5, 6],
    ]);
  });

  it('los locales van por número aunque el catálogo llegue desordenado', () => {
    const desordenadas = [maquina(5), maquina(2), maquina(9), maquina(1)];
    expect(pisos(desordenadas, 2)).toEqual([
      [1, 2],
      [5, 9],
    ]);
  });

  it('lo que sobra del último piso se alquila', () => {
    expect(pisos([...seis(), maquina(7)], 3)).toEqual([
      [1, 2, 3],
      [4, 5, 6],
      [7, null, null],
    ]);
  });

  it('sin proyectos, la galería sigue en pie con un piso de locales que se alquilan', () => {
    expect(pisos([], 3)).toEqual([[null, null, null]]);
  });

  it('cada local ocupa su tramo del piso, sin pisarse con el vecino ni con la escalera', () => {
    const plano = armarGaleria(seis(), 3);
    const abajo = plano.locales.filter((local) => local.nivel === 0);
    for (const [izquierdo, derecho] of [
      [abajo[0], abajo[1]],
      [abajo[1], abajo[2]],
    ] as const) {
      expect(izquierdo?.hasta).toBeLessThanOrEqual(derecho?.desde ?? 0);
    }
    const ultimo = abajo[2];
    for (const escalera of plano.escaleras) {
      expect(Math.min(escalera.pie, escalera.cabeza)).toBeGreaterThanOrEqual(ultimo?.hasta ?? 0);
    }
    expect(abajo[0]?.desde).toBe(MEDIDAS_AMPLIAS.entrada);
  });

  it('hay una escalera por cada par de pisos, y cada una arranca donde terminó la anterior', () => {
    const plano = armarGaleria(seis(), 2);
    expect(plano.escaleras.map((escalera) => escalera.desde)).toEqual([0, 1]);
    const [primera, segunda] = plano.escaleras;
    expect(segunda?.pie).toBe(primera?.cabeza);
  });

  it('en el celular no entra una escalera: hay un ascensor, que sube y baja en el mismo lugar', () => {
    const plano = armarGaleria(seis(), 2, MEDIDAS_ANGOSTAS);
    expect(plano.escaleras).toHaveLength(2);
    for (const ascensor of plano.escaleras) {
      expect(ascensor.cabeza).toBe(ascensor.pie);
      expect(ascensor.pie).toBeGreaterThan(plano.locales[1]?.hasta ?? 0);
      expect(ascensor.pie).toBeLessThan(plano.ancho);
    }
  });

  it('en el celular, el caminante arranca frente al ascensor, sin tapar ninguna vidriera', () => {
    const plano = armarGaleria(seis(), 2, MEDIDAS_ANGOSTAS);
    expect(plano.inicio.nivel).toBe(0);
    expect(plano.inicio.x).toBe(plano.escaleras[0]?.pie);
    for (const local of plano.locales) {
      expect(plano.inicio.x < local.desde || plano.inicio.x >= local.hasta).toBe(true);
    }
  });

  it('el caminante arranca en la planta baja, en la entrada y fuera de todo local', () => {
    const plano = armarGaleria(seis(), 3);
    expect(plano.inicio.nivel).toBe(0);
    expect(plano.inicio.x).toBeLessThan(MEDIDAS_AMPLIAS.entrada);
  });
});
