import './estilos.css';
import { formatearPesos } from './moneda';
import { calcularTotalPedido, type LineaPedido } from './pedido';
import { PRODUCTOS, type Producto } from './precios';

function dibujarListaDePrecios(contenedor: HTMLElement): void {
  const filas = PRODUCTOS.map(
    (producto) => `
      <tr>
        <td>${producto.codigo}</td>
        <td>${producto.nombre}</td>
        <td class="importe">${formatearPesos(producto.precioCentavos)}</td>
      </tr>`,
  ).join('');

  contenedor.innerHTML = `
    <section class="tarjeta">
      <h2>Lista de precios</h2>
      <table>
        <thead><tr><th>Código</th><th>Producto</th><th class="importe">Precio unitario</th></tr></thead>
        <tbody>${filas}</tbody>
      </table>
    </section>`;
}

interface CampoCantidad {
  readonly producto: Producto;
  readonly entrada: HTMLInputElement;
  readonly mensaje: HTMLElement;
}

/** Convierte el texto ingresado a número. Lo que no es un entero escrito con dígitos da NaN. */
function leerCantidad(texto: string): number {
  return /^-?\d+$/.test(texto) ? Number(texto) : NaN;
}

function buscarElemento<T extends HTMLElement>(contenedor: HTMLElement, selector: string): T {
  const elemento = contenedor.querySelector<T>(selector);
  if (!elemento) {
    throw new Error(`Falta el elemento ${selector} en la pantalla`);
  }
  return elemento;
}

function dibujarPedido(contenedor: HTMLElement): void {
  const filas = PRODUCTOS.map(
    ({ codigo, nombre, precioCentavos }) => `
      <tr>
        <td><label for="cantidad-${codigo}">${nombre}</label></td>
        <td class="importe">${formatearPesos(precioCentavos)}</td>
        <td>
          <input id="cantidad-${codigo}" class="cantidad" type="text" maxlength="6"
            autocomplete="off" aria-describedby="error-${codigo}" />
          <p id="error-${codigo}" class="error" aria-live="polite"></p>
        </td>
      </tr>`,
  ).join('');

  const seccion = document.createElement('section');
  seccion.className = 'tarjeta';
  seccion.innerHTML = `
    <h2>Pedido</h2>
    <table>
      <thead><tr><th>Producto</th><th class="importe">Precio unitario</th><th>Cantidad</th></tr></thead>
      <tbody>${filas}</tbody>
    </table>
    <table id="importes" class="importes" hidden>
      <tbody>
        <tr><th scope="row">Subtotal</th><td id="subtotal" class="importe"></td></tr>
        <tr><th scope="row">Descuento por cantidad</th><td id="descuento" class="importe"></td></tr>
        <tr class="total"><th scope="row">Total a cobrar</th><td id="total" class="importe"></td></tr>
      </tbody>
    </table>`;
  contenedor.append(seccion);

  const campos = PRODUCTOS.map(
    (producto): CampoCantidad => ({
      producto,
      entrada: buscarElemento<HTMLInputElement>(seccion, `#cantidad-${producto.codigo}`),
      mensaje: buscarElemento(seccion, `#error-${producto.codigo}`),
    }),
  );
  const importes = buscarElemento(seccion, '#importes');
  const subtotal = buscarElemento(seccion, '#subtotal');
  const descuento = buscarElemento(seccion, '#descuento');
  const total = buscarElemento(seccion, '#total');

  function actualizar(): void {
    // Un producto sin cantidad cargada no forma parte del pedido.
    const cargados = campos.filter(({ entrada }) => entrada.value.trim() !== '');
    const lineas = cargados.map(
      ({ producto, entrada }): LineaPedido => ({
        producto,
        cantidad: leerCantidad(entrada.value.trim()),
      }),
    );
    const resultado = calcularTotalPedido(lineas);

    const motivos = new Map<CampoCantidad | undefined, string>(
      resultado.valido
        ? []
        : resultado.errores.map(({ indiceLinea, motivo }) => [cargados[indiceLinea], motivo]),
    );
    for (const campo of campos) {
      const motivo = motivos.get(campo) ?? '';
      campo.mensaje.textContent = motivo;
      campo.entrada.setAttribute('aria-invalid', String(motivo !== ''));
    }

    importes.hidden = !resultado.valido || lineas.length === 0;
    if (resultado.valido) {
      subtotal.textContent = formatearPesos(resultado.subtotalCentavos);
      descuento.textContent = formatearPesos(resultado.descuentoCentavos);
      total.textContent = formatearPesos(resultado.totalCentavos);
    }
  }

  for (const { entrada } of campos) {
    entrada.addEventListener('input', actualizar);
  }
  // El navegador puede conservar las cantidades al recargar la página.
  actualizar();
}

const app = document.querySelector<HTMLElement>('#app');
if (app) {
  dibujarListaDePrecios(app);
  dibujarPedido(app);
}

const version = document.querySelector<HTMLElement>('#version');
if (version) {
  version.textContent = import.meta.env.VITE_VERSION;
}
