import { describe, expect, it } from 'vitest';
import { formatearPesos } from '../src/moneda';

describe('Formato de importes', () => {
  it('muestra los centavos como pesos con dos decimales', () => {
    expect(formatearPesos(200_000)).toBe('$ 2.000,00');
  });

  it('muestra cero pesos', () => {
    expect(formatearPesos(0)).toBe('$ 0,00');
  });

  it('rechaza importes que no son centavos enteros', () => {
    expect(() => formatearPesos(10.5)).toThrow('centavos enteros');
  });
});
