import type { Producto } from './precios';

export interface LineaPedido {
  readonly producto: Producto;
  readonly cantidad: number;
}

export interface ErrorCantidad {
  /** Posición de la línea en el pedido, desde 0. */
  readonly indiceLinea: number;
  readonly motivo: string;
}

export type ResultadoPedido =
  | {
      readonly valido: true;
      readonly subtotalCentavos: number;
      readonly descuentoCentavos: number;
      readonly totalCentavos: number;
    }
  | { readonly valido: false; readonly errores: readonly ErrorCantidad[] };

const UNIDADES_PARA_DESCUENTO = 10;
const PORCENTAJE_DESCUENTO = 10;

/** Devuelve el motivo por el que la cantidad no es válida, o undefined si es válida (RN-05). */
function motivoDeRechazo(cantidad: number): string | undefined {
  if (!Number.isInteger(cantidad)) {
    return 'La cantidad tiene que ser un número entero';
  }
  if (cantidad <= 0) {
    return 'La cantidad tiene que ser mayor que cero';
  }
  return undefined;
}

/** Redondea al centavo más cercano, con el medio centavo hacia arriba (RN-07). Opera con enteros. */
function calcularDescuento(subtotalCentavos: number): number {
  return Math.floor((subtotalCentavos * PORCENTAJE_DESCUENTO + 50) / 100);
}

/** Calcula los importes del pedido, o informa qué cantidades hay que corregir. */
export function calcularTotalPedido(lineas: readonly LineaPedido[]): ResultadoPedido {
  const errores = lineas.flatMap(({ cantidad }, indiceLinea): ErrorCantidad[] => {
    const motivo = motivoDeRechazo(cantidad);
    return motivo === undefined ? [] : [{ indiceLinea, motivo }];
  });
  if (errores.length > 0) {
    return { valido: false, errores };
  }

  const unidades = lineas.reduce((suma, { cantidad }) => suma + cantidad, 0);
  const subtotalCentavos = lineas.reduce(
    (suma, { producto, cantidad }) => suma + producto.precioCentavos * cantidad,
    0,
  );
  const descuentoCentavos =
    unidades >= UNIDADES_PARA_DESCUENTO ? calcularDescuento(subtotalCentavos) : 0;

  return {
    valido: true,
    subtotalCentavos,
    descuentoCentavos,
    totalCentavos: subtotalCentavos - descuentoCentavos,
  };
}
