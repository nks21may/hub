import {useEffect, useMemo, useState} from 'react';
import {pedirCatalogo} from '../catalogo/pedir-catalogo.ts';
import type {Maquina} from '../catalogo/tipos.ts';
import type {Idioma} from '../i18n/textos.ts';
import type {Fase} from './Galeria.tsx';
import {Galeria} from './Galeria.tsx';
import {esDeNoche} from './hora.ts';
import {armarGaleria, MEDIDAS_AMPLIAS, MEDIDAS_ANGOSTAS} from './plano.ts';
import './mundo.css';

/** Cuándo la galería pasa a dos locales por piso: el celular, o una ventana alta y angosta. */
const CONSULTA_ANGOSTA = '(max-width: 759px), (max-aspect-ratio: 4/5)';
const UN_MINUTO = 60_000;

type Estado = {fase: 'abriendo'} | {fase: 'abierta'; maquinas: Maquina[]} | {fase: 'sin-luz'};

function consultar(consulta: string): boolean {
  return window.matchMedia?.(consulta).matches ?? false;
}

/**
 * De día o de noche según la hora de Córdoba. `?hora=noche` o `?hora=dia` la fijan, para mirar la
 * galería a cualquier hora.
 */
function deNocheAhora(): boolean {
  const pedida = new URLSearchParams(window.location.search).get('hora');
  if (pedida === 'noche') return true;
  if (pedida === 'dia') return false;
  return esDeNoche(new Date());
}

interface Props {
  idioma: Idioma;
  /** Cómo se sale de la galería hacia un proyecto. Los tests la reemplazan. */
  navegar?: (url: string) => void;
}

export function Mundo({idioma, navegar}: Props) {
  const [estado, setEstado] = useState<Estado>({fase: 'abriendo'});
  const [angosta, setAngosta] = useState(() => consultar(CONSULTA_ANGOSTA));
  const [noche, setNoche] = useState(deNocheAhora);

  useEffect(() => {
    const control = new AbortController();
    void pedirCatalogo(control.signal).then((maquinas) => {
      if (control.signal.aborted) return;
      setEstado(maquinas ? {fase: 'abierta', maquinas} : {fase: 'sin-luz'});
    });
    return () => control.abort();
  }, []);

  useEffect(() => {
    const consulta = window.matchMedia?.(CONSULTA_ANGOSTA);
    if (!consulta) return;
    const alCambiar = () => setAngosta(consulta.matches);
    consulta.addEventListener('change', alCambiar);
    return () => consulta.removeEventListener('change', alCambiar);
  }, []);

  useEffect(() => {
    const reloj = window.setInterval(() => setNoche(deNocheAhora()), UN_MINUTO);
    return () => window.clearInterval(reloj);
  }, []);

  const fase: Fase = estado.fase;
  const plano = useMemo(
    () =>
      armarGaleria(
        estado.fase === 'abierta' ? estado.maquinas : [],
        angosta ? 2 : 3,
        angosta ? MEDIDAS_ANGOSTAS : MEDIDAS_AMPLIAS,
      ),
    [estado, angosta],
  );

  return (
    <Galeria
      // Si cambia la forma de la galería, el caminante vuelve a la entrada.
      key={`${fase}-${plano.columnas}-${plano.niveles}`}
      idioma={idioma}
      plano={plano}
      fase={fase}
      angosta={angosta}
      noche={noche || fase === 'sin-luz'}
      navegar={navegar}
    />
  );
}
