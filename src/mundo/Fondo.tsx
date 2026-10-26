/**
 * Los planos de atrás: las sierras y los edificios de enfrente, a todo el ancho de la ventana. Se
 * corren a distinta velocidad cuando el caminante camina (la profundidad sale de planos, no de
 * sombras). Todo en módulos: el `viewBox` mide lo que se ve, así un módulo es un módulo en todos lados.
 */

/** Un ruido determinístico: las sierras son las mismas en cada visita. */
function ondas(x: number, semilla: number): number {
  return (
    Math.sin(x * 0.21 + semilla) * 0.9 +
    Math.sin(x * 0.53 + semilla * 2.3) * 0.45 +
    Math.sin(x * 1.31 + semilla * 0.7) * 0.18
  );
}

function sierra(ancho: number, alto: number, base: number, amplitud: number, semilla: number) {
  const puntos: string[] = [];
  for (let x = -2; x <= ancho + 2; x += 0.5) {
    puntos.push(`${x.toFixed(2)},${(base - (ondas(x, semilla) + 1.5) * amplitud).toFixed(2)}`);
  }
  return `M-2,${alto} L${puntos.join(' L')} L${ancho + 2},${alto} Z`;
}

/** Los edificios de enfrente: anchos y alturas de una lista fija, repetida. */
const VECINOS = [
  [3.2, 5.5],
  [2.4, 7.8],
  [4.1, 4.2],
  [2.8, 9.1],
  [3.6, 6.4],
  [2.2, 3.6],
  [4.4, 8.2],
  [3, 5.1],
] as const;

interface Props {
  /** Lo que se ve de ancho, en módulos. */
  ancho: number;
  /** De la línea de la vereda al techo de la galería, en módulos. */
  alto: number;
}

export function Fondo({ancho, alto}: Props) {
  const altoSierras = alto + 3;
  const vecinos: {x: number; ancho: number; alto: number}[] = [];
  for (let x = -4, i = 0; x < ancho + 4; i++) {
    const [anchoVecino, altoVecino] = VECINOS[i % VECINOS.length] ?? [3, 5];
    vecinos.push({x, ancho: anchoVecino, alto: altoVecino});
    x += anchoVecino + 0.15;
  }

  return (
    <div className="fondo" aria-hidden="true">
      <svg
        className="fondo__plano fondo__plano--sierras"
        viewBox={`0 0 ${ancho} ${altoSierras}`}
        preserveAspectRatio="none"
        style={{height: `calc(var(--m) * ${altoSierras})`}}
      >
        <path className="sierra sierra--lejos" d={sierra(ancho, altoSierras, 3.4, 0.9, 1.7)} />
        <path className="sierra sierra--cerca" d={sierra(ancho, altoSierras, 5.2, 0.7, 4.1)} />
      </svg>
      <svg
        className="fondo__plano fondo__plano--vecinos"
        viewBox={`0 0 ${ancho} 10`}
        preserveAspectRatio="none"
        style={{height: 'calc(var(--m) * 10)'}}
      >
        <defs>
          <pattern id="ventanas" width="1.2" height="1.4" patternUnits="userSpaceOnUse">
            <rect className="vecino__ventana" x="0.35" y="0.4" width="0.5" height="0.65" />
          </pattern>
        </defs>
        {vecinos.map((vecino) => (
          <g key={vecino.x}>
            <rect
              className="vecino"
              x={vecino.x}
              y={10 - vecino.alto}
              width={vecino.ancho}
              height={vecino.alto}
            />
            <rect
              x={vecino.x}
              y={10 - vecino.alto + 0.4}
              width={vecino.ancho}
              height={vecino.alto - 1.2}
              fill="url(#ventanas)"
            />
          </g>
        ))}
      </svg>
    </div>
  );
}

/**
 * Un árbol de Córdoba: el jacarandá violeta de octubre o la tipa, los dos con la copa ancha y
 * chata de paraguas. Se dibuja con el origen al pie del tronco.
 */
const COPA = [
  [-3.1, -3.7, 0.65],
  [-2.4, -4.4, 0.9],
  [-1.3, -5, 1.05],
  [0, -5.3, 1.15],
  [1.3, -5.05, 1.05],
  [2.4, -4.5, 0.9],
  [3.1, -3.8, 0.65],
  [-1.6, -3.9, 0.85],
  [0, -4.2, 1],
  [1.6, -3.95, 0.85],
] as const;

const FLORES = [
  [-2.6, -4.9],
  [-1.5, -5.7],
  [-0.4, -6.2],
  [0.7, -5.9],
  [1.8, -5.5],
  [2.8, -4.4],
  [-3.3, -4],
  [0.2, -4.9],
  [-0.9, -4.6],
  [1.1, -4.5],
  [2.2, -4.9],
  [-2, -4.2],
] as const;

export function Arbol({especie}: {especie: 'jacaranda' | 'tipa'}) {
  return (
    <svg className={`arbol arbol--${especie}`} viewBox="-4 -7 8 7" aria-hidden="true">
      <path
        className="arbol__tronco"
        d="M-.3 0 L-.2 -2.6 L-1.6 -3.8 L-1.3 -4 L-.05 -3.1 L1.4 -4.1 L1.65 -3.85 L.25 -2.6 L.3 0Z"
      />
      {COPA.map(([x, y, r]) => (
        <circle key={`${x}${y}`} className="arbol__copa" cx={x} cy={y} r={r} />
      ))}
      {COPA.map(([x, y, r]) => (
        <circle key={`c${x}${y}`} className="arbol__copa--clara" cx={x - r * 0.2} cy={y - r * 0.35} r={r * 0.6} />
      ))}
      {FLORES.map(([x, y]) => (
        <circle key={`f${x}${y}`} className="arbol__flor" cx={x} cy={y} r="0.08" />
      ))}
    </svg>
  );
}
