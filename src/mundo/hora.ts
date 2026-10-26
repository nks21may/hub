/** La galería abre y cierra con la hora de Córdoba, no con la del visitante. */
const ZONA = 'America/Argentina/Cordoba';
const ANOCHECE = 20;
const AMANECE = 7;

const reloj = new Intl.DateTimeFormat('es-AR', {timeZone: ZONA, hour: 'numeric', hourCycle: 'h23'});

/** Si en Córdoba es de noche: de las 20 a las 7. */
export function esDeNoche(fecha: Date): boolean {
  const hora = Number(reloj.format(fecha));
  return hora >= ANOCHECE || hora < AMANECE;
}
