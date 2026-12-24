import { describe, expect, it } from 'vitest';
import { buscarProducto, PRODUCTOS } from '../src/precios';

describe('Lista de precios', () => {
  it('tiene los tres productos de ejemplo', () => {
    expect(PRODUCTOS.map((producto) => producto.codigo)).toEqual(['LAMP-10W', 'TIRA-5M', 'CABLE-25']);
  });

  it('guarda los precios en centavos enteros y positivos', () => {
    for (const producto of PRODUCTOS) {
      expect(Number.isInteger(producto.precioCentavos)).toBe(true);
      expect(producto.precioCentavos).toBeGreaterThan(0);
    }
  });

  it('encuentra un producto por su código', () => {
    expect(buscarProducto('TIRA-5M')?.nombre).toBe('Tira LED 5 m');
  });

  it('devuelve undefined si el código no existe', () => {
    expect(buscarProducto('NO-EXISTE')).toBeUndefined();
  });
});
