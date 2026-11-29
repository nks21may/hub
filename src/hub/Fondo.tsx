import {useEffect, useRef} from 'react';
import {sinMovimiento} from './movimiento.ts';
import type {Particula} from './particulas.ts';
import {
  alfa,
  apagar,
  azarConSemilla,
  derivar,
  empuje,
  encender,
  iluminacion,
  sembrar,
} from './particulas.ts';
import type {Punto} from './puntero.ts';
import {PUNTERO_DIBUJADO, acercar, paralaje} from './puntero.ts';

/** La semilla del polvo: el mismo cielo en cada visita. */
const SEMILLA = 2026;
/** Cuánto tiene que moverse el mouse en un cuadro, en píxeles, para encender del todo. */
const MOVIMIENTO_PLENO = 6;

/**
 * El cielo del fondo (ADR-0012): un navy casi negro con una sola fuente de luz arriba a la derecha,
 * un núcleo claro y un halo que cae largo (ADR-0020), un grano fino y un polvo de motas que deriva
 * solo hacia abajo a la izquierda (ADR-0013), se ve más cerca de la luz y se enciende por donde pasa
 * el mouse (o la flecha que se lleva el ganso, ADR-0014), deja estela y se apaga solo. Es decorado:
 * queda fuera del árbol de accesibilidad. Con el dedo el polvo deriva pero no reacciona; con
 * movimiento reducido se ve tenue y quieto.
 */
export function Fondo() {
  const quieto = sinMovimiento();
  const cielo = useRef<HTMLDivElement>(null);
  const lienzo = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = lienzo.current;
    const contexto = canvas?.getContext('2d');
    if (!canvas || !contexto) return;

    let particulas: Particula[] = [];
    let ancho = 0;
    let alto = 0;
    let escala = 1;
    let color = '';
    let cursor: Punto | undefined;
    let suave: Punto | undefined;
    let cuadro = 0;
    let antes = 0;

    function dibujar(ahora: number) {
      if (!contexto) return;
      contexto.setTransform(escala, 0, 0, escala, 0, 0);
      contexto.clearRect(0, 0, ancho, alto);
      contexto.fillStyle = color;
      const titila = cuadro !== 0;
      for (const p of particulas) {
        const titilo = titila ? 0.75 + 0.25 * Math.sin(p.fase + ahora / 700) : 1;
        const visible = alfa(p, iluminacion(p.x, p.y, ancho, alto), titilo);
        if (visible < 0.01) continue;
        const corrido = empuje(p, suave);
        const radio = p.tam * (1 + p.energia);
        const x = p.x + corrido.x;
        const y = p.y + corrido.y;
        // Una mota encendida lleva un halo tenue: se lee como polvo con luz, no como un punto duro.
        if (p.energia > 0.25) {
          contexto.globalAlpha = p.energia * 0.08;
          contexto.beginPath();
          contexto.arc(x, y, radio * 2.6, 0, Math.PI * 2);
          contexto.fill();
        }
        contexto.globalAlpha = visible;
        contexto.beginPath();
        contexto.arc(x, y, radio, 0, Math.PI * 2);
        contexto.fill();
      }
      contexto.globalAlpha = 1;
    }

    function medir() {
      if (!canvas) return;
      // La caja del canvas y no la ventana: la ventana incluye la barra de scroll.
      const caja = canvas.getBoundingClientRect();
      escala = Math.min(window.devicePixelRatio || 1, 2);
      ancho = caja.width;
      alto = caja.height;
      canvas.width = Math.round(ancho * escala);
      canvas.height = Math.round(alto * escala);
      // El color sale del token --particula, que el CSS le pone al canvas.
      color = getComputedStyle(canvas).color;
      particulas = sembrar(ancho, alto, azarConSemilla(SEMILLA));
      dibujar(performance.now());
    }

    function paso(ahora: number) {
      const segundos = Math.min((ahora - antes) / 1000, 0.1);
      antes = ahora;
      derivar(particulas, segundos, ancho, alto);
      if (cursor) {
        const previo = suave ?? cursor;
        suave = acercar(previo, cursor, segundos);
        const movido = Math.hypot(suave.x - previo.x, suave.y - previo.y);
        encender(particulas, suave, Math.min(1, movido / MOVIMIENTO_PLENO));
        const corrimiento = paralaje(suave, ancho, alto);
        cielo.current?.style.setProperty('--px', corrimiento.x.toFixed(3));
        cielo.current?.style.setProperty('--py', corrimiento.y.toFixed(3));
      }
      apagar(particulas, segundos);
      dibujar(ahora);
      // Sin pestaña a la vista el navegador deja de pedir cuadros: la deriva se pausa sola.
      cuadro = requestAnimationFrame(paso);
    }

    function alMover(evento: PointerEvent) {
      if (evento.pointerType === 'touch') return;
      // Mientras el ganso tiene el cursor, el puntero real se mueve escondido: el que cuenta es la
      // flecha, y el polvo no delata dónde está el otro (ADR-0019).
      if (document.documentElement.dataset.ganso === 'secuestro') return;
      cursor = {x: evento.clientX, y: evento.clientY};
    }

    // La flecha que se lleva el ganso cuenta como el puntero: el polvo se enciende por donde pasa.
    function alArrastrar(evento: Event) {
      const {x, y} = (evento as CustomEvent<Punto>).detail;
      cursor = {x, y};
    }

    function alSalir(evento: MouseEvent) {
      if (evento.relatedTarget) return;
      cursor = undefined;
      suave = undefined;
    }

    medir();
    window.addEventListener('resize', medir);
    if (!quieto) {
      window.addEventListener('pointermove', alMover);
      window.addEventListener(PUNTERO_DIBUJADO, alArrastrar);
      document.addEventListener('mouseout', alSalir);
      antes = performance.now();
      cuadro = requestAnimationFrame(paso);
    }
    return () => {
      window.removeEventListener('resize', medir);
      window.removeEventListener('pointermove', alMover);
      window.removeEventListener(PUNTERO_DIBUJADO, alArrastrar);
      document.removeEventListener('mouseout', alSalir);
      cancelAnimationFrame(cuadro);
    };
  }, [quieto]);

  return (
    <div className="cielo" ref={cielo} aria-hidden="true" data-quieto={quieto ? 'true' : 'false'}>
      <span className="cielo__luz cielo__luz--halo" />
      <span className="cielo__luz cielo__luz--nucleo" />
      <canvas className="cielo__polvo" ref={lienzo} />
      <svg className="cielo__grano">
        <filter id="grano-cielo">
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" stitchTiles="stitch" />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="100%" height="100%" filter="url(#grano-cielo)" />
      </svg>
    </div>
  );
}
