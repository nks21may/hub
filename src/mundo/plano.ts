import type {Maquina} from '../catalogo/tipos.ts';

/**
 * Las medidas de la galería, en módulos. Todo el corte vive en ese módulo: cada local mide lo
 * mismo, y la escena lo pasa a píxeles con un solo factor.
 */
export interface Medidas {
  /** El hall de la planta baja, a la izquierda de los locales. Cero si la entrada va abajo. */
  entrada: number;
  local: number;
  vidriera: number;
  puerta: number;
  /** La zona de las escaleras, a la derecha de los locales. */
  escalera: number;
  /** Si en esa zona entra una escalera mecánica o sólo un ascensor. */
  subida: 'escalera' | 'ascensor';
}

/** Escritorio: el hall con el directorio a la izquierda y tres locales por piso. */
export const MEDIDAS_AMPLIAS: Medidas = {
  entrada: 5,
  local: 5,
  vidriera: 3.8,
  puerta: 0.8,
  escalera: 4.5,
  subida: 'escalera',
};

/**
 * Celular: la entrada baja a la vereda, los locales se angostan para que entren dos por piso y una
 * escalera mecánica no entra parada: hay un ascensor.
 */
export const MEDIDAS_ANGOSTAS: Medidas = {
  entrada: 0,
  local: 4.8,
  vidriera: 4,
  puerta: 0.55,
  escalera: 2.2,
  subida: 'ascensor',
};

/** Lo que el caminante no puede atravesar en cada punta del piso: los muros de la galería. */
export const MURO = 0.5;

/** Un local de la galería. Sin máquina, se alquila. */
export interface Local {
  nivel: number;
  columna: number;
  maquina?: Maquina;
  /** El tramo del piso que ocupa, en módulos. */
  desde: number;
  hasta: number;
}

/**
 * Lo que sube de `desde` al piso de arriba: una escalera mecánica, en zigzag como una tijera, o un
 * ascensor, que sube y baja en el mismo lugar.
 */
export interface Escalera {
  desde: number;
  /** Dónde se sube en el piso `desde`. */
  pie: number;
  /** Dónde deja en el piso de arriba. */
  cabeza: number;
}

export interface Plano {
  columnas: number;
  niveles: number;
  medidas: Medidas;
  /** El largo de cada piso, de muro a muro. */
  ancho: number;
  locales: Local[];
  escaleras: Escalera[];
  inicio: {nivel: number; x: number};
}

/**
 * Arma la galería a partir de las máquinas del catálogo: un local por máquina, por número, de
 * izquierda a derecha y de abajo hacia arriba. Lo que sobra del último piso se alquila, y una
 * galería sin máquinas sigue en pie con un piso vacío.
 */
export function armarGaleria(
  maquinas: readonly Maquina[],
  columnas: number,
  medidas: Medidas = MEDIDAS_AMPLIAS,
): Plano {
  const porPiso = Math.max(1, Math.floor(columnas));
  const ordenadas = [...maquinas].sort((a, b) => a.numero - b.numero);
  const niveles = Math.max(1, Math.ceil(ordenadas.length / porPiso));
  const inicioEscalera = medidas.entrada + porPiso * medidas.local;
  const ancho = inicioEscalera + medidas.escalera;

  const locales: Local[] = [];
  for (let nivel = 0; nivel < niveles; nivel++) {
    for (let columna = 0; columna < porPiso; columna++) {
      const desde = medidas.entrada + columna * medidas.local;
      const local: Local = {nivel, columna, desde, hasta: desde + medidas.local};
      const maquina = ordenadas[nivel * porPiso + columna];
      if (maquina) local.maquina = maquina;
      locales.push(local);
    }
  }

  // En zigzag: la de los pisos pares sube hacia la derecha y la de los impares vuelve hacia la
  // izquierda, así cada una arranca donde dejó la anterior.
  const izquierda = inicioEscalera + MURO;
  const derecha = ancho - MURO * 2;
  const ascensor = inicioEscalera + medidas.escalera / 2;
  const escaleras: Escalera[] = Array.from({length: niveles - 1}, (_, desde) => {
    if (medidas.subida === 'ascensor') return {desde, pie: ascensor, cabeza: ascensor};
    return desde % 2 === 0
      ? {desde, pie: izquierda, cabeza: derecha}
      : {desde, pie: derecha, cabeza: izquierda};
  });

  // Con hall, arranca en la puerta a la calle, recién entrado; sin hall, frente al ascensor o al
  // pie de la escalera, donde no tapa ninguna vidriera.
  const inicio = {
    nivel: 0,
    x: medidas.entrada > 0 ? MURO + 0.45 : (escaleras[0]?.pie ?? MURO + 0.4),
  };
  return {columnas: porPiso, niveles, medidas, ancho, locales, escaleras, inicio};
}
