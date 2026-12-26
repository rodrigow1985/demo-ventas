import { describe, expect, it } from 'vitest';
import { formatearPesos } from '../src/moneda';
import { calcularTotalPedido, type LineaPedido, type ResultadoPedido } from '../src/pedido';
import { buscarProducto, type Producto } from '../src/precios';

const MAYOR_QUE_CERO = 'La cantidad tiene que ser mayor que cero';
const NUMERO_ENTERO = 'La cantidad tiene que ser un número entero';

function productoDeLaLista(codigo: string): Producto {
  const producto = buscarProducto(codigo);
  if (!producto) {
    throw new Error(`El producto ${codigo} no está en la lista de precios`);
  }
  return producto;
}

const LAMPARA = productoDeLaLista('LAMP-10W');
const TIRA = productoDeLaLista('TIRA-5M');
const CABLE = productoDeLaLista('CABLE-25');

function linea(producto: Producto, cantidad: number): LineaPedido {
  return { producto, cantidad };
}

/** Producto que no está en la lista de precios: solo sirve para probar el redondeo. */
function productoSupuesto(precioCentavos: number): Producto {
  return { codigo: 'SUPUESTO', nombre: 'Producto supuesto', precioCentavos };
}

/** Importes como los ve el vendedor (RN-06). Falla si el pedido fue rechazado. */
function importesEnPesos(resultado: ResultadoPedido) {
  if (!resultado.valido) {
    throw new Error(`El pedido fue rechazado: ${JSON.stringify(resultado.errores)}`);
  }
  return {
    subtotal: formatearPesos(resultado.subtotalCentavos),
    descuento: formatearPesos(resultado.descuentoCentavos),
    total: formatearPesos(resultado.totalCentavos),
  };
}

describe('Total del pedido con descuento por cantidad', () => {
  it('CA-01: un pedido de 9 unidades no tiene descuento (RN-01, RN-03, RN-04)', () => {
    expect(importesEnPesos(calcularTotalPedido([linea(LAMPARA, 9)]))).toEqual({
      subtotal: '$ 18.000,00',
      descuento: '$ 0,00',
      total: '$ 18.000,00',
    });
  });

  it('CA-02: un pedido de exactamente 10 unidades tiene 10% de descuento (RN-02)', () => {
    expect(importesEnPesos(calcularTotalPedido([linea(LAMPARA, 10)]))).toEqual({
      subtotal: '$ 20.000,00',
      descuento: '$ 2.000,00',
      total: '$ 18.000,00',
    });
  });

  it('CA-03: un pedido de 11 unidades tiene 10% de descuento (RN-02)', () => {
    expect(importesEnPesos(calcularTotalPedido([linea(TIRA, 11)]))).toEqual({
      subtotal: '$ 93.500,00',
      descuento: '$ 9.350,00',
      total: '$ 84.150,00',
    });
  });

  it('CA-04: 10 unidades entre tres productos tienen descuento (RN-02)', () => {
    const lineas = [linea(LAMPARA, 4), linea(TIRA, 5), linea(CABLE, 1)];
    expect(importesEnPesos(calcularTotalPedido(lineas))).toEqual({
      subtotal: '$ 95.500,00',
      descuento: '$ 9.550,00',
      total: '$ 85.950,00',
    });
  });

  it('CA-05: 9 unidades entre tres productos no tienen descuento (RN-03)', () => {
    const lineas = [linea(LAMPARA, 4), linea(TIRA, 4), linea(CABLE, 1)];
    expect(importesEnPesos(calcularTotalPedido(lineas))).toEqual({
      subtotal: '$ 87.000,00',
      descuento: '$ 0,00',
      total: '$ 87.000,00',
    });
  });

  it('CA-06: acepta un pedido de 1 unidad, la cantidad mínima (RN-05)', () => {
    expect(importesEnPesos(calcularTotalPedido([linea(CABLE, 1)]))).toEqual({
      subtotal: '$ 45.000,00',
      descuento: '$ 0,00',
      total: '$ 45.000,00',
    });
  });

  it('CA-07: al bajar de 10 a 9 unidades, el nuevo cálculo ya no tiene descuento (RN-03)', () => {
    const antes = calcularTotalPedido([linea(LAMPARA, 10)]);
    const despues = calcularTotalPedido([linea(LAMPARA, 9)]);

    expect(importesEnPesos(antes).descuento).toBe('$ 2.000,00');
    expect(importesEnPesos(despues)).toEqual({
      subtotal: '$ 18.000,00',
      descuento: '$ 0,00',
      total: '$ 18.000,00',
    });
  });

  it('CA-11: 5 lámparas y 5 tiras suman 10 unidades y tienen descuento (RN-02)', () => {
    expect(importesEnPesos(calcularTotalPedido([linea(LAMPARA, 5), linea(TIRA, 5)]))).toEqual({
      subtotal: '$ 52.500,00',
      descuento: '$ 5.250,00',
      total: '$ 47.250,00',
    });
  });

  it('CA-12: el descuento se redondea al centavo más cercano (RN-07)', () => {
    expect(importesEnPesos(calcularTotalPedido([linea(productoSupuesto(200_006), 11)]))).toEqual({
      subtotal: '$ 22.000,66',
      descuento: '$ 2.200,07',
      total: '$ 19.800,59',
    });
  });

  it('CA-13: el medio centavo exacto del descuento se redondea hacia arriba (RN-07)', () => {
    expect(importesEnPesos(calcularTotalPedido([linea(productoSupuesto(200_005), 11)]))).toEqual({
      subtotal: '$ 22.000,55',
      descuento: '$ 2.200,06',
      total: '$ 19.800,49',
    });
  });

  it('RN-07: por debajo del medio centavo, el descuento se redondea hacia abajo', () => {
    // 11 x $ 2.000,04 = $ 22.000,44 y el 10% da $ 2.200,044.
    expect(importesEnPesos(calcularTotalPedido([linea(productoSupuesto(200_004), 11)]))).toEqual({
      subtotal: '$ 22.000,44',
      descuento: '$ 2.200,04',
      total: '$ 19.800,40',
    });
  });
});

// La comparación es exacta: un pedido rechazado no puede traer ningún importe (RN-05).
describe('Cantidades no válidas', () => {
  it('CA-08: rechaza la cantidad 0, explica el motivo y no informa importes (RN-05)', () => {
    expect(calcularTotalPedido([linea(LAMPARA, 0)])).toStrictEqual({
      valido: false,
      errores: [{ indiceLinea: 0, motivo: MAYOR_QUE_CERO }],
    });
  });

  it('CA-09: rechaza la cantidad -1, explica el motivo y no informa importes (RN-05)', () => {
    expect(calcularTotalPedido([linea(LAMPARA, -1)])).toStrictEqual({
      valido: false,
      errores: [{ indiceLinea: 0, motivo: MAYOR_QUE_CERO }],
    });
  });

  it('CA-10: rechaza la cantidad 2,5, explica el motivo y no informa importes (RN-05)', () => {
    expect(calcularTotalPedido([linea(LAMPARA, 2.5)])).toStrictEqual({
      valido: false,
      errores: [{ indiceLinea: 0, motivo: NUMERO_ENTERO }],
    });
  });

  it.each([NaN, Infinity])('RN-05: rechaza %s porque no es un número entero', (cantidad) => {
    expect(calcularTotalPedido([linea(LAMPARA, cantidad)])).toStrictEqual({
      valido: false,
      errores: [{ indiceLinea: 0, motivo: NUMERO_ENTERO }],
    });
  });

  it('RN-05: señala cada línea que hay que corregir y no informa importes parciales', () => {
    const lineas = [linea(LAMPARA, 0), linea(TIRA, 10), linea(CABLE, 2.5)];
    expect(calcularTotalPedido(lineas)).toStrictEqual({
      valido: false,
      errores: [
        { indiceLinea: 0, motivo: MAYOR_QUE_CERO },
        { indiceLinea: 2, motivo: NUMERO_ENTERO },
      ],
    });
  });
});
