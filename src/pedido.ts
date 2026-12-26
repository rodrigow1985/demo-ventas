import { formatearPesos } from './moneda';
import type { Producto } from './precios';

export interface LineaPedido {
  readonly producto: Producto;
  readonly cantidad: number;
}

export interface EstadoPedido {
  /** Un renglón por producto, en orden de carga. Solo cantidades válidas. */
  readonly lineas: readonly LineaPedido[];
  /** Mensaje del campo para agregar, o null si no hay error. */
  readonly errorAlAgregar: string | null;
  /** Mensaje de cada renglón con una corrección no válida, por código de producto. */
  readonly erroresPorCodigo: Readonly<Record<string, string>>;
}

export interface TotalesPedido {
  readonly subtotalCentavos: number;
  readonly descuentoCentavos: number;
  readonly totalCentavos: number;
}

/** Importes ya formateados con formatearPesos. */
export interface ResumenPedido {
  readonly subtotal: string;
  readonly descuento: string;
  readonly total: string;
}

export const MENSAJE_CANTIDAD_NO_VALIDA = 'La cantidad tiene que ser un número entero mayor que cero';

export const PEDIDO_VACIO: EstadoPedido = { lineas: [], errorAlAgregar: null, erroresPorCodigo: {} };

const UNIDADES_DESCUENTO = 10;
const PORCENTAJE_DESCUENTO = 10;

/** Convierte el texto del campo en una cantidad, o devuelve null si no es válida (RN-05). */
function leerCantidad(texto: string): number | null {
  if (!/^\d+$/.test(texto)) {
    return null;
  }
  const cantidad = Number(texto);
  return cantidad > 0 && Number.isSafeInteger(cantidad) ? cantidad : null;
}

function quitarError(errores: Readonly<Record<string, string>>, codigo: string): Record<string, string> {
  return Object.fromEntries(Object.entries(errores).filter(([clave]) => clave !== codigo));
}

/** Agrega un producto. Si ya está en el pedido, suma las cantidades en su renglón (RN-08). */
export function agregarProducto(pedido: EstadoPedido, producto: Producto, cantidad: string): EstadoPedido {
  const unidades = leerCantidad(cantidad);
  if (unidades === null) {
    return { ...pedido, errorAlAgregar: MENSAJE_CANTIDAD_NO_VALIDA };
  }

  const yaCargado = pedido.lineas.some((linea) => linea.producto.codigo === producto.codigo);
  const lineas = yaCargado
    ? pedido.lineas.map((linea) =>
        linea.producto.codigo === producto.codigo ? { ...linea, cantidad: linea.cantidad + unidades } : linea,
      )
    : [...pedido.lineas, { producto, cantidad: unidades }];

  return { ...pedido, lineas, errorAlAgregar: null };
}

/** Cambia la cantidad de un renglón. Si no es válida, conserva la última válida (RN-05 y RN-09). */
export function corregirCantidad(pedido: EstadoPedido, codigo: string, cantidad: string): EstadoPedido {
  const unidades = leerCantidad(cantidad);
  if (unidades === null) {
    return {
      ...pedido,
      erroresPorCodigo: { ...pedido.erroresPorCodigo, [codigo]: MENSAJE_CANTIDAD_NO_VALIDA },
    };
  }

  return {
    ...pedido,
    lineas: pedido.lineas.map((linea) =>
      linea.producto.codigo === codigo ? { ...linea, cantidad: unidades } : linea,
    ),
    erroresPorCodigo: quitarError(pedido.erroresPorCodigo, codigo),
  };
}

/** Saca un producto del pedido, junto con su error si lo tenía (RN-09). */
export function quitarProducto(pedido: EstadoPedido, codigo: string): EstadoPedido {
  return {
    ...pedido,
    lineas: pedido.lineas.filter((linea) => linea.producto.codigo !== codigo),
    erroresPorCodigo: quitarError(pedido.erroresPorCodigo, codigo),
  };
}

export function calcularImporteLinea(linea: LineaPedido): number {
  return linea.producto.precioCentavos * linea.cantidad;
}

/** Calcula el subtotal, el descuento por cantidad y el total, en centavos enteros. */
export function calcularTotalPedido(lineas: readonly LineaPedido[]): TotalesPedido {
  const subtotalCentavos = lineas.reduce((suma, linea) => suma + calcularImporteLinea(linea), 0);
  const unidades = lineas.reduce((suma, linea) => suma + linea.cantidad, 0);
  // Math.round lleva el medio centavo exacto hacia arriba (RN-07).
  const descuentoCentavos =
    unidades >= UNIDADES_DESCUENTO ? Math.round((subtotalCentavos * PORCENTAJE_DESCUENTO) / 100) : 0;

  return { subtotalCentavos, descuentoCentavos, totalCentavos: subtotalCentavos - descuentoCentavos };
}

/** Importes para mostrar, o null mientras haya una cantidad no válida (RN-12). */
export function resumirPedido(pedido: EstadoPedido): ResumenPedido | null {
  if (pedido.errorAlAgregar !== null || Object.keys(pedido.erroresPorCodigo).length > 0) {
    return null;
  }
  const totales = calcularTotalPedido(pedido.lineas);
  return {
    subtotal: formatearPesos(totales.subtotalCentavos),
    descuento: formatearPesos(totales.descuentoCentavos),
    total: formatearPesos(totales.totalCentavos),
  };
}
