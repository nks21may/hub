import {describe, expect, it} from 'vitest';
import type {Particula, Plano} from '../src/hub/particulas.ts';
import {
  alfa,
  apagar,
  azarConSemilla,
  derivar,
  empuje,
  encender,
  iluminacion,
  sembrar,
} from '../src/hub/particulas.ts';

function una(x: number, y: number, tam = 1, plano: Plano = 'medio'): Particula {
  return {x, y, tam, base: 0.05, energia: 0, fase: 0, plano, brillante: false, destello: false, tinte: 0};
}

describe('el polvo del cielo', () => {
  it('siembra partículas en toda la ventana, más cuanto más grande, y ninguna afuera', () => {
    const chica = sembrar(400, 300, azarConSemilla(1));
    const grande = sembrar(1600, 900, azarConSemilla(1));
    expect(chica.length).toBeGreaterThan(50);
    expect(grande.length).toBeGreaterThan(chica.length * 8);
    for (const p of grande) {
      expect(p.x).toBeGreaterThanOrEqual(0);
      expect(p.x).toBeLessThanOrEqual(1600);
      expect(p.y).toBeGreaterThanOrEqual(0);
      expect(p.y).toBeLessThanOrEqual(900);
      expect(p.energia).toBe(0);
    }
    // Cubre la ventana: hay polvo en los cuatro cuadrantes.
    const cuadrantes = new Set(grande.map((p) => `${p.x < 800 ? 'i' : 'd'}${p.y < 450 ? 'a' : 'b'}`));
    expect(cuadrantes.size).toBe(4);
  });

  it('con la misma semilla siembra el mismo cielo en cada visita', () => {
    expect(sembrar(800, 600, azarConSemilla(7))).toEqual(sembrar(800, 600, azarConSemilla(7)));
    expect(sembrar(800, 600, azarConSemilla(7))).not.toEqual(sembrar(800, 600, azarConSemilla(8)));
  });

  it('una ventana sin tamaño no siembra nada', () => {
    expect(sembrar(0, 0, azarConSemilla(1))).toEqual([]);
  });

  it('el mouse que se mueve enciende las partículas cerca, más cuanto más cerca, y no toca las lejanas', () => {
    const cerca = una(100, 100);
    const medio = una(180, 100);
    const lejos = una(600, 100);
    encender([cerca, medio, lejos], {x: 100, y: 100}, 1);
    expect(cerca.energia).toBeCloseTo(1);
    expect(medio.energia).toBeGreaterThan(0);
    expect(medio.energia).toBeLessThan(cerca.energia);
    expect(lejos.energia).toBe(0);
  });

  it('si el mouse no se mueve, no enciende nada, y nunca pasa de 1', () => {
    const p = una(100, 100);
    encender([p], {x: 100, y: 100}, 0);
    expect(p.energia).toBe(0);
    for (let i = 0; i < 10; i++) encender([p], {x: 100, y: 100}, 1);
    expect(p.energia).toBeLessThanOrEqual(1);
  });

  it('se apagan solas, dejando estela, sin bajar de cero', () => {
    const p = {...una(0, 0), energia: 1};
    apagar([p], 0.3);
    expect(p.energia).toBeGreaterThan(0.5);
    expect(p.energia).toBeLessThan(1);
    apagar([p], 10);
    expect(p.energia).toBeLessThan(0.01);
    expect(p.energia).toBeGreaterThanOrEqual(0);
  });

  it('el mouse corre las partículas cercanas hacia afuera, y las lejanas no se mueven', () => {
    const derecha = empuje(una(130, 100), {x: 100, y: 100});
    expect(derecha.x).toBeGreaterThan(0);
    expect(Math.abs(derecha.y)).toBeLessThan(1e-9);
    const arriba = empuje(una(100, 60), {x: 100, y: 100});
    expect(arriba.y).toBeLessThan(0);
    expect(empuje(una(900, 900), {x: 100, y: 100})).toEqual({x: 0, y: 0});
    expect(empuje(una(130, 100), undefined)).toEqual({x: 0, y: 0});
  });
});

describe('la deriva del polvo', () => {
  it('sin el mouse, el polvo baja solo hacia la izquierda, a unos 35° de la horizontal', () => {
    const p = una(500, 300);
    derivar([p], 1, 1000, 800);
    const izquierda = 500 - p.x;
    const abajo = p.y - 300;
    expect(izquierda).toBeGreaterThan(0);
    expect(abajo).toBeGreaterThan(0);
    const angulo = (Math.atan2(abajo, izquierda) * 180) / Math.PI;
    expect(angulo).toBeGreaterThan(25);
    expect(angulo).toBeLessThan(45);
  });

  it('depende del tiempo y no de los cuadros: dos medios segundos llegan adonde llega uno entero', () => {
    const entera = una(500, 300);
    const enDos = una(500, 300);
    derivar([entera], 1, 1000, 800);
    derivar([enDos], 0.5, 1000, 800);
    derivar([enDos], 0.5, 1000, 800);
    expect(enDos.x).toBeCloseTo(entera.x);
    expect(enDos.y).toBeCloseTo(entera.y);
  });

  it('las motas más grandes van más rápido, como si estuvieran más cerca', () => {
    const chica = una(500, 300, 0.5);
    const grande = una(500, 300, 1.6);
    derivar([chica, grande], 1, 1000, 800);
    expect(500 - grande.x).toBeGreaterThan(500 - chica.x);
    expect(grande.y - 300).toBeGreaterThan(chica.y - 300);
  });

  it('la que sale por un borde entra por el opuesto', () => {
    const p = una(2, 798);
    derivar([p], 1, 1000, 800);
    expect(p.x).toBeGreaterThan(900);
    expect(p.x).toBeLessThanOrEqual(1010);
    expect(p.y).toBeLessThan(50);
    expect(p.y).toBeGreaterThanOrEqual(-10);
  });

  it('después de mucho rato sigue habiendo polvo en toda la ventana', () => {
    const polvo = sembrar(800, 600, azarConSemilla(3));
    const cuantas = polvo.length;
    for (let segundo = 0; segundo < 600; segundo++) derivar(polvo, 1, 800, 600);
    expect(polvo).toHaveLength(cuantas);
    for (const p of polvo) {
      expect(p.x).toBeGreaterThanOrEqual(-10);
      expect(p.x).toBeLessThanOrEqual(810);
      expect(p.y).toBeGreaterThanOrEqual(-10);
      expect(p.y).toBeLessThanOrEqual(610);
    }
    const cuadrantes = new Set(polvo.map((p) => `${p.x < 400 ? 'i' : 'd'}${p.y < 300 ? 'a' : 'b'}`));
    expect(cuadrantes.size).toBe(4);
  });
});

describe('la luz del cielo', () => {
  const ancho = 1440;
  const alto = 900;

  it('es máxima arriba a la derecha y baja hacia abajo a la izquierda, sin subir nunca ni llegar a cero', () => {
    expect(iluminacion(ancho, 0, ancho, alto)).toBeGreaterThan(0.9);
    let antes = Infinity;
    for (let paso = 0; paso <= 20; paso++) {
      const x = ancho * (1 - paso / 20);
      const y = alto * (paso / 20);
      const luz = iluminacion(x, y, ancho, alto);
      expect(luz).toBeLessThanOrEqual(antes);
      expect(luz).toBeGreaterThan(0);
      expect(luz).toBeLessThanOrEqual(1);
      antes = luz;
    }
    expect(iluminacion(0, alto, ancho, alto)).toBeLessThan(0.2);
  });

  it('una mota apagada se ve más junto a la luz que abajo a la izquierda', () => {
    const p = una(0, 0);
    const junto = alfa(p, iluminacion(ancho, 0, ancho, alto));
    const lejos = alfa(p, iluminacion(0, alto, ancho, alto));
    expect(junto).toBeGreaterThan(lejos);
    expect(lejos).toBeGreaterThan(0);
  });

  it('una mota encendida por el mouse se ve plena en cualquier lado', () => {
    const p = {...una(0, 0), energia: 1};
    expect(alfa(p, iluminacion(ancho, 0, ancho, alto))).toBe(1);
    expect(alfa(p, iluminacion(0, alto, ancho, alto))).toBe(1);
  });
});

describe('la profundidad del polvo', () => {
  const polvo = sembrar(1600, 900, azarConSemilla(2026));
  const del = (plano: Plano) => polvo.filter((p) => p.plano === plano);

  it('reparte las motas en tres planos: la mayoría lejanas, muy pocas cercanas, y cada plano más grande que el anterior', () => {
    const lejanas = del('lejano');
    const medias = del('medio');
    const cercanas = del('cercano');
    expect(lejanas.length + medias.length + cercanas.length).toBe(polvo.length);
    expect(lejanas.length).toBeGreaterThan(polvo.length / 2);
    expect(medias.length).toBeGreaterThan(0);
    expect(cercanas.length).toBeGreaterThan(0);
    expect(cercanas.length).toBeLessThan(polvo.length * 0.05);
    expect(Math.max(...lejanas.map((p) => p.tam))).toBeLessThan(Math.min(...medias.map((p) => p.tam)));
    expect(Math.max(...medias.map((p) => p.tam))).toBeLessThan(Math.min(...cercanas.map((p) => p.tam)));
  });

  it('entre el 1% y el 3% son estrellas brillantes, ninguna cercana, y sólo algunas llevan destello', () => {
    const brillantes = polvo.filter((p) => p.brillante);
    expect(brillantes.length).toBeGreaterThanOrEqual(polvo.length * 0.01);
    expect(brillantes.length).toBeLessThanOrEqual(polvo.length * 0.03);
    expect(brillantes.some((p) => p.plano === 'cercano')).toBe(false);
    const destellos = polvo.filter((p) => p.destello);
    expect(destellos.length).toBeGreaterThan(0);
    expect(destellos.length).toBeLessThan(brillantes.length / 2);
    expect(destellos.every((p) => p.brillante)).toBe(true);
  });

  it('hay motas de los tres tintes fríos', () => {
    expect(new Set(polvo.map((p) => p.tinte))).toEqual(new Set([0, 1, 2]));
  });

  it('una estrella brillante apagada se ve más que cualquier mota común en el mismo lugar', () => {
    const comunes = polvo.filter((p) => !p.brillante).map((p) => alfa(p, 0.5));
    const brillantes = polvo.filter((p) => p.brillante).map((p) => alfa(p, 0.5));
    expect(Math.min(...brillantes)).toBeGreaterThan(Math.max(...comunes));
  });

  it('el mouse no enciende las cercanas, que están fuera de foco', () => {
    const cercana = una(100, 100, 3, 'cercano');
    const media = una(100, 100);
    encender([cercana, media], {x: 100, y: 100}, 1);
    expect(cercana.energia).toBe(0);
    expect(media.energia).toBeCloseTo(1);
  });

  it('las cercanas derivan más rápido que las lejanas', () => {
    const lejana = una(500, 300, 0.5, 'lejano');
    const cercana = una(500, 300, 3, 'cercano');
    derivar([lejana, cercana], 1, 1000, 800);
    expect(500 - cercana.x).toBeGreaterThan(500 - lejana.x);
  });
});
