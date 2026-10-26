/**
 * El que camina: remera amarilla de tipa y un mate en la mano. Dibujado con el origen en los pies,
 * mirando a la derecha; para el otro lado se espeja. Es decorativo: el lugar donde está lo dice el
 * cartel de «estás acá», y lo que importa se hace con el directorio.
 */
export function Figura({andando, mirando}: {andando: boolean; mirando: 1 | -1}) {
  return (
    <svg
      className={`figura${andando ? ' figura--andando' : ''}`}
      viewBox="-5 -20 10 20"
      aria-hidden="true"
      style={{transform: `scaleX(${mirando})`}}
    >
      <g className="figura__pierna figura__pierna--atras">
        <rect x="-1.3" y="-8.6" width="1.7" height="8" rx="0.8" />
        <ellipse cx="-0.1" cy="-0.5" rx="1.3" ry="0.55" className="figura__zapa" />
      </g>
      <g className="figura__pierna figura__pierna--adelante">
        <rect x="-0.5" y="-8.6" width="1.7" height="8" rx="0.8" />
        <ellipse cx="0.7" cy="-0.5" rx="1.3" ry="0.55" className="figura__zapa" />
      </g>
      <rect className="figura__remera" x="-2.3" y="-15.2" width="4.6" height="7.4" rx="1.7" />
      <g className="figura__brazo">
        <rect x="0.2" y="-13.8" width="3.3" height="1.35" rx="0.65" className="figura__remera" />
        <rect x="2.7" y="-13.8" width="1.25" height="1.35" rx="0.6" className="figura__piel" />
        <path className="figura__mate" d="M2.6 -14.6h2.2l-.3 1.9a.8.8 0 0 1-.8.7h-.1a.8.8 0 0 1-.8-.7z" />
        <path className="figura__bombilla" d="M4.1 -14.5l.9-1.7" />
      </g>
      <circle className="figura__piel" cx="0.3" cy="-17.4" r="2.25" />
      <path className="figura__pelo" d="M-2 -17.6a2.4 2.4 0 0 1 4.5-1.4c.3.6-.6.8-1.3.6-.9-.2-1.6.3-1.8 1.1l-.2.9c-.5.1-1-.3-1.2-1.2z" />
      <circle className="figura__ojo" cx="1.7" cy="-17.5" r="0.32" />
    </svg>
  );
}
