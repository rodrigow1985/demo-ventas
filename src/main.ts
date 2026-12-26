import './estilos.css';
import { formatearPesos } from './moneda';
import {
  agregarProducto,
  calcularImporteLinea,
  corregirCantidad,
  PEDIDO_VACIO,
  quitarProducto,
  resumirPedido,
  type EstadoPedido,
  type LineaPedido,
} from './pedido';
import { buscarProducto, PRODUCTOS } from './precios';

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

function buscarElemento<T extends Element>(contenedor: ParentNode, selector: string): T {
  const elemento = contenedor.querySelector<T>(selector);
  if (!elemento) {
    throw new Error(`Falta el elemento ${selector} en la página`);
  }
  return elemento;
}

interface Renglon {
  readonly fila: HTMLTableRowElement;
  actualizar(linea: LineaPedido, error: string | undefined): void;
}

function crearRenglon(
  { producto }: LineaPedido,
  alCorregir: (cantidad: string) => void,
  alQuitar: () => void,
): Renglon {
  const fila = document.createElement('tr');
  const idError = `error-${producto.codigo}`;
  fila.innerHTML = `
    <td>${producto.nombre}</td>
    <td class="importe">${formatearPesos(producto.precioCentavos)}</td>
    <td>
      <input class="cantidad" type="text" inputmode="numeric" autocomplete="off"
        aria-label="Cantidad de ${producto.nombre}" aria-describedby="${idError}" />
      <p class="error" id="${idError}" role="alert"></p>
    </td>
    <td class="importe" data-importe></td>
    <td><button type="button" class="secundario" aria-label="Quitar ${producto.nombre}">Quitar</button></td>`;

  const campo = buscarElemento<HTMLInputElement>(fila, 'input');
  const mensaje = buscarElemento<HTMLElement>(fila, '.error');
  const importe = buscarElemento<HTMLElement>(fila, '[data-importe]');
  campo.addEventListener('input', () => alCorregir(campo.value));
  buscarElemento<HTMLButtonElement>(fila, 'button').addEventListener('click', alQuitar);

  return {
    fila,
    actualizar(linea, error) {
      // Con un error se conserva lo que escribió el vendedor, para que lo corrija.
      if (error === undefined && Number(campo.value) !== linea.cantidad) {
        campo.value = String(linea.cantidad);
      }
      campo.setAttribute('aria-invalid', String(error !== undefined));
      mensaje.textContent = error ?? '';
      importe.textContent = error === undefined ? formatearPesos(calcularImporteLinea(linea)) : '-';
    },
  };
}

function dibujarPedido(contenedor: HTMLElement): void {
  const opciones = PRODUCTOS.map(
    (producto) => `<option value="${producto.codigo}">${producto.nombre}</option>`,
  ).join('');

  const seccion = document.createElement('section');
  seccion.className = 'tarjeta';
  seccion.innerHTML = `
    <h2>Pedido</h2>
    <form class="agregar" novalidate>
      <label>Producto <select name="producto">${opciones}</select></label>
      <label>Cantidad
        <input class="cantidad" name="cantidad" type="text" inputmode="numeric" autocomplete="off"
          aria-describedby="error-agregar" />
      </label>
      <button type="submit">Agregar</button>
    </form>
    <p class="error" id="error-agregar" role="alert"></p>
    <p data-vacio>El pedido no tiene productos.</p>
    <table data-detalle>
      <thead>
        <tr>
          <th>Producto</th><th class="importe">Precio unitario</th><th>Cantidad</th>
          <th class="importe">Importe</th><th></th>
        </tr>
      </thead>
      <tbody></tbody>
    </table>
    <div data-resumen>
      <dl class="resumen">
        <dt>Subtotal</dt><dd class="importe" data-subtotal></dd>
        <dt>Descuento por cantidad</dt><dd class="importe" data-descuento></dd>
        <dt class="total">Total a cobrar</dt><dd class="importe total" data-total></dd>
      </dl>
    </div>`;
  contenedor.append(seccion);

  const formulario = buscarElemento<HTMLFormElement>(seccion, 'form');
  const selector = buscarElemento<HTMLSelectElement>(seccion, 'select');
  const campoCantidad = buscarElemento<HTMLInputElement>(formulario, 'input');
  const errorAgregar = buscarElemento<HTMLElement>(seccion, '#error-agregar');
  const avisoVacio = buscarElemento<HTMLElement>(seccion, '[data-vacio]');
  const detalle = buscarElemento<HTMLTableElement>(seccion, '[data-detalle]');
  const cuerpo = buscarElemento<HTMLElement>(detalle, 'tbody');
  const panelResumen = buscarElemento<HTMLElement>(seccion, '[data-resumen]');
  const subtotal = buscarElemento<HTMLElement>(seccion, '[data-subtotal]');
  const descuento = buscarElemento<HTMLElement>(seccion, '[data-descuento]');
  const total = buscarElemento<HTMLElement>(seccion, '[data-total]');

  const renglones = new Map<string, Renglon>();
  let pedido = PEDIDO_VACIO;

  // Los renglones se actualizan sin volver a crearlos, para no perder el foco ni lo escrito.
  function actualizar(nuevo: EstadoPedido): void {
    pedido = nuevo;

    const codigos = new Set(pedido.lineas.map((linea) => linea.producto.codigo));
    for (const [codigo, renglon] of renglones) {
      if (!codigos.has(codigo)) {
        renglon.fila.remove();
        renglones.delete(codigo);
      }
    }
    for (const linea of pedido.lineas) {
      const { codigo } = linea.producto;
      let renglon = renglones.get(codigo);
      if (!renglon) {
        renglon = crearRenglon(
          linea,
          (cantidad) => actualizar(corregirCantidad(pedido, codigo, cantidad)),
          () => actualizar(quitarProducto(pedido, codigo)),
        );
        renglones.set(codigo, renglon);
        cuerpo.append(renglon.fila);
      }
      renglon.actualizar(linea, pedido.erroresPorCodigo[codigo]);
    }

    avisoVacio.hidden = pedido.lineas.length > 0;
    detalle.hidden = pedido.lineas.length === 0;
    errorAgregar.textContent = pedido.errorAlAgregar ?? '';
    campoCantidad.setAttribute('aria-invalid', String(pedido.errorAlAgregar !== null));

    const resumen = resumirPedido(pedido);
    panelResumen.hidden = resumen === null;
    subtotal.textContent = resumen?.subtotal ?? '';
    descuento.textContent = resumen?.descuento ?? '';
    total.textContent = resumen?.total ?? '';
  }

  formulario.addEventListener('submit', (evento) => {
    evento.preventDefault();
    const producto = buscarProducto(selector.value);
    if (!producto) {
      return;
    }
    actualizar(agregarProducto(pedido, producto, campoCantidad.value));
    if (pedido.errorAlAgregar === null) {
      campoCantidad.value = '';
    }
    campoCantidad.focus();
  });

  // Si el vendedor desiste y borra la cantidad no válida, el error se limpia (análisis, sección 8).
  // Intentar agregar sin cantidad sigue siendo un error (CA-10).
  campoCantidad.addEventListener('input', () => {
    if (campoCantidad.value === '' && pedido.errorAlAgregar !== null) {
      actualizar({ ...pedido, errorAlAgregar: null });
    }
  });

  actualizar(pedido);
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
