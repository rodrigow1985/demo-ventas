import './estilos.css';
import { formatearPesos } from './moneda';
import { PRODUCTOS } from './precios';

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

const app = document.querySelector<HTMLElement>('#app');
if (app) {
  dibujarListaDePrecios(app);
}

const version = document.querySelector<HTMLElement>('#version');
if (version) {
  version.textContent = import.meta.env.VITE_VERSION;
}
