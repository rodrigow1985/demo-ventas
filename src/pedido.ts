import type { Producto } from './precios';

export interface LineaPedido {
  readonly producto: Producto;
  readonly cantidad: number;
}

export interface ResumenPedido {
  readonly subtotalCentavos: number;
  readonly descuentoCentavos: number;
  readonly totalCentavos: number;
}

export const MENSAJE_CANTIDAD_NO_VALIDA = 'La cantidad debe ser un número entero mayor que cero';

const UNIDADES_PARA_DESCUENTO = 10;
const PORCENTAJE_DESCUENTO = 10;

/** RN-05: las cantidades son números enteros mayores que cero. */
export function esCantidadValida(cantidad: number): boolean {
  return Number.isInteger(cantidad) && cantidad > 0;
}

/** RN-02, RN-03 y RN-07: descuento por cantidad, redondeado al centavo más cercano. */
function calcularDescuento(unidades: number, subtotalCentavos: number): number {
  if (unidades >= UNIDADES_PARA_DESCUENTO) {
    // Math.round lleva el medio centavo exacto hacia arriba.
    return Math.round((subtotalCentavos * PORCENTAJE_DESCUENTO) / 100);
  }
  return 0;
}

/**
 * Calcula el subtotal (RN-01), el descuento y el total (RN-04) del pedido, en centavos enteros.
 * Los precios son finales: no se suma IVA (RN-08).
 * Lanza un error si alguna cantidad no es válida (RN-05).
 */
export function calcularTotalPedido(lineas: readonly LineaPedido[]): ResumenPedido {
  let unidades = 0;
  let subtotalCentavos = 0;

  for (const { producto, cantidad } of lineas) {
    if (!esCantidadValida(cantidad)) {
      throw new Error(MENSAJE_CANTIDAD_NO_VALIDA);
    }
    unidades += cantidad;
    subtotalCentavos += producto.precioCentavos * cantidad;
  }

  const descuentoCentavos = calcularDescuento(unidades, subtotalCentavos);
  return {
    subtotalCentavos,
    descuentoCentavos,
    totalCentavos: subtotalCentavos - descuentoCentavos,
  };
}
