// @vitest-environment jsdom
import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {act, cleanup, fireEvent, render, screen} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest';
import {TEXTOS} from '../src/i18n/textos.ts';
import {Sala} from '../src/sala/Sala.tsx';

const EJEMPLO = readFileSync(resolve(process.cwd(), 'ejemplos/catalogo.json'), 'utf8');
const AUDIO = 'Pasa el audio de una pestaña de Chrome a un canal de voz de Discord.';
const NEONDUEL = 'Shooter 3D uno contra uno en el navegador, con movimiento de Counter-Strike.';

function servir(cuerpo: string): void {
  vi.stubGlobal(
    'fetch',
    vi.fn(async () => ({ok: true, text: async () => cuerpo}) as Response),
  );
}

/** jsdom no trae matchMedia: la sala lo usa para saber si hay que ahorrar movimiento. */
function movimientoReducido(reducido: boolean): void {
  vi.stubGlobal(
    'matchMedia',
    vi.fn((consulta: string) => ({
      matches: reducido && consulta.includes('prefers-reduced-motion'),
      media: consulta,
      addEventListener: () => {},
      removeEventListener: () => {},
    })),
  );
}

async function salaAbierta(navegar = vi.fn(), idioma: 'es' | 'en' = 'es') {
  render(<Sala idioma={idioma} navegar={navegar} />);
  await screen.findByRole('heading');
  return navegar;
}

function maquinaPrendida(): string {
  const actual = screen.getAllByRole('link').filter((maquina) => maquina.getAttribute('aria-current'));
  expect(actual).toHaveLength(1);
  return (actual[0]?.textContent ?? '').replace(/\s+/g, ' ').trim();
}

function unaFicha(stack: string, cambios: Record<string, unknown> = {}) {
  return {
    stack,
    apagado: false,
    hub: {
      nombre: 'Equis',
      url: `https://${stack}.nicolasdalessandro.dev/`,
      desde: '2026-01-01',
      descripcion: {es: 'Una equis.'},
      ...cambios,
    },
  };
}

beforeEach(() => {
  servir(EJEMPLO);
  movimientoReducido(true);
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe('el cursor', () => {
  it('arranca en la 01, y la ficha muestra la suya', async () => {
    await salaAbierta();
    expect(maquinaPrendida()).toBe('01 Audio');
    expect(screen.getByText(AUDIO)).toBeTruthy();
  });

  it('abajo y arriba lo mueven sin pasarse de las puntas (de a una, sin layout que diga columnas)', async () => {
    await salaAbierta();
    const usuario = userEvent.setup();
    await usuario.keyboard('{ArrowUp}');
    expect(maquinaPrendida()).toBe('01 Audio');
    await usuario.keyboard('{ArrowDown}{ArrowDown}');
    expect(maquinaPrendida()).toBe('03 Neonduel');
    await usuario.keyboard('{ArrowDown}'.repeat(10));
    expect(maquinaPrendida()).toBe('06 Nonograma');
    await usuario.keyboard('{ArrowUp}');
    expect(maquinaPrendida()).toBe('05 Museo');
  });

  it('izquierda y derecha lo mueven de a una máquina', async () => {
    await salaAbierta();
    const usuario = userEvent.setup();
    await usuario.keyboard('{ArrowRight}{ArrowRight}{ArrowLeft}');
    expect(maquinaPrendida()).toBe('02 Portfolio');
  });

  it('la ficha muestra sólo la de la máquina prendida', async () => {
    await salaAbierta();
    await userEvent.setup().keyboard('{ArrowDown}{ArrowDown}');
    expect(screen.getByText(NEONDUEL)).toBeTruthy();
    expect(screen.queryByText(AUDIO)).toBeNull();
  });

  it('pasar el mouse por una máquina la prende', async () => {
    await salaAbierta();
    await userEvent.setup().hover(screen.getByRole('link', {name: /Museo/}));
    expect(maquinaPrendida()).toBe('05 Museo');
  });

  it('una ficha sin el idioma de la sala muestra el que tiene', async () => {
    servir(
      JSON.stringify({
        version: 1,
        stacks: [unaFicha('x', {descripcion: {en: 'Only in English.'}})],
      }),
    );
    await salaAbierta();
    expect(screen.getByText('Only in English.')).toBeTruthy();
  });
});

describe('las pantallas', () => {
  it('una máquina sin loop ni captura muestra su número', async () => {
    servir(JSON.stringify({version: 1, stacks: [unaFicha('x')]}));
    const {container} = render(<Sala idioma="es" navegar={vi.fn()} />);
    await screen.findByRole('heading');
    expect(container.querySelector('.maquina__relleno')?.getAttribute('data-numero')).toBe('01');
  });

  it('el loop de la app suena sólo en la máquina prendida', async () => {
    const vista = 'https://museo.nicolasdalessandro.dev/vista.mp4';
    const catalogo = JSON.parse(EJEMPLO);
    catalogo.stacks.find((s: {stack: string}) => s.stack === 'museo').hub.vista = vista;
    servir(JSON.stringify(catalogo));
    const {container} = render(<Sala idioma="es" navegar={vi.fn()} />);
    await screen.findByRole('heading');

    expect(container.querySelector('video')).toBeNull();
    await userEvent.setup().hover(screen.getByRole('link', {name: /Museo/}));
    expect(container.querySelector('video')?.getAttribute('src')).toBe(vista);
  });
});

describe('entrar', () => {
  it('cada máquina es un link a la url de su ficha', async () => {
    await salaAbierta();
    expect(screen.getAllByRole('link').map((maquina) => maquina.getAttribute('href'))).toEqual([
      'https://audio.nicolasdalessandro.dev/',
      'https://nicolasdalessandro.dev/',
      'https://neonduel.nicolasdalessandro.dev/',
      'https://surf.nicolasdalessandro.dev/',
      'https://museo.nicolasdalessandro.dev/',
      'https://nonograma.nicolasdalessandro.dev/',
    ]);
  });

  it('Enter abre la máquina prendida', async () => {
    const navegar = await salaAbierta();
    await userEvent.setup().keyboard('{ArrowDown}{ArrowDown}{Enter}');
    expect(navegar).toHaveBeenCalledTimes(1);
    expect(navegar).toHaveBeenCalledWith('https://neonduel.nicolasdalessandro.dev/');
  });

  it('un click en una máquina entra a esa', async () => {
    const navegar = await salaAbierta();
    await userEvent.setup().click(screen.getByRole('link', {name: /Museo/}));
    expect(navegar).toHaveBeenCalledTimes(1);
    expect(navegar).toHaveBeenCalledWith('https://museo.nicolasdalessandro.dev/');
  });

  it('con movimiento reducido entra en el acto, sin apagar la sala', async () => {
    const {container} = render(<Sala idioma="es" navegar={vi.fn()} />);
    await screen.findByRole('heading');
    fireEvent.keyDown(window, {key: 'Enter'});
    expect(container.querySelector('.sala--entrando')).toBeNull();
  });

  it('con movimiento, la sala se apaga alrededor y recién después entra', async () => {
    movimientoReducido(false);
    const navegar = vi.fn();
    const {container} = render(<Sala idioma="es" navegar={navegar} />);
    await screen.findByRole('heading');
    vi.useFakeTimers();
    fireEvent.keyDown(window, {key: 'Enter'});
    expect(container.querySelector('.sala--entrando')).not.toBeNull();
    expect(navegar).not.toHaveBeenCalled();
    act(() => {
      vi.advanceTimersByTime(200);
    });
    expect(navegar).toHaveBeenCalledWith('https://audio.nicolasdalessandro.dev/');
  });
});

describe('el pie', () => {
  it('dice cómo elegir y cómo jugar', async () => {
    await salaAbierta();
    expect(screen.getByText(TEXTOS.es['pie.elegir'])).toBeTruthy();
    expect(screen.getByText(TEXTOS.es['pie.jugar'])).toBeTruthy();
  });
});
