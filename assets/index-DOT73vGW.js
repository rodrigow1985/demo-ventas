(function(){let e=document.createElement(`link`).relList;if(e&&e.supports&&e.supports(`modulepreload`))return;for(let e of document.querySelectorAll(`link[rel="modulepreload"]`))t(e);new MutationObserver(e=>{for(let n of e)if(n.type===`childList`)for(let e of n.addedNodes)e.tagName===`LINK`&&e.rel===`modulepreload`&&t(e)}).observe(document,{childList:!0,subtree:!0});function t(e){var t;if(e.ep)return;e.ep=!0;let n=(t={},e.integrity&&(t.integrity=e.integrity),e.referrerPolicy&&(t.referrerPolicy=e.referrerPolicy),t.credentials=e.crossOrigin===`use-credentials`?`include`:e.crossOrigin===`anonymous`?`omit`:`same-origin`,t);fetch(e.href,n).catch(()=>{})}})();var e=new Intl.NumberFormat(`es-AR`,{style:`currency`,currency:`ARS`,minimumFractionDigits:2}),t=[{codigo:`LAMP-10W`,nombre:`Lámpara LED 10 W`,precioCentavos:2e5},{codigo:`TIRA-5M`,nombre:`Tira LED 5 m`,precioCentavos:85e4},{codigo:`CABLE-25`,nombre:`Rollo de cable 2,5 mm, 100 m`,precioCentavos:45e5}],n=document.querySelector(`#app`);n&&function(n){n.innerHTML=`
    <section class="tarjeta">
      <h2>Lista de precios</h2>
      <table>
        <thead><tr><th>Código</th><th>Producto</th><th class="importe">Precio unitario</th></tr></thead>
        <tbody>${t.map(t=>`
      <tr>
        <td>${t.codigo}</td>
        <td>${t.nombre}</td>
        <td class="importe">${function(t){if(!Number.isInteger(t))throw Error(`El importe tiene que estar expresado en centavos enteros`);return e.format(t/100).replace(/\u00a0/g,` `)}(t.precioCentavos)}</td>
      </tr>`).join(``)}</tbody>
      </table>
    </section>`}(n);var r=document.querySelector(`#version`);r&&(r.textContent=`1.0.0+baa1b29`);