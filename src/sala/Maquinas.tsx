import {useEffect, useRef, useState} from 'react';
import type {CSSProperties, MouseEvent} from 'react';
import type {Maquina, Textos} from '../catalogo/tipos.ts';
import type {Idioma} from '../i18n/textos.ts';
import {texto} from '../i18n/textos.ts';
import {captura} from './capturas.ts';
import {numeroDeFila, sinMovimiento} from './comun.ts';

/** Lo que tarda la sala en apagarse alrededor de la máquina elegida antes de salir hacia el juego. */
const APAGADO_MS = 180;

/** La descripción en el idioma de la sala; si la ficha no lo trae, la que tenga. */
function descripcion(textos: Textos, idioma: Idioma): string {
  return textos[idioma] ?? textos.es ?? textos.en ?? '';
}

/** Cuántas máquinas entran por fila, leído del layout: ↑ y ↓ saltan una fila entera. */
function columnas(lista: HTMLElement | null): number {
  if (!lista) return 1;
  return getComputedStyle(lista).gridTemplateColumns.split(' ').filter(Boolean).length || 1;
}

/** Las cuatro flechas en una sola tecla dibujada. */
function Flechas() {
  return (
    <svg className="tecla__flechas" viewBox="0 0 12 12" aria-hidden="true">
      <path d="M6 .8 8.2 3.6H3.8zM6 11.2 3.8 8.4h4.4zM.8 6l2.8-2.2v4.4zM11.2 6 8.4 8.2V3.8z" />
    </svg>
  );
}

/** Lo que muestra la pantalla de una máquina: el loop de la app, su captura o su número. */
function Pantalla({maquina, prendida}: {maquina: Maquina; prendida: boolean}) {
  if (prendida && maquina.vista) {
    return (
      <video
        className="maquina__imagen"
        src={maquina.vista}
        muted
        loop
        playsInline
        autoPlay={!sinMovimiento()}
        preload="metadata"
      />
    );
  }
  const imagen = captura(maquina.stack);
  if (imagen) return <img className="maquina__imagen" src={imagen.src} alt="" />;
  return <span className="maquina__relleno" data-numero={numeroDeFila(maquina.numero)} />;
}

interface Props {
  idioma: Idioma;
  maquinas: Maquina[];
  navegar: (url: string) => void;
  /** Avisa que la sala se apaga alrededor de la máquina elegida. */
  alApagarse: () => void;
}

export function Maquinas({idioma, maquinas, navegar, alApagarse}: Props) {
  const [cursor, setCursor] = useState(0);
  const lista = useRef<HTMLOListElement>(null);
  const enlaces = useRef<(HTMLAnchorElement | null)[]>([]);
  const enfocarCursor = useRef(false);
  const saliendo = useRef<number | undefined>(undefined);
  const elegida = maquinas[cursor];

  function mover(paso: number) {
    enfocarCursor.current = true;
    setCursor((actual) => Math.min(Math.max(actual + paso, 0), maquinas.length - 1));
  }

  function entrar(indice: number) {
    const maquina = maquinas[indice];
    if (!maquina || saliendo.current !== undefined) return;
    if (sinMovimiento()) {
      navegar(maquina.url);
      return;
    }
    alApagarse();
    saliendo.current = window.setTimeout(() => navegar(maquina.url), APAGADO_MS);
  }

  // Las flechas y el Enter andan desde que carga la sala, sin tener que entrar con Tab.
  useEffect(() => {
    function alApretar(evento: KeyboardEvent) {
      if (evento.defaultPrevented || evento.altKey || evento.ctrlKey || evento.metaKey) return;
      const pasos: Record<string, number> = {
        ArrowLeft: -1,
        ArrowRight: 1,
        ArrowUp: -columnas(lista.current),
        ArrowDown: columnas(lista.current),
      };
      const paso = pasos[evento.key];
      if (paso !== undefined) {
        evento.preventDefault();
        mover(paso);
      } else if (evento.key === 'Enter') {
        // También con el foco en una máquina: entra la del cursor, que es la que está prendida.
        evento.preventDefault();
        entrar(cursor);
      }
    }
    window.addEventListener('keydown', alApretar);
    return () => window.removeEventListener('keydown', alApretar);
  });

  useEffect(() => {
    if (!enfocarCursor.current) return;
    enfocarCursor.current = false;
    enlaces.current[cursor]?.focus();
  }, [cursor]);

  useEffect(() => {
    function alVolver(evento: PageTransitionEvent) {
      if (evento.persisted) saliendo.current = undefined;
    }
    window.addEventListener('pageshow', alVolver);
    return () => {
      window.removeEventListener('pageshow', alVolver);
      window.clearTimeout(saliendo.current);
    };
  }, []);

  function alClickear(evento: MouseEvent<HTMLAnchorElement>, indice: number) {
    // Con un modificador o la rueda, el navegador abre el link a su manera (otra pestaña).
    if (evento.button !== 0 || evento.metaKey || evento.ctrlKey || evento.shiftKey || evento.altKey) {
      return;
    }
    evento.preventDefault();
    entrar(indice);
  }

  const titulo =
    maquinas.length === 1
      ? texto(idioma, 'sala.titulo.una')
      : texto(idioma, 'sala.titulo', {n: maquinas.length});

  return (
    <>
      <header className="cabecera">
        <div>
          <h1 className="titulo">{titulo}</h1>
          <p className="bajada">{texto(idioma, 'sala.bajada')}</p>
        </div>
        {elegida && (
          <div className="ficha">
            <p className="ficha__nombre">
              <span className="numero">{numeroDeFila(elegida.numero)}</span> {elegida.nombre}
            </p>
            <p className="ficha__descripcion" id="ficha">
              {descripcion(elegida.descripcion, idioma)}
            </p>
          </div>
        )}
      </header>

      {maquinas.length === 0 ? (
        <p className="aviso">{texto(idioma, 'sala.vacia')}</p>
      ) : (
        <ol className="maquinas" ref={lista} aria-label={texto(idioma, 'sala.lista')}>
          {maquinas.map((maquina, indice) => (
            <li
              key={maquina.stack}
              className={`maquina${indice === cursor ? ' maquina--prendida' : ''}`}
              style={{'--luz': captura(maquina.stack)?.luz ?? '#edeef0'} as CSSProperties}
            >
              <a
                ref={(enlace) => {
                  enlaces.current[indice] = enlace;
                }}
                href={maquina.url}
                tabIndex={indice === cursor ? 0 : -1}
                aria-current={indice === cursor ? 'true' : undefined}
                aria-describedby="ficha"
                onMouseEnter={() => setCursor(indice)}
                onFocus={() => setCursor(indice)}
                onClick={(evento) => alClickear(evento, indice)}
              >
                <span className="maquina__pantalla">
                  <Pantalla maquina={maquina} prendida={indice === cursor} />
                </span>
                <span className="maquina__rotulo">
                  <span className="numero">{numeroDeFila(maquina.numero)}</span>{' '}
                  <span className="maquina__nombre">{maquina.nombre}</span>
                </span>
              </a>
            </li>
          ))}
        </ol>
      )}

      <p className="pie pie--teclado">
        <span className="tecla">
          <span className="solo-lectores">{texto(idioma, 'pie.flechas')}</span>
          <Flechas />
        </span>
        <span>{texto(idioma, 'pie.elegir')}</span>
        <span className="tecla tecla--ancha">{texto(idioma, 'pie.enter')}</span>
        <span>{texto(idioma, 'pie.jugar')}</span>
      </p>
      <p className="pie pie--tactil">{texto(idioma, 'pie.tactil')}</p>
    </>
  );
}
