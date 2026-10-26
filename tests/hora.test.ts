import {describe, expect, it} from 'vitest';
import {esDeNoche} from '../src/mundo/hora.ts';

describe('la hora de Córdoba', () => {
  it('al mediodía de Córdoba es de día, aunque en UTC sean las tres', () => {
    expect(esDeNoche(new Date('2026-10-26T15:00:00Z'))).toBe(false);
  });

  it('a las ocho y media de la noche de Córdoba ya es de noche', () => {
    expect(esDeNoche(new Date('2026-10-26T23:30:00Z'))).toBe(true);
  });

  it('a las seis de la mañana todavía es de noche, y a las siete ya es de día', () => {
    expect(esDeNoche(new Date('2026-10-27T09:00:00Z'))).toBe(true);
    expect(esDeNoche(new Date('2026-10-27T10:00:00Z'))).toBe(false);
  });
});
