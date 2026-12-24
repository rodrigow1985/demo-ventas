/**
 * Lista de precios de ejemplo. Productos y precios ficticios.
 * Los importes se guardan en centavos enteros para evitar errores de redondeo
 * (ver el cerebro, decisiones/0001-importes-en-centavos.md).
 */
export interface Producto {
  readonly codigo: string;
  readonly nombre: string;
  readonly precioCentavos: number;
}

export const PRODUCTOS: readonly Producto[] = [
  { codigo: 'LAMP-10W', nombre: 'Lámpara LED 10 W', precioCentavos: 200_000 },
  { codigo: 'TIRA-5M', nombre: 'Tira LED 5 m', precioCentavos: 850_000 },
  { codigo: 'CABLE-25', nombre: 'Rollo de cable 2,5 mm, 100 m', precioCentavos: 4_500_000 },
];

export function buscarProducto(codigo: string): Producto | undefined {
  return PRODUCTOS.find((producto) => producto.codigo === codigo);
}
