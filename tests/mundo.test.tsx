// @vitest-environment jsdom
import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {cleanup, fireEvent, render, screen, within} from '@testing-library/react';
import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest';
import {TEXTOS} from '../src/i18n/textos.ts';
import {Mundo} from '../src/mundo/Mundo.tsx';

const EJEMPLO = readFileSync(resolve(process.cwd(), 'ejemplos/catalogo.json'), 'utf8');
const NEONDUEL = 'https://neonduel.nicolasdalessandro.dev/';

function servir(respuesta: Promise<Response>): void {
  vi.stubGlobal('fetch', vi.fn(() => respuesta));
}

function catalogo(cuerpo = EJEMPLO): void {
  servir(Promise.resolve({ok: true, text: async () => cuerpo} as Response));
}

/** jsdom no trae matchMedia; con movimiento reducido, entrar es inmediato. */
beforeEach(() => {
  vi.stubGlobal(
    'matchMedia',
    vi.fn((consulta: string) => ({
      matches: consulta.includes('prefers-reduced-motion'),
      media: consulta,
      addEventListener: () => {},
      removeEventListener: () => {},
    })),
  );
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

async function galeriaAbierta(navegar = vi.fn()) {
  catalogo();
  const vista = render(<Mundo idioma="es" navegar={navegar} />);
  await screen.findByRole('navigation', {name: TEXTOS.es['galeria.directorio']});
  return {navegar, vista};
}

describe('la galería', () => {
  it('mientras llega el catálogo, está levantando las persianas', () => {
    servir(new Promise<Response>(() => {}));
    render(<Mundo idioma="es" />);
    expect(screen.getByRole('status').textContent).toContain(TEXTOS.es['galeria.abriendo']);
  });

  it('si el catálogo no llega, se cortó la luz y no hay locales', async () => {
    servir(Promise.reject(new Error('sin red')));
    render(<Mundo idioma="es" />);
    await screen.findByText(TEXTOS.es['galeria.sin-luz']);
    expect(screen.getByRole('status').textContent).toContain(TEXTOS.es['galeria.sin-luz.detalle']);
    expect(screen.queryByRole('navigation')).toBeNull();
  });

  it('el cartel de la fachada dice cuántos locales hay abiertos', async () => {
    await galeriaAbierta();
    expect(screen.getByRole('heading', {level: 1}).textContent).toContain('6 LOCALES');
  });

  it('el directorio tiene un link por proyecto, con su número y su nombre, en orden', async () => {
    await galeriaAbierta();
    const directorio = screen.getByRole('navigation', {name: TEXTOS.es['galeria.directorio']});
    const links = within(directorio).getAllByRole('link');
    expect(links.map((link) => (link.textContent ?? '').replace(/\s+/g, ' ').trim())).toEqual([
      '01 Audio',
      '02 Portfolio',
      '03 Neonduel',
      '04 Surf & Bhop Daily',
      '05 Museo',
      '06 Nonograma',
    ]);
    expect(links[2]?.getAttribute('href')).toBe(NEONDUEL);
  });

  it('clickear una vidriera entra al proyecto', async () => {
    const {navegar, vista} = await galeriaAbierta();
    const vidriera = vista.container.querySelector(`a.vidriera[href="${NEONDUEL}"]`);
    expect(vidriera).not.toBeNull();
    fireEvent.click(vidriera as Element);
    expect(navegar).toHaveBeenCalledWith(NEONDUEL);
  });

  it('la tecla 3 entra directo al local 03', async () => {
    const {navegar} = await galeriaAbierta();
    fireEvent.keyDown(window, {key: '3'});
    expect(navegar).toHaveBeenCalledWith(NEONDUEL);
  });

  it('una tecla sin local no hace nada', async () => {
    const {navegar} = await galeriaAbierta();
    fireEvent.keyDown(window, {key: '8'});
    fireEvent.keyDown(window, {key: 'Enter'});
    expect(navegar).not.toHaveBeenCalled();
  });

  it('con un modificador, el click en la vidriera es el del navegador (otra pestaña)', async () => {
    const {navegar, vista} = await galeriaAbierta();
    const vidriera = vista.container.querySelector(`a.vidriera[href="${NEONDUEL}"]`);
    fireEvent.click(vidriera as Element, {ctrlKey: true});
    expect(navegar).not.toHaveBeenCalled();
  });

  it('con un catálogo sin proyectos, los locales se alquilan', async () => {
    catalogo(JSON.stringify({version: 1, stacks: []}));
    render(<Mundo idioma="es" />);
    expect((await screen.findAllByText(TEXTOS.es['galeria.alquila'])).length).toBeGreaterThan(0);
  });

  it('en inglés, el directorio y los carteles salen del diccionario en inglés', async () => {
    catalogo();
    render(<Mundo idioma="en" />);
    expect(
      await screen.findByRole('navigation', {name: TEXTOS.en['galeria.directorio']}),
    ).toBeTruthy();
    expect(screen.getByRole('heading', {level: 1}).textContent).toContain('6 SHOPS');
  });
});
