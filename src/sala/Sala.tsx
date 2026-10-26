import {useEffect, useState} from 'react';
import {leerCatalogo} from '../catalogo/leer-catalogo.ts';
import type {Maquina} from '../catalogo/tipos.ts';
import type {Idioma} from '../i18n/textos.ts';
import {texto} from '../i18n/textos.ts';
import {Maquinas} from './Maquinas.tsx';
import './sala.css';

type Estado = {fase: 'arrancando'} | {fase: 'abierta'; maquinas: Maquina[]} | {fase: 'sin-luz'};

async function pedirCatalogo(senal: AbortSignal): Promise<Estado> {
  try {
    const respuesta = await fetch('/catalogo.json', {cache: 'no-cache', signal: senal});
    if (!respuesta.ok) return {fase: 'sin-luz'};
    const lectura = leerCatalogo(await respuesta.text());
    if (!lectura.ok) {
      console.warn(`catálogo: ${lectura.motivo}`);
      return {fase: 'sin-luz'};
    }
    for (const problema of lectura.problemas) {
      console.warn(`catálogo: ${problema.stack ?? '?'}: ${problema.motivo}`);
    }
    return {fase: 'abierta', maquinas: lectura.maquinas};
  } catch {
    return {fase: 'sin-luz'};
  }
}

function irA(url: string): void {
  window.location.assign(url);
}

interface Props {
  idioma: Idioma;
  /** Cómo se sale de la sala hacia un juego. Los tests la reemplazan. */
  navegar?: (url: string) => void;
}

export function Sala({idioma, navegar = irA}: Props) {
  const [estado, setEstado] = useState<Estado>({fase: 'arrancando'});
  const [entrando, setEntrando] = useState(false);

  useEffect(() => {
    const control = new AbortController();
    void pedirCatalogo(control.signal).then((siguiente) => {
      if (!control.signal.aborted) setEstado(siguiente);
    });
    return () => control.abort();
  }, []);

  // Al volver con "atrás", el navegador puede restaurar la página tal como quedó: a oscuras.
  useEffect(() => {
    function alVolver(evento: PageTransitionEvent) {
      if (evento.persisted) setEntrando(false);
    }
    window.addEventListener('pageshow', alVolver);
    return () => window.removeEventListener('pageshow', alVolver);
  }, []);

  return (
    <main className={`sala sala--${estado.fase}${entrando ? ' sala--entrando' : ''}`}>
      {estado.fase === 'arrancando' && (
        <p className="aviso" role="status">
          {texto(idioma, 'arranque.catalogo')}
        </p>
      )}

      {estado.fase === 'sin-luz' && (
        <div className="aviso" role="status">
          <p className="aviso__titulo">{texto(idioma, 'senal.titulo')}</p>
          <p>{texto(idioma, 'senal.detalle')}</p>
        </div>
      )}

      {estado.fase === 'abierta' && (
        <Maquinas
          idioma={idioma}
          maquinas={estado.maquinas}
          navegar={navegar}
          alApagarse={() => setEntrando(true)}
        />
      )}
    </main>
  );
}
