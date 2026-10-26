import {useEffect, useRef, useState} from 'react';
import type {CSSProperties, MouseEvent} from 'react';
import type {Maquina, Textos} from '../catalogo/tipos.ts';
import type {Idioma} from '../i18n/textos.ts';
import {texto} from '../i18n/textos.ts';
import {numeroDeFila, sinMovimiento} from '../placa/comun.ts';
import type {Caminante, Direccion} from './caminar.ts';
import {
  avanzar,
  cambiarDePiso,
  irA,
  localEnfrente,
  localPorTecla,
  nuevoCaminante,
  posicion,
} from './caminar.ts';
import {
  altoEscena,
  CARTEL,
  CIELO,
  frente,
  LOSA,
  MURO_CORTADO,
  PISO,
  SUBSUELO,
  suelo,
  techo,
  VEREDA,
} from './escena.ts';
import {Figura} from './Figura.tsx';
import {Arbol, Fondo} from './Fondo.tsx';
import type {Local, Plano} from './plano.ts';
import {MURO} from './plano.ts';
import {capturaDePrueba} from './vistas-de-prueba.ts';

/** Los estados con nombre de la galería: abriendo mientras llega el catálogo, y sin luz si no llega. */
export type Fase = 'abriendo' | 'abierta' | 'sin-luz';

/** Lo que tarda la vidriera en llenar la pantalla antes de salir hacia el proyecto. */
const ENTRADA_MS = 210;
/** El módulo más grande que se dibuja: en una pantalla enorme, sobra cielo. */
const M_MAXIMO = 84;

/** Una caja en módulos, para posicionar algo sobre el corte. */
function caja(x: number, y: number, ancho: number, alto: number): CSSProperties {
  return {
    left: `calc(var(--m) * ${x})`,
    top: `calc(var(--m) * ${y})`,
    width: `calc(var(--m) * ${ancho})`,
    height: `calc(var(--m) * ${alto})`,
  };
}

/** La descripción en el idioma de la galería; si la ficha no lo trae, la que tenga. */
function descripcion(textos: Textos, idioma: Idioma): string {
  return textos[idioma] ?? textos.es ?? textos.en ?? '';
}

function centro(local: Local): number {
  return (local.desde + local.hasta) / 2;
}

function irAlProyecto(url: string): void {
  window.location.assign(url);
}

/** El dibujo del corte: losas y muros cortados, paredes, zócalos, lámparas, el camino y escaleras. */
function Arquitectura({plano, angosta}: {plano: Plano; angosta: boolean}) {
  const ancho = plano.ancho;
  const alto = altoEscena(plano);
  const techoGaleria = CIELO + CARTEL;
  const planta = suelo(plano, 0);
  const portal = techo(plano, 0) + 1.1;
  const niveles = Array.from({length: plano.niveles}, (_, nivel) => nivel);

  return (
    <svg className="arquitectura" viewBox={`0 0 ${ancho} ${alto}`} preserveAspectRatio="none">
      <defs>
        <pattern id="granito" width="0.9" height="0.9" patternUnits="userSpaceOnUse">
          <rect className="granito" width="0.9" height="0.9" />
          <circle className="granito__pinta" cx="0.15" cy="0.2" r="0.035" />
          <circle className="granito__pinta granito__pinta--clara" cx="0.55" cy="0.12" r="0.03" />
          <circle className="granito__pinta" cx="0.7" cy="0.6" r="0.04" />
          <circle className="granito__pinta granito__pinta--clara" cx="0.3" cy="0.7" r="0.025" />
          <circle className="granito__pinta" cx="0.45" cy="0.42" r="0.02" />
        </pattern>
      </defs>

      {/* La fachada: la banda violeta que lleva las letras, con su remate. */}
      <rect className="fachada" x="0" y={CIELO + 0.12} width={ancho} height={CARTEL - 0.12} />
      <rect className="poche" x="-0.12" y={CIELO} width={ancho + 0.24} height="0.16" />

      {niveles.map((nivel) => {
        const arriba = techo(plano, nivel);
        const abajo = suelo(plano, nivel);
        return (
          <g key={nivel}>
            <rect className="pared" x={MURO_CORTADO} y={arriba} width={ancho - MURO_CORTADO * 2} height={abajo - arriba} />
            {plano.locales
              .filter((local) => local.nivel === nivel)
              .map((local) => (
                <rect
                  key={local.columna}
                  className="revestimiento"
                  x={local.desde + 0.04}
                  y={arriba + 0.18}
                  width={local.hasta - local.desde - 0.08}
                  height={abajo - arriba - 0.18}
                />
              ))}
            <rect className="zocalo" x={MURO_CORTADO} y={abajo - 0.3} width={ancho - MURO_CORTADO * 2} height="0.3" fill="url(#granito)" />
            {plano.locales
              .filter((local) => local.nivel === nivel)
              .map((local) => (
                <g key={local.columna} className="lampara">
                  <line x1={centro(local)} x2={centro(local)} y1={arriba} y2={arriba + 0.16} />
                  <ellipse cx={centro(local)} cy={arriba + 0.2} rx="0.32" ry="0.08" />
                </g>
              ))}
            <line className="camino" x1={MURO} x2={ancho - MURO} y1={abajo - 0.08} y2={abajo - 0.08} />
            {plano.locales
              .filter((local) => local.nivel === nivel && local.maquina)
              .map((local) => (
                <circle key={local.columna} className="camino__parada" cx={centro(local)} cy={abajo - 0.08} r="0.09" />
              ))}
            <rect className="poche" x="0" y={abajo} width={ancho} height={LOSA} />
            {!angosta && nivel > 0 && (
              <g className="bano">
                <rect className="bano__puerta" x="1.3" y={arriba + 1.3} width="1.25" height={abajo - arriba - 1.3} />
                <circle className="bano__picaporte" cx="2.35" cy={abajo - 1.5} r="0.06" />
              </g>
            )}
            {!angosta && nivel === 1 && <Kiosco arriba={arriba} abajo={abajo} />}
          </g>
        );
      })}

      {!angosta && (
        <g className="hall">
          <rect className="calle-afuera" x={MURO_CORTADO} y={portal} width="1.15" height={planta - portal} />
          <rect className="portal__marco" x={MURO_CORTADO} y={portal} width="1.15" height={planta - portal} />
          <rect className="portal__hoja" x={MURO_CORTADO + 0.06} y={portal + 0.06} width="0.24" height={planta - portal - 0.06} />
          <rect className="portal__hoja" x={MURO_CORTADO + 0.85} y={portal + 0.06} width="0.24" height={planta - portal - 0.06} />
          <rect className="felpudo" x={MURO_CORTADO + 0.1} y={planta - 0.06} width="1.4" height="0.06" />
        </g>
      )}

      {plano.medidas.subida === 'ascensor' && plano.escaleras.length > 0 && (
        <g className="ascensor">
          <rect
            className="ascensor__hueco"
            x={(plano.escaleras[0]?.pie ?? 0) - 0.75}
            y={techo(plano, plano.niveles - 1)}
            width="1.5"
            height={planta - techo(plano, plano.niveles - 1)}
          />
          {niveles.map((nivel) => (
            <rect
              key={nivel}
              className="ascensor__puerta"
              x={(plano.escaleras[0]?.pie ?? 0) - 0.55}
              y={suelo(plano, nivel) - 2.3}
              width="1.1"
              height="2.3"
            />
          ))}
        </g>
      )}

      {plano.medidas.subida === 'escalera' &&
        plano.escaleras.map((escalera) => {
          // De abajo hacia arriba, con un descanso plano en cada punta.
          const sentido = Math.sign(escalera.cabeza - escalera.pie);
          const x1 = escalera.pie;
          const y1 = suelo(plano, escalera.desde);
          const x2 = escalera.cabeza;
          const y2 = suelo(plano, escalera.desde + 1);
          // Donde el fondo de la estructura toca el piso de abajo.
          const corte = x1 + ((x2 - x1) * 0.75) / (y1 - y2);
          const tramo = (desplazamiento: number) =>
            `M${x1 - sentido * 0.45} ${y1 - desplazamiento} L${x1} ${y1 - desplazamiento} ` +
            `L${x2} ${y2 - desplazamiento} L${x2 + sentido * 0.35} ${y2 - desplazamiento}`;
          return (
            <g key={escalera.desde} className="escalera">
              <path
                className="escalera__vidrio"
                d={`${tramo(0.08)} L${x2 + sentido * 0.35} ${y2 - 1.05} L${x2} ${y2 - 1.05} L${x1} ${y1 - 1.05} L${x1 - sentido * 0.45} ${y1 - 1.05}Z`}
              />
              <path
                className="escalera__cuerpo"
                d={`${tramo(0)} L${x2 + sentido * 0.35} ${y2 + 0.75} L${x2} ${y2 + 0.75} L${corte} ${y1}Z`}
              />
              <path className="escalera__peldanos" d={tramo(0.06)} />
              <path className="escalera__baranda" d={tramo(1.05)} />
            </g>
          );
        })}

      {/* El techo, los muros de las puntas (con el portal a la calle en la planta baja) y el subsuelo. */}
      <rect className="poche" x="0" y={techoGaleria} width={ancho} height={LOSA} />
      <rect className="poche" x="0" y={techoGaleria} width={MURO_CORTADO} height={portal - techoGaleria} />
      <rect className="poche" x={ancho - MURO_CORTADO} y={techoGaleria} width={MURO_CORTADO} height={portal - techoGaleria} />
      <rect className="umbral" x="0" y={planta} width={ancho} height={LOSA + SUBSUELO} />
    </svg>
  );
}

/** El kiosco del primer piso: el toldo a rayas, el mostrador y la vitrina de golosinas. */
function Kiosco({arriba, abajo}: {arriba: number; abajo: number}) {
  const golosinas = [
    ['golosina golosina--a', 0],
    ['golosina golosina--b', 0.3],
    ['golosina golosina--c', 0.6],
    ['golosina golosina--a', 0.9],
    ['golosina golosina--b', 1.2],
  ] as const;
  return (
    <g className="kiosco">
      <rect className="kiosco__toldo" x="2.85" y={arriba + 1.25} width="1.95" height="0.42" />
      {[0, 1, 2, 3, 4].map((raya) => (
        <rect key={raya} className="kiosco__raya" x={2.85 + raya * 0.39} y={arriba + 1.25} width="0.195" height="0.42" />
      ))}
      <rect className="kiosco__vitrina" x="3" y={abajo - 1.95} width="1.65" height="0.7" />
      {golosinas.map(([clase, x], indice) => (
        <rect key={indice} className={clase} x={3.12 + x} y={abajo - 1.62} width="0.22" height="0.3" rx="0.04" />
      ))}
      <rect className="kiosco__mostrador" x="2.95" y={abajo - 1.25} width="1.75" height="1.25" />
    </g>
  );
}

/** Lo que muestra la vidriera: el loop de la app si lo sirve, la captura de prueba, o el nombre. */
function Vidrio({maquina, idioma}: {maquina: Maquina; idioma: Idioma}) {
  const captura = capturaDePrueba(maquina.stack);
  if (maquina.vista) {
    return (
      <video
        src={maquina.vista}
        muted
        loop
        playsInline
        autoPlay={!sinMovimiento()}
        preload="metadata"
      />
    );
  }
  if (captura) {
    return (
      <>
        <img src={captura} alt="" decoding="async" draggable={false} />
        <span className="vidrio__calco">{texto(idioma, 'galeria.captura')}</span>
      </>
    );
  }
  return <span className="vidrio__relleno">{maquina.nombre}</span>;
}

interface Entrando {
  maquina: Maquina;
  rect: {x: number; y: number; ancho: number; alto: number};
}

interface Props {
  idioma: Idioma;
  plano: Plano;
  fase: Fase;
  /** Celular: dos locales por piso y el directorio abajo. */
  angosta: boolean;
  noche: boolean;
  /** Cómo se sale de la galería hacia un proyecto. Los tests la reemplazan. */
  navegar?: (url: string) => void;
}

export function Galeria({idioma, plano, fase, angosta, noche, navegar = irAlProyecto}: Props) {
  const sitio = useRef<HTMLDivElement>(null);
  const escena = useRef<HTMLDivElement>(null);
  const vidrios = useRef(new Map<string, HTMLElement>());
  const [area, setArea] = useState({ancho: 1024, alto: 640});
  const [caminante, setCaminante] = useState<Caminante>(() => nuevoCaminante(plano));
  const [resaltado, setResaltado] = useState<string | undefined>(undefined);
  const [entrando, setEntrando] = useState<Entrando | undefined>(undefined);
  const [teclasApretadas, setTeclasApretadas] = useState(false);
  const ultimo = useRef(caminante);
  const direccion = useRef<Direccion>(0);
  const teclas = useRef(new Set<'izquierda' | 'derecha'>());
  const saliendo = useRef<number | undefined>(undefined);

  const lado = angosta ? VEREDA.angosta : VEREDA.amplia;
  const alto = altoEscena(plano);
  const m = angosta
    ? area.ancho / (plano.ancho + lado * 2)
    : Math.min(area.ancho / (plano.ancho + lado * 2), area.alto / alto, M_MAXIMO);
  const enMovimiento = teclasApretadas || Boolean(caminante.destino || caminante.viaje);
  const abierta = fase === 'abierta';
  const maquinas = plano.locales.flatMap((local) => (local.maquina ? [local.maquina] : []));

  useEffect(() => {
    ultimo.current = caminante;
  });

  useEffect(() => {
    const elemento = sitio.current;
    if (!elemento || typeof ResizeObserver === 'undefined') return;
    const observador = new ResizeObserver(([entrada]) => {
      if (entrada) setArea({ancho: entrada.contentRect.width, alto: entrada.contentRect.height});
    });
    observador.observe(elemento);
    return () => observador.disconnect();
  }, []);

  // El paso a paso corre sólo mientras hay algo que mover: una tecla, un lugar pedido o la escalera.
  useEffect(() => {
    if (!enMovimiento) return;
    let cuadro = 0;
    let antes = performance.now();
    function paso(ahora: number) {
      const dt = (ahora - antes) / 1000;
      antes = ahora;
      setCaminante((actual) => avanzar(actual, plano, direccion.current, dt));
      cuadro = requestAnimationFrame(paso);
    }
    cuadro = requestAnimationFrame(paso);
    return () => cancelAnimationFrame(cuadro);
  }, [enMovimiento, plano]);

  function entrar(local: Local | undefined) {
    const maquina = local?.maquina;
    if (!maquina || saliendo.current !== undefined) return;
    if (sinMovimiento()) {
      navegar(maquina.url);
      return;
    }
    const vidrio = vidrios.current.get(maquina.stack)?.getBoundingClientRect();
    if (vidrio) {
      setEntrando({maquina, rect: {x: vidrio.left, y: vidrio.top, ancho: vidrio.width, alto: vidrio.height}});
    }
    saliendo.current = window.setTimeout(() => navegar(maquina.url), ENTRADA_MS);
  }

  // Las teclas andan desde que carga la galería, sin tener que entrar con Tab.
  useEffect(() => {
    function actualizarDireccion() {
      const {current} = teclas;
      direccion.current = ((current.has('derecha') ? 1 : 0) - (current.has('izquierda') ? 1 : 0)) as Direccion;
      setTeclasApretadas(current.size > 0);
    }
    function ladoDeTecla(tecla: string): 'izquierda' | 'derecha' | undefined {
      if (tecla === 'ArrowLeft' || tecla === 'a' || tecla === 'A') return 'izquierda';
      if (tecla === 'ArrowRight' || tecla === 'd' || tecla === 'D') return 'derecha';
      return undefined;
    }
    function alApretar(evento: KeyboardEvent) {
      if (evento.defaultPrevented || evento.altKey || evento.ctrlKey || evento.metaKey) return;
      const haciaUnLado = ladoDeTecla(evento.key);
      if (haciaUnLado) {
        evento.preventDefault();
        teclas.current.add(haciaUnLado);
        actualizarDireccion();
        return;
      }
      if (['ArrowUp', 'ArrowDown', 'w', 'W', 's', 'S'].includes(evento.key)) {
        evento.preventDefault();
        const paso = evento.key === 'ArrowUp' || evento.key.toLowerCase() === 'w' ? 1 : -1;
        setCaminante((actual) => cambiarDePiso(actual, plano, paso));
        return;
      }
      if (evento.key === 'Enter') {
        // Sobre un link del directorio, el Enter es el del link.
        if (evento.target instanceof Element && evento.target.closest('a, button')) return;
        evento.preventDefault();
        entrar(localEnfrente(ultimo.current, plano));
        return;
      }
      const local = localPorTecla(evento.key, plano);
      if (local) {
        evento.preventDefault();
        entrar(local);
      }
    }
    function alSoltar(evento: KeyboardEvent) {
      const haciaUnLado = ladoDeTecla(evento.key);
      if (!haciaUnLado) return;
      teclas.current.delete(haciaUnLado);
      actualizarDireccion();
      if (teclas.current.size === 0) setCaminante((actual) => avanzar(actual, plano, 0, 0));
    }
    function alPerderFoco() {
      teclas.current.clear();
      actualizarDireccion();
    }
    window.addEventListener('keydown', alApretar);
    window.addEventListener('keyup', alSoltar);
    window.addEventListener('blur', alPerderFoco);
    return () => {
      window.removeEventListener('keydown', alApretar);
      window.removeEventListener('keyup', alSoltar);
      window.removeEventListener('blur', alPerderFoco);
    };
  });

  // Al volver con "atrás", el navegador puede restaurar la página tal como quedó: entrando.
  useEffect(() => {
    function alVolver(evento: PageTransitionEvent) {
      if (!evento.persisted) return;
      saliendo.current = undefined;
      setEntrando(undefined);
    }
    window.addEventListener('pageshow', alVolver);
    return () => {
      window.removeEventListener('pageshow', alVolver);
      window.clearTimeout(saliendo.current);
    };
  }, []);

  function alClickear(evento: MouseEvent<HTMLAnchorElement>, local: Local) {
    // Con un modificador o la rueda, el navegador abre el link a su manera (otra pestaña).
    if (evento.button !== 0 || evento.metaKey || evento.ctrlKey || evento.shiftKey || evento.altKey) {
      return;
    }
    evento.preventDefault();
    entrar(local);
  }

  function alTocarElPiso(evento: MouseEvent<HTMLDivElement>, nivel: number) {
    const borde = escena.current?.getBoundingClientRect();
    if (!borde || m <= 0) return;
    setCaminante((actual) => irA(actual, plano, nivel, (evento.clientX - borde.left) / m));
  }

  function acercarse(local: Local) {
    setResaltado(local.maquina?.stack);
    setCaminante((actual) => irA(actual, plano, local.nivel, centro(local)));
  }

  const enfrente = localEnfrente(caminante, plano);
  const foco = plano.locales.find(
    (local) => local.maquina && local.maquina.stack === (resaltado ?? enfrente?.maquina?.stack),
  );
  const donde = posicion(caminante);
  const conteo =
    maquinas.length === 0
      ? texto(idioma, 'galeria.locales.cero')
      : maquinas.length === 1
        ? texto(idioma, 'galeria.locales.uno')
        : texto(idioma, 'galeria.locales', {n: maquinas.length});
  const primeraEscalera = plano.escaleras[0];

  const directorio = abierta && maquinas.length > 0 && (
    <nav
      className={`directorio${angosta ? ' directorio--abajo' : ''}`}
      aria-label={texto(idioma, 'galeria.directorio')}
      style={angosta ? undefined : caja(1.85, techo(plano, 0) + 0.75, 2.85, 2.75)}
    >
      <p className="directorio__titulo" aria-hidden="true">
        {texto(idioma, 'galeria.directorio')}
      </p>
      <ol>
        {plano.locales.map((local) =>
          local.maquina ? (
            <li key={local.maquina.stack}>
              <a
                href={local.maquina.url}
                className={foco === local ? 'directorio__fila--foco' : undefined}
                onMouseEnter={() => setResaltado(local.maquina?.stack)}
                onMouseLeave={() => setResaltado(undefined)}
                onFocus={() => acercarse(local)}
                onBlur={() => setResaltado(undefined)}
                onClick={(evento) => alClickear(evento, local)}
              >
                <span className="directorio__numero">{numeroDeFila(local.maquina.numero)}</span>{' '}
                <span className="directorio__nombre">{local.maquina.nombre}</span>
              </a>
            </li>
          ) : null,
        )}
      </ol>
    </nav>
  );

  return (
    <main
      className={`mundo${angosta ? ' mundo--angosta' : ''}`}
      data-fase={fase}
      data-hora={noche ? 'noche' : 'dia'}
      style={
        {
          '--m': `${m}px`,
          '--desvio': (donde.x - plano.ancho / 2).toFixed(3),
          '--suelo': LOSA + SUBSUELO,
        } as CSSProperties
      }
    >
      <div className="sitio" ref={sitio} style={angosta ? {height: alto * m} : undefined}>
        <Fondo ancho={area.ancho / m + 8} alto={suelo(plano, 0) - CIELO - CARTEL} />
        <div className="escena" ref={escena} style={{width: plano.ancho * m, height: alto * m}}>
          <div className="arbol-lugar" style={caja(angosta ? -1.4 : 0.2, -0.25, 8, 7)}>
            <Arbol especie="jacaranda" />
          </div>
          <div className="arbol-lugar" style={caja(plano.ancho - 2.4, suelo(plano, 0) - 5.6, 6.4, 5.6)}>
            <Arbol especie="tipa" />
          </div>

          <Arquitectura plano={plano} angosta={angosta} />

          <h1 className="cartel" style={caja(plano.ancho * 0.05, CIELO + 0.3, plano.ancho * 0.9, CARTEL - 0.45)}>
            <span className="cartel__nombre">{texto(idioma, 'galeria.nombre')}</span>{' '}
            <span className="cartel__conteo">{conteo}</span>
          </h1>

          {Array.from({length: plano.niveles}, (_, nivel) => (
            <div
              key={nivel}
              className="piso-tocable"
              aria-hidden="true"
              style={caja(MURO, techo(plano, nivel), plano.ancho - MURO * 2, PISO - LOSA)}
              onClick={(evento) => alTocarElPiso(evento, nivel)}
            />
          ))}

          {plano.locales.map((local, indice) => {
            const partes = frente(local, plano.medidas, plano);
            const base = {x: partes.marquesina.x, y: partes.marquesina.y};
            const relativa = (parte: {x: number; y: number; ancho: number; alto: number}) =>
              caja(parte.x - base.x, parte.y - base.y, parte.ancho, parte.alto);
            const lugar = caja(
              base.x,
              base.y,
              partes.marquesina.ancho,
              suelo(plano, local.nivel) - base.y,
            );
            const {maquina} = local;

            if (!maquina) {
              return (
                <div
                  key={`${local.nivel}-${local.columna}`}
                  className={`local ${abierta ? 'local--alquila' : 'local--cerrado'}`}
                  style={lugar}
                  aria-hidden={abierta ? undefined : 'true'}
                >
                  <span className="marquesina marquesina--vacia" style={relativa(partes.marquesina)} />
                  <span className="vidrio vidrio--blanqueado" style={relativa(partes.vidrio)}>
                    {abierta && (
                      <span className="aviso">
                        <span className="aviso__titulo">{texto(idioma, 'galeria.alquila')}</span>
                        <span className="aviso__detalle">{texto(idioma, 'galeria.alquila.detalle')}</span>
                      </span>
                    )}
                  </span>
                  <span className="puerta" style={relativa(partes.puerta)} />
                  {!abierta && (
                    <span
                      className="persiana persiana--baja"
                      style={caja(
                        partes.vidrio.x - base.x,
                        partes.vidrio.y - base.y,
                        partes.puerta.x + partes.puerta.ancho - partes.vidrio.x,
                        partes.puerta.alto,
                      )}
                    />
                  )}
                </div>
              );
            }

            const resaltada = foco === local;
            return (
              <a
                key={maquina.stack}
                href={maquina.url}
                className={`local vidriera${resaltada ? ' vidriera--resaltada' : ''}`}
                style={{...lugar, '--orden': indice} as CSSProperties}
                aria-hidden="true"
                tabIndex={-1}
                draggable={false}
                onMouseEnter={() => setResaltado(maquina.stack)}
                onMouseLeave={() => setResaltado(undefined)}
                onClick={(evento) => alClickear(evento, local)}
              >
                <span className="marquesina" style={relativa(partes.marquesina)}>
                  <span className="marquesina__nombre" style={{'--largo': maquina.nombre.length} as CSSProperties}>
                    {maquina.nombre}
                  </span>
                </span>
                <span
                  className="luz"
                  style={relativa({
                    x: partes.vidrio.x - 0.3,
                    y: partes.vidrio.y - 0.14,
                    ancho: partes.vidrio.ancho + 0.6,
                    alto: suelo(plano, local.nivel) - partes.vidrio.y + 0.14,
                  })}
                />
                <span
                  className="vidrio"
                  style={relativa(partes.vidrio)}
                  ref={(elemento) => {
                    if (elemento) vidrios.current.set(maquina.stack, elemento);
                    else vidrios.current.delete(maquina.stack);
                  }}
                >
                  <Vidrio maquina={maquina} idioma={idioma} />
                </span>
                <span className="puerta" style={relativa(partes.puerta)}>
                  <span className="puerta__hoja">
                    <span className="puerta__numero">{numeroDeFila(maquina.numero)}</span>
                  </span>
                </span>
                <span
                  className="persiana persiana--sube"
                  style={caja(
                    partes.vidrio.x - base.x,
                    partes.vidrio.y - base.y,
                    partes.puerta.x + partes.puerta.ancho - partes.vidrio.x,
                    partes.puerta.alto,
                  )}
                />
              </a>
            );
          })}

          {!angosta && directorio}

          {!angosta && plano.niveles > 1 && (
            <>
              <p className="papel papel--bano" aria-hidden="true" style={caja(1.12, techo(plano, 1) + 1.7, 1.6, 0.9)}>
                {texto(idioma, 'galeria.cartel.bano')}
              </p>
              <p className="chapa chapa--kiosco" aria-hidden="true" style={caja(3.05, techo(plano, 1) + 0.55, 1.55, 0.5)}>
                {texto(idioma, 'galeria.kiosco')}
              </p>
            </>
          )}

          {abierta && (
            <p
              className="placa"
              style={
                angosta && primeraEscalera
                  ? caja(primeraEscalera.pie - 0.85, techo(plano, 0) + 0.35, 1.7, 1.05)
                  : caja(MURO_CORTADO + 0.02, techo(plano, 0) + 0.25, 1.32, 0.72)
              }
            >
              {texto(idioma, 'galeria.horario')}
            </p>
          )}

          {angosta && primeraEscalera && abierta && (
            <p
              className="papel papel--bhop"
              style={caja(primeraEscalera.pie - 0.85, techo(plano, plano.niveles - 1) + 0.3, 1.7, 1.6)}
            >
              <span>{texto(idioma, 'galeria.cartel.ascensor')}</span>
              <span className="papel__firma">— {texto(idioma, 'galeria.cartel.firma')}</span>
            </p>
          )}

          {angosta && primeraEscalera && abierta && plano.niveles > 2 && (
            <p
              className="papel papel--traba"
              aria-hidden="true"
              style={caja(primeraEscalera.pie - 0.85, techo(plano, 1) + 0.35, 1.7, 1.25)}
            >
              {texto(idioma, 'galeria.cartel.traba')}
            </p>
          )}

          {!angosta && primeraEscalera && abierta && (
            <p
              className="papel papel--bhop"
              style={caja(primeraEscalera.pie - 0.45, techo(plano, 0) + 0.12, 1.8, 1.08)}
            >
              <span>{texto(idioma, 'galeria.cartel.bhop')}</span>
              <span className="papel__firma">— {texto(idioma, 'galeria.cartel.firma')}</span>
            </p>
          )}

          {fase === 'abriendo' && (
            <p className="estado estado--abriendo" role="status" style={caja(plano.ancho * 0.22, techo(plano, 0) + 1.2, plano.ancho * 0.56, 1.4)}>
              {texto(idioma, 'galeria.abriendo')}
            </p>
          )}
          {fase === 'sin-luz' && (
            <div className="estado estado--sin-luz" role="status" style={caja(plano.ancho * 0.25, techo(plano, 0) + 0.7, plano.ancho * 0.5, 2.6)}>
              <p className="estado__titulo">{texto(idioma, 'galeria.sin-luz')}</p>
              <p className="estado__detalle">{texto(idioma, 'galeria.sin-luz.detalle')}</p>
            </div>
          )}

          {plano.medidas.subida === 'ascensor' && primeraEscalera && (
            <div
              className="cabina"
              aria-hidden="true"
              style={
                {
                  ...caja(primeraEscalera.pie - 0.62, 0, 1.24, 2.45),
                  '--y': suelo(plano, donde.nivel),
                } as CSSProperties
              }
            />
          )}

          {abierta && (
            <div
              className={`caminante${caminante.andando ? ' caminante--andando' : ''}`}
              aria-hidden="true"
              style={{'--x': donde.x, '--y': suelo(plano, donde.nivel)} as CSSProperties}
            >
              <span className="caminante__aca">{texto(idioma, 'galeria.aca')}</span>
              <Figura andando={caminante.andando} mirando={caminante.mirando} />
            </div>
          )}
        </div>
      </div>

      <footer className="pie">
        <p className="calle" aria-hidden="true">
          {texto(idioma, 'galeria.calle')}
        </p>
        <p className="cartelera" aria-live="polite">
          {!foco && abierta && (
            <span className="cartelera__descripcion">{texto(idioma, 'galeria.bienvenida')}</span>
          )}
          {foco?.maquina && (
            <>
              <span className="cartelera__local">
                {texto(idioma, 'galeria.local')} {numeroDeFila(foco.maquina.numero)}
              </span>{' '}
              <span className="cartelera__nombre">{foco.maquina.nombre}</span>{' '}
              <span className="cartelera__descripcion">{descripcion(foco.maquina.descripcion, idioma)}</span>
            </>
          )}
        </p>
        {angosta && directorio}
        {abierta && (
          <>
            <p className="ayuda ayuda--teclado">
              <span className="ayuda__par">
                <span className="tecla">
                  <span className="solo-lectores">{texto(idioma, 'galeria.ayuda.flechas')}</span>
                  <Flecha giro={-90} />
                </span>
                <span className="tecla" aria-hidden="true">
                  <Flecha giro={90} />
                </span>
                {texto(idioma, 'galeria.ayuda.caminar')}
              </span>
              <span className="ayuda__par">
                <span className="tecla">
                  <span className="solo-lectores">{texto(idioma, 'galeria.ayuda.pisos')}</span>
                  <Flecha giro={0} />
                </span>
                <span className="tecla" aria-hidden="true">
                  <Flecha giro={180} />
                </span>
                {texto(idioma, 'galeria.ayuda.piso')}
              </span>
              <span className="ayuda__par">
                <span className="tecla tecla--ancha">{texto(idioma, 'galeria.ayuda.enter')}</span>
                {texto(idioma, 'galeria.ayuda.entrar')}
              </span>
              <span className="ayuda__par">
                <span className="tecla tecla--ancha">{texto(idioma, 'galeria.ayuda.numero')}</span>
                {texto(idioma, 'galeria.ayuda.directo')}
              </span>
            </p>
            <p className="ayuda ayuda--tactil">{texto(idioma, 'galeria.ayuda.tactil')}</p>
          </>
        )}
      </footer>

      {entrando && (
        <div
          className="entrando"
          aria-hidden="true"
          style={
            {
              '--desde-x': `${entrando.rect.x}px`,
              '--desde-y': `${entrando.rect.y}px`,
              '--desde-ancho': `${entrando.rect.ancho}px`,
              '--desde-alto': `${entrando.rect.alto}px`,
            } as CSSProperties
          }
        >
          <Vidrio maquina={entrando.maquina} idioma={idioma} />
        </div>
      )}
    </main>
  );
}

/** Una flecha para las teclas de la ayuda, dibujada y no tipeada. */
function Flecha({giro}: {giro: number}) {
  return (
    <svg className="tecla__flecha" viewBox="0 0 10 10" style={{transform: `rotate(${giro}deg)`}} aria-hidden="true">
      <path d="M5 1 9.2 5.6H6.6V9H3.4V5.6H.8z" />
    </svg>
  );
}
