const formato = new Intl.NumberFormat('es-AR', {
  style: 'currency',
  currency: 'ARS',
  minimumFractionDigits: 2,
});

/** Convierte un importe en centavos a texto en pesos, por ejemplo 200000 -> "$ 2.000,00". */
export function formatearPesos(centavos: number): string {
  if (!Number.isInteger(centavos)) {
    throw new Error('El importe tiene que estar expresado en centavos enteros');
  }
  // Intl usa un espacio duro entre el signo y el número; se normaliza a espacio común.
  return formato.format(centavos / 100).replace(/\u00a0/g, ' ');
}
