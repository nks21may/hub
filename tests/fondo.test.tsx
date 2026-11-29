// @vitest-environment jsdom
import {cleanup, render} from '@testing-library/react';
import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest';
import {Fondo} from '../src/hub/Fondo.tsx';
import {PUNTERO_DIBUJADO} from '../src/hub/puntero.ts';

/** jsdom no trae matchMedia: el cielo lo usa para saber si tiene que quedarse quieto. */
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

/** Un contexto 2D de mentira, con lo que usan el cielo y sus sprites. */
function contextoDeMentira() {
  const degrade = () => ({addColorStop: vi.fn()});
  return {
    setTransform: vi.fn(),
    clearRect: vi.fn(),
    beginPath: vi.fn(),
    arc: vi.fn(),
    fill: vi.fn(),
    fillRect: vi.fn(),
    drawImage: vi.fn(),
    createRadialGradient: vi.fn(degrade),
    createLinearGradient: vi.fn(degrade),
    fillStyle: '',
    globalAlpha: 1,
    globalCompositeOperation: 'source-over',
  };
}

/** Un canvas 2D de mentira, y el pedido de cuadros espiado: devuelve el espía. */
function conCanvas(contexto = contextoDeMentira()) {
  vi.mocked(HTMLCanvasElement.prototype.getContext).mockReturnValue(
    contexto as unknown as CanvasRenderingContext2D,
  );
  const cuadros = vi.fn<(cuadro: FrameRequestCallback) => number>(() => 1);
  vi.stubGlobal('requestAnimationFrame', cuadros);
  vi.stubGlobal('cancelAnimationFrame', vi.fn());
  return cuadros;
}

// jsdom no trae canvas: getContext devuelve null, como en un navegador sin 2D.
beforeEach(() => {
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('el cielo del fondo', () => {
  it('es decorado: el cielo, sus luces y el polvo quedan fuera del árbol de accesibilidad', () => {
    movimientoReducido(false);
    const {container} = render(<Fondo />);
    const cielo = container.firstElementChild;
    expect(cielo?.getAttribute('aria-hidden')).toBe('true');
    expect(cielo?.getAttribute('data-quieto')).toBe('false');
    expect(cielo?.querySelector('canvas')).not.toBeNull();
  });

  it('tiene una sola fuente de luz: el halo y el núcleo', () => {
    movimientoReducido(false);
    const {container} = render(<Fondo />);
    const luces = [...container.querySelectorAll('.cielo__luz')].map((luz) => luz.className);
    expect(luces).toEqual(['cielo__luz cielo__luz--halo', 'cielo__luz cielo__luz--nucleo']);
  });

  it('con movimiento reducido, queda quieto', () => {
    movimientoReducido(true);
    const {container} = render(<Fondo />);
    expect(container.firstElementChild?.getAttribute('data-quieto')).toBe('true');
  });

  it('con movimiento, el polvo se anima solo, sin que nadie mueva el mouse', () => {
    movimientoReducido(false);
    const cuadros = conCanvas();
    render(<Fondo />);
    expect(cuadros).toHaveBeenCalled();
  });

  it('con movimiento reducido, el polvo se dibuja una vez y no pide cuadros', () => {
    movimientoReducido(true);
    const cuadros = conCanvas();
    render(<Fondo />);
    window.dispatchEvent(new MouseEvent('pointermove', {clientX: 200, clientY: 100}));
    expect(cuadros).not.toHaveBeenCalled();
  });

  it('dibuja las motas con sprites, y no con círculos', () => {
    movimientoReducido(true);
    const contexto = contextoDeMentira();
    conCanvas(contexto);
    vi.spyOn(HTMLCanvasElement.prototype, 'getBoundingClientRect').mockReturnValue({
      width: 800,
      height: 600,
    } as DOMRect);
    render(<Fondo />);
    expect(contexto.drawImage).toHaveBeenCalled();
    expect(contexto.arc).not.toHaveBeenCalled();
  });

  it('sin canvas, como en jsdom, no rompe: el mouse se mueve y no pasa nada', () => {
    movimientoReducido(false);
    render(<Fondo />);
    expect(() => {
      window.dispatchEvent(new MouseEvent('pointermove', {clientX: 200, clientY: 100}));
      window.dispatchEvent(new Event('resize'));
    }).not.toThrow();
  });

  it('la flecha que arrastra el ganso corre las luces y enciende el polvo, igual que el puntero', () => {
    movimientoReducido(false);
    const cuadros = conCanvas();
    const {container} = render(<Fondo />);
    const cielo = container.firstElementChild as HTMLElement;
    const paso = cuadros.mock.calls[0]?.[0];
    expect(paso).toBeDefined();

    paso?.(performance.now() + 16);
    expect(cielo.style.getPropertyValue('--px')).toBe('');

    window.dispatchEvent(new CustomEvent(PUNTERO_DIBUJADO, {detail: {x: 100, y: 100}}));
    paso?.(performance.now() + 32);
    expect(cielo.style.getPropertyValue('--px')).not.toBe('');
  });

  it('mientras el ganso tiene el cursor, el puntero real, que no se ve, no corre las luces ni enciende el polvo', () => {
    movimientoReducido(false);
    const cuadros = conCanvas();
    const {container} = render(<Fondo />);
    const cielo = container.firstElementChild as HTMLElement;
    const paso = cuadros.mock.calls[0]?.[0];
    expect(paso).toBeDefined();

    document.documentElement.dataset.ganso = 'secuestro';
    try {
      window.dispatchEvent(new MouseEvent('pointermove', {clientX: 200, clientY: 100}));
      paso?.(performance.now() + 16);
      expect(cielo.style.getPropertyValue('--px')).toBe('');
    } finally {
      delete document.documentElement.dataset.ganso;
    }
  });
});
