import { describe, expect, it } from 'vitest';
import {
  agregarProducto,
  calcularTotalPedido,
  corregirCantidad,
  MENSAJE_CANTIDAD_NO_VALIDA,
  PEDIDO_VACIO,
  quitarProducto,
  resumirPedido,
  type EstadoPedido,
} from '../src/pedido';
import { buscarProducto, type Producto } from '../src/precios';

function productoDeLista(codigo: string): Producto {
  const producto = buscarProducto(codigo);
  if (!producto) {
    throw new Error(`Falta el producto ${codigo} en la lista de precios`);
  }
  return producto;
}

const LAMPARA = productoDeLista('LAMP-10W');
const TIRA = productoDeLista('TIRA-5M');
const CABLE = productoDeLista('CABLE-25');

/** Carga los productos uno por uno, con la cantidad como texto, igual que el vendedor. */
function cargar(...cargas: readonly (readonly [Producto, string])[]): EstadoPedido {
  return cargas.reduce<EstadoPedido>(
    (pedido, [producto, cantidad]) => agregarProducto(pedido, producto, cantidad),
    PEDIDO_VACIO,
  );
}

function renglones(pedido: EstadoPedido): [string, number][] {
  return pedido.lineas.map((linea) => [linea.producto.codigo, linea.cantidad]);
}

function importes(subtotal: string, descuento: string, total: string) {
  return { subtotal, descuento, total };
}

describe('Pedido: subtotal, descuento por cantidad y total (RN-01 a RN-04, RN-06, RN-10, RN-11)', () => {
  it('CA-01: un pedido de 9 unidades no tiene descuento', () => {
    const pedido = cargar([LAMPARA, '9']);
    expect(resumirPedido(pedido)).toEqual(importes('$ 18.000,00', '$ 0,00', '$ 18.000,00'));
  });

  it('CA-02: un pedido de exactamente 10 unidades tiene descuento', () => {
    const pedido = cargar([LAMPARA, '10']);
    expect(resumirPedido(pedido)).toEqual(importes('$ 20.000,00', '$ 2.000,00', '$ 18.000,00'));
  });

  it('CA-03: un pedido de 11 unidades tiene descuento', () => {
    const pedido = cargar([TIRA, '11']);
    expect(resumirPedido(pedido)).toEqual(importes('$ 93.500,00', '$ 9.350,00', '$ 84.150,00'));
  });

  it('CA-04: 10 unidades entre tres productos distintos tienen descuento', () => {
    const pedido = cargar([LAMPARA, '6'], [TIRA, '3'], [CABLE, '1']);
    expect(resumirPedido(pedido)).toEqual(importes('$ 82.500,00', '$ 8.250,00', '$ 74.250,00'));
  });

  it('CA-05: 9 unidades entre tres productos distintos no tienen descuento', () => {
    const pedido = cargar([LAMPARA, '5'], [TIRA, '3'], [CABLE, '1']);
    expect(resumirPedido(pedido)).toEqual(importes('$ 80.500,00', '$ 0,00', '$ 80.500,00'));
  });

  it('CA-06: al agregar la unidad número 10 aparece el descuento', () => {
    const antes = cargar([LAMPARA, '9']);
    expect(resumirPedido(antes)?.descuento).toBe('$ 0,00');

    const despues = agregarProducto(antes, TIRA, '1');
    expect(resumirPedido(despues)).toEqual(importes('$ 26.500,00', '$ 2.650,00', '$ 23.850,00'));
  });

  it('CA-07: acepta 1 unidad, la cantidad mínima válida', () => {
    const pedido = cargar([CABLE, '1']);
    expect(renglones(pedido)).toEqual([['CABLE-25', 1]]);
    expect(resumirPedido(pedido)).toEqual(importes('$ 45.000,00', '$ 0,00', '$ 45.000,00'));
  });

  it('CA-11: 5 Lámparas y 5 Tiras suman 10 unidades y tienen descuento', () => {
    const pedido = cargar([LAMPARA, '5'], [TIRA, '5']);
    expect(resumirPedido(pedido)).toEqual(importes('$ 52.500,00', '$ 5.250,00', '$ 47.250,00'));
  });

  it('CA-18: al llegar a 10 unidades el total puede bajar', () => {
    const antes = cargar([TIRA, '9']);
    expect(resumirPedido(antes)?.total).toBe('$ 76.500,00');

    const despues = agregarProducto(antes, LAMPARA, '1');
    expect(resumirPedido(despues)).toEqual(importes('$ 78.500,00', '$ 7.850,00', '$ 70.650,00'));
  });

  it('RN-04: el resultado es el mismo sin importar el orden de carga', () => {
    const pedido = cargar([LAMPARA, '6'], [TIRA, '3'], [CABLE, '1']);
    const invertido = cargar([CABLE, '1'], [TIRA, '3'], [LAMPARA, '6']);
    expect(calcularTotalPedido(invertido.lineas)).toEqual(calcularTotalPedido(pedido.lineas));
  });
});

describe('Pedido: redondeo del descuento (RN-07)', () => {
  it('CA-12: medio centavo exacto se redondea hacia arriba', () => {
    const producto: Producto = { codigo: 'PRUEBA-1005', nombre: 'Producto de prueba', precioCentavos: 1_005 };
    const pedido = cargar([producto, '11']);
    expect(calcularTotalPedido(pedido.lineas)).toEqual({
      subtotalCentavos: 11_055,
      descuentoCentavos: 1_106,
      totalCentavos: 9_949,
    });
    expect(resumirPedido(pedido)).toEqual(importes('$ 110,55', '$ 11,06', '$ 99,49'));
  });

  it('CA-13: menos de medio centavo se redondea hacia abajo', () => {
    const producto: Producto = { codigo: 'PRUEBA-1001', nombre: 'Producto de prueba', precioCentavos: 1_001 };
    const pedido = cargar([producto, '11']);
    expect(calcularTotalPedido(pedido.lineas)).toEqual({
      subtotalCentavos: 11_011,
      descuentoCentavos: 1_101,
      totalCentavos: 9_910,
    });
    expect(resumirPedido(pedido)).toEqual(importes('$ 110,11', '$ 11,01', '$ 99,10'));
  });
});

describe('Pedido: renglones, correcciones y bajas (RN-08 y RN-09)', () => {
  it('CA-14: cargar de nuevo un producto suma las cantidades en un solo renglón', () => {
    const pedido = cargar([LAMPARA, '6'], [LAMPARA, '4']);
    expect(renglones(pedido)).toEqual([['LAMP-10W', 10]]);
    expect(resumirPedido(pedido)).toEqual(importes('$ 20.000,00', '$ 2.000,00', '$ 18.000,00'));
  });

  it('CA-15: al corregir de 10 a 9 unidades el descuento deja de aplicarse', () => {
    const antes = cargar([LAMPARA, '10']);
    expect(resumirPedido(antes)?.descuento).toBe('$ 2.000,00');

    const despues = corregirCantidad(antes, 'LAMP-10W', '9');
    expect(renglones(despues)).toEqual([['LAMP-10W', 9]]);
    expect(resumirPedido(despues)).toEqual(importes('$ 18.000,00', '$ 0,00', '$ 18.000,00'));
  });

  it('CA-16: al quitar un producto y quedar 9 unidades el descuento deja de aplicarse', () => {
    const antes = cargar([LAMPARA, '9'], [TIRA, '1']);
    expect(resumirPedido(antes)?.descuento).toBe('$ 2.650,00');

    const despues = quitarProducto(antes, 'TIRA-5M');
    expect(renglones(despues)).toEqual([['LAMP-10W', 9]]);
    expect(resumirPedido(despues)).toEqual(importes('$ 18.000,00', '$ 0,00', '$ 18.000,00'));
  });

  it('CA-17: al quitar el único producto el pedido queda vacío y sin descuento', () => {
    const pedido = quitarProducto(cargar([CABLE, '1']), 'CABLE-25');
    expect(renglones(pedido)).toEqual([]);
    expect(resumirPedido(pedido)).toEqual(importes('$ 0,00', '$ 0,00', '$ 0,00'));
  });
});

describe('Pedido: cantidades no válidas (RN-05 y RN-12)', () => {
  it('RN-05: el mensaje explica qué cantidad se espera', () => {
    expect(MENSAJE_CANTIDAD_NO_VALIDA).toBe('La cantidad tiene que ser un número entero mayor que cero');
  });

  it.each([
    { criterio: 'CA-08', caso: 'cantidad 0', cantidad: '0' },
    { criterio: 'CA-09', caso: 'cantidad -1', cantidad: '-1' },
    { criterio: 'CA-10', caso: 'cantidad 1,5', cantidad: '1,5' },
    { criterio: 'CA-10', caso: 'cantidad vacía', cantidad: '' },
    { criterio: 'RN-05', caso: 'cantidad 1.5, con punto', cantidad: '1.5' },
    { criterio: 'RN-05', caso: 'un texto que no es un número', cantidad: 'abc' },
  ])('$criterio: no agrega un producto con $caso y oculta los importes hasta corregirla', ({ cantidad }) => {
    const rechazado = agregarProducto(cargar([LAMPARA, '9']), TIRA, cantidad);
    expect(renglones(rechazado)).toEqual([['LAMP-10W', 9]]);
    expect(rechazado.errorAlAgregar).toBe(MENSAJE_CANTIDAD_NO_VALIDA);
    expect(resumirPedido(rechazado)).toBeNull();

    const corregido = agregarProducto(rechazado, TIRA, '1');
    expect(renglones(corregido)).toEqual([
      ['LAMP-10W', 9],
      ['TIRA-5M', 1],
    ]);
    expect(corregido.errorAlAgregar).toBeNull();
    expect(resumirPedido(corregido)).toEqual(importes('$ 26.500,00', '$ 2.650,00', '$ 23.850,00'));
  });

  it.each([
    { caso: '0', cantidad: '0' },
    { caso: '-1', cantidad: '-1' },
    { caso: '1,5', cantidad: '1,5' },
    { caso: 'vacía', cantidad: '' },
  ])('CA-19: no acepta corregir la cantidad a $caso y oculta los importes hasta corregirla', ({ cantidad }) => {
    const rechazado = corregirCantidad(cargar([LAMPARA, '9']), 'LAMP-10W', cantidad);
    expect(renglones(rechazado)).toEqual([['LAMP-10W', 9]]);
    expect(rechazado.erroresPorCodigo).toEqual({ 'LAMP-10W': MENSAJE_CANTIDAD_NO_VALIDA });
    expect(resumirPedido(rechazado)).toBeNull();

    const corregido = corregirCantidad(rechazado, 'LAMP-10W', '8');
    expect(renglones(corregido)).toEqual([['LAMP-10W', 8]]);
    expect(corregido.erroresPorCodigo).toEqual({});
    expect(resumirPedido(corregido)).toEqual(importes('$ 16.000,00', '$ 0,00', '$ 16.000,00'));
  });

  it('RN-12: con dos cantidades no válidas, los importes vuelven solo al corregir las dos', () => {
    const conUnError = corregirCantidad(cargar([LAMPARA, '9']), 'LAMP-10W', '0');
    const conDosErrores = agregarProducto(conUnError, TIRA, '0');
    expect(resumirPedido(conDosErrores)).toBeNull();

    const quedaUno = agregarProducto(conDosErrores, TIRA, '1');
    expect(resumirPedido(quedaUno)).toBeNull();

    const sinErrores = corregirCantidad(quedaUno, 'LAMP-10W', '9');
    expect(resumirPedido(sinErrores)).toEqual(importes('$ 26.500,00', '$ 2.650,00', '$ 23.850,00'));
  });

  it('RN-12: al quitar el producto con la cantidad no válida vuelven a mostrarse los importes', () => {
    const conError = corregirCantidad(cargar([LAMPARA, '9'], [TIRA, '1']), 'TIRA-5M', '0');
    expect(resumirPedido(conError)).toBeNull();

    const pedido = quitarProducto(conError, 'TIRA-5M');
    expect(pedido.erroresPorCodigo).toEqual({});
    expect(resumirPedido(pedido)).toEqual(importes('$ 18.000,00', '$ 0,00', '$ 18.000,00'));
  });
});
