import './estilos.css';
import { formatearPesos } from './moneda';
import {
  calcularTotalPedido,
  esCantidadValida,
  MENSAJE_CANTIDAD_NO_VALIDA,
  type LineaPedido,
} from './pedido';
import { PRODUCTOS } from './precios';

const SIN_IMPORTE = '-';

function dibujarPedido(contenedor: HTMLElement): void {
  const filas = PRODUCTOS.map(
    (producto) => `
      <tr>
        <td>${producto.codigo}</td>
        <td>${producto.nombre}</td>
        <td class="importe">${formatearPesos(producto.precioCentavos)}</td>
        <td>
          <input class="cantidad" id="cantidad-${producto.codigo}" type="text" inputmode="numeric"
            autocomplete="off" aria-label="Cantidad de ${producto.nombre}"
            aria-describedby="error-${producto.codigo}" />
          <p class="error" id="error-${producto.codigo}" role="alert"></p>
        </td>
      </tr>`,
  ).join('');

  contenedor.innerHTML = `
    <section class="tarjeta">
      <h2>Lista de precios</h2>
      <table>
        <thead><tr><th>Código</th><th>Producto</th><th class="importe">Precio unitario</th><th>Cantidad</th></tr></thead>
        <tbody>${filas}</tbody>
      </table>
    </section>
    <section class="tarjeta">
      <h2>Resumen del pedido</h2>
      <dl class="resumen" aria-live="polite">
        <dt>Subtotal</dt><dd class="importe" id="subtotal"></dd>
        <dt>Descuento por cantidad</dt><dd class="importe" id="descuento"></dd>
        <dt>Total</dt><dd class="importe" id="total"></dd>
      </dl>
    </section>`;
}

/** Convierte el texto del campo a número. Lo que no es un entero escrito con dígitos da NaN. */
function leerCantidad(texto: string): number {
  return /^-?\d+$/.test(texto) ? Number(texto) : Number.NaN;
}

function mostrarTexto(contenedor: HTMLElement, id: string, texto: string): void {
  const elemento = contenedor.querySelector<HTMLElement>(`#${id}`);
  if (elemento) {
    elemento.textContent = texto;
  }
}

function actualizarResumen(contenedor: HTMLElement): void {
  const lineas: LineaPedido[] = [];
  let hayError = false;

  for (const producto of PRODUCTOS) {
    const campo = contenedor.querySelector<HTMLInputElement>(`#cantidad-${producto.codigo}`);
    const texto = campo?.value.trim() ?? '';
    const cantidad = leerCantidad(texto);
    // Un producto sin cantidad cargada no forma parte del pedido.
    const conError = texto !== '' && !esCantidadValida(cantidad);

    campo?.setAttribute('aria-invalid', String(conError));
    mostrarTexto(contenedor, `error-${producto.codigo}`, conError ? MENSAJE_CANTIDAD_NO_VALIDA : '');

    if (conError) {
      hayError = true;
    } else if (texto !== '') {
      lineas.push({ producto, cantidad });
    }
  }

  const resumen = hayError ? undefined : calcularTotalPedido(lineas);
  const importe = (centavos: number | undefined): string =>
    centavos === undefined ? SIN_IMPORTE : formatearPesos(centavos);

  mostrarTexto(contenedor, 'subtotal', importe(resumen?.subtotalCentavos));
  mostrarTexto(contenedor, 'descuento', importe(resumen?.descuentoCentavos));
  mostrarTexto(contenedor, 'total', importe(resumen?.totalCentavos));
}

const app = document.querySelector<HTMLElement>('#app');
if (app) {
  dibujarPedido(app);
  actualizarResumen(app);
  app.addEventListener('input', () => actualizarResumen(app));
}

const version = document.querySelector<HTMLElement>('#version');
if (version) {
  version.textContent = import.meta.env.VITE_VERSION;
}
