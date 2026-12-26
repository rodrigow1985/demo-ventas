import { describe, expect, it } from 'vitest';
import { formatearPesos } from '../src/moneda';
import { calcularTotalPedido, type LineaPedido } from '../src/pedido';
import { buscarProducto, type Producto } from '../src/precios';

const ERROR_CANTIDAD = /entero mayor que cero/i;

function linea(codigo: string, cantidad: number): LineaPedido {
  const producto = buscarProducto(codigo);
  if (!producto) {
    throw new Error(`El producto ${codigo} no está en la lista de precios`);
  }
  return { producto, cantidad };
}

const lamparas = (cantidad: number): LineaPedido => linea('LAMP-10W', cantidad);
const tiras = (cantidad: number): LineaPedido => linea('TIRA-5M', cantidad);
const rollos = (cantidad: number): LineaPedido => linea('CABLE-25', cantidad);

/** Producto inventado, para probar el redondeo con precios que no están en la lista. */
function productoDePrueba(precioCentavos: number): Producto {
  return { codigo: 'PRUEBA', nombre: 'Producto de prueba', precioCentavos };
}

/** Calcula el pedido y muestra los importes como los escribe el análisis funcional (RN-06). */
function resumenEnPesos(lineas: readonly LineaPedido[]) {
  const resumen = calcularTotalPedido(lineas);
  return {
    subtotal: formatearPesos(resumen.subtotalCentavos),
    descuento: formatearPesos(resumen.descuentoCentavos),
    total: formatearPesos(resumen.totalCentavos),
  };
}

describe('Total del pedido con descuento por cantidad', () => {
  it('CA-01: un pedido de 9 unidades no tiene descuento (RN-03)', () => {
    expect(resumenEnPesos([lamparas(9)])).toEqual({
      subtotal: '$ 18.000,00',
      descuento: '$ 0,00',
      total: '$ 18.000,00',
    });
  });

  it('CA-02: un pedido de exactamente 10 unidades tiene descuento (RN-02)', () => {
    expect(resumenEnPesos([lamparas(10)])).toEqual({
      subtotal: '$ 20.000,00',
      descuento: '$ 2.000,00',
      total: '$ 18.000,00',
    });
  });

  it('CA-03: un pedido de 11 unidades tiene descuento y el total lo resta (RN-02, RN-04)', () => {
    expect(resumenEnPesos([tiras(11)])).toEqual({
      subtotal: '$ 93.500,00',
      descuento: '$ 9.350,00',
      total: '$ 84.150,00',
    });
  });

  it('CA-04: las unidades de tres productos distintos se suman para llegar a 10 (RN-01, RN-02)', () => {
    expect(resumenEnPesos([lamparas(4), tiras(3), rollos(3)])).toEqual({
      subtotal: '$ 168.500,00',
      descuento: '$ 16.850,00',
      total: '$ 151.650,00',
    });
  });

  it('CA-05: tres productos distintos que suman 9 unidades no tienen descuento (RN-01, RN-03)', () => {
    expect(resumenEnPesos([lamparas(4), tiras(3), rollos(2)])).toEqual({
      subtotal: '$ 123.500,00',
      descuento: '$ 0,00',
      total: '$ 123.500,00',
    });
  });

  it('CA-06: al cambiar la cantidad de 9 a 10 el nuevo cálculo aplica el descuento (RN-02)', () => {
    expect(resumenEnPesos([lamparas(9)]).descuento).toBe('$ 0,00');

    expect(resumenEnPesos([lamparas(10)])).toMatchObject({
      descuento: '$ 2.000,00',
      total: '$ 18.000,00',
    });
  });

  it('CA-10: dos productos de 5 unidades cada uno tienen descuento (RN-02)', () => {
    expect(resumenEnPesos([lamparas(5), tiras(5)])).toEqual({
      subtotal: '$ 52.500,00',
      descuento: '$ 5.250,00',
      total: '$ 47.250,00',
    });
  });

  it('CA-13: agregar la unidad número 10 puede bajar el total (RN-02)', () => {
    expect(resumenEnPesos([rollos(9)]).total).toBe('$ 405.000,00');

    expect(resumenEnPesos([rollos(9), lamparas(1)])).toEqual({
      subtotal: '$ 407.000,00',
      descuento: '$ 40.700,00',
      total: '$ 366.300,00',
    });
  });

  it('CA-15: el total es el precio de la lista, sin IVA sumado ni informado por separado (RN-08)', () => {
    // toEqual compara el resumen completo: un dato de más, como el IVA, hace fallar la prueba.
    expect(calcularTotalPedido([lamparas(1)])).toEqual({
      subtotalCentavos: 200_000,
      descuentoCentavos: 0,
      totalCentavos: 200_000,
    });
  });
});

describe('Redondeo del descuento', () => {
  it('CA-11: una fracción menor a medio centavo se redondea hacia abajo (RN-07)', () => {
    expect(resumenEnPesos([{ producto: productoDePrueba(1_001), cantidad: 11 }])).toEqual({
      subtotal: '$ 110,11',
      descuento: '$ 11,01',
      total: '$ 99,10',
    });
  });

  it('CA-12: medio centavo exacto se redondea hacia arriba (RN-07)', () => {
    expect(resumenEnPesos([{ producto: productoDePrueba(1_005), cantidad: 11 }])).toEqual({
      subtotal: '$ 110,55',
      descuento: '$ 11,06',
      total: '$ 99,49',
    });
  });
});

describe('Validación de las cantidades', () => {
  it('CA-07: la cantidad 0 se rechaza y explica el motivo (RN-05)', () => {
    expect(() => calcularTotalPedido([lamparas(0)])).toThrow(ERROR_CANTIDAD);
  });

  it('CA-08: la cantidad -1 se rechaza y explica el motivo (RN-05)', () => {
    expect(() => calcularTotalPedido([lamparas(-1)])).toThrow(ERROR_CANTIDAD);
  });

  it('CA-09: la cantidad 1,5 se rechaza y explica el motivo (RN-05)', () => {
    expect(() => calcularTotalPedido([lamparas(1.5)])).toThrow(ERROR_CANTIDAD);
  });

  it('CA-14: al corregir la cantidad de 0 a 10 se calculan los importes (RN-05)', () => {
    expect(() => calcularTotalPedido([lamparas(0)])).toThrow(ERROR_CANTIDAD);

    expect(resumenEnPesos([lamparas(10)])).toEqual({
      subtotal: '$ 20.000,00',
      descuento: '$ 2.000,00',
      total: '$ 18.000,00',
    });
  });

  it('RN-05: una cantidad que no es un número se rechaza', () => {
    expect(() => calcularTotalPedido([lamparas(Number.NaN)])).toThrow(ERROR_CANTIDAD);
  });

  it('RN-05: una sola cantidad no válida rechaza el pedido completo', () => {
    expect(() => calcularTotalPedido([lamparas(10), tiras(0)])).toThrow(ERROR_CANTIDAD);
  });
});
